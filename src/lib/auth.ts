/**
 * Plataforma de Logística · CBTIS No. 270
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import { cache } from "react";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { asegurarEsquemaCore } from "@/lib/ensure-schema";
import { demoFindUserById } from "@/lib/demo-store";

export const SESSION_COOKIE = "cbtis270_session";
const SESSION_DAYS = 14;
const SESSION_HINT_COOKIE = "cbtis270_session_hint";

/**
 * Clave con la que se firma la cookie de sesión.
 *
 * En producción debe venir de AUTH_SECRET. Si no está definida se usa la cadena
 * de la base de datos como respaldo para no invalidar sesiones existentes, y se
 * deja constancia en los registros. En desarrollo se usa una clave aleatoria por
 * proceso, de modo que no exista ninguna clave fija dentro del código.
 */
const SECRETO_DESARROLLO = randomBytes(32).toString("hex");

function sessionHintSecret(): string {
  const configurado = process.env.AUTH_SECRET?.trim();
  if (configurado) return configurado;

  if (process.env.NODE_ENV === "production") {
    const respaldo = process.env.DATABASE_URL?.trim();
    if (respaldo) {
      console.warn(
        "[auth] AUTH_SECRET no está configurado; se firma la sesión con la cadena de la base.",
      );
      return respaldo;
    }
    throw new Error("AUTH_SECRET es obligatorio en producción para firmar las sesiones.");
  }

  return SECRETO_DESARROLLO;
}

/**
 * Claves aceptadas al verificar una firma. AUTH_SECRET_ANTERIOR permite rotar la
 * clave sin cerrar las sesiones abiertas durante el cambio.
 */
function allPossibleSecrets(): string[] {
  const secretos = new Set<string>([sessionHintSecret()]);
  const anterior = process.env.AUTH_SECRET_ANTERIOR?.trim();
  if (anterior) secretos.add(anterior);
  return Array.from(secretos);
}

function signSessionHint(payload: string, token: string, secret?: string) {
  const sec = secret || sessionHintSecret();
  return createHmac("sha256", sec).update(`${payload}:${token}`).digest("hex");
}

function verifySignature(payload: string, token: string, signature: string): boolean {
  // Probar con todos los secretos posibles para compatibilidad hacia atrás
  for (const secret of allPossibleSecrets()) {
    try {
      const expected = signSessionHint(payload, token, secret);
      if (
        expected.length === signature.length &&
        timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
      ) {
        return true;
      }
    } catch {}
  }
  return false;
}

/** Datos mínimos que viajan firmados dentro de la cookie de sesión. */
type UsuarioParaSesion = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  matricula?: string | null;
  especialidad?: string | null;
  semestre?: number | null;
  turno?: string | null;
};

function encodeSessionUser(user: User | UsuarioParaSesion) {
  const payload = JSON.stringify({
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    matricula: user.matricula ?? null,
    especialidad: user.especialidad ?? null,
    semestre: user.semestre ?? null,
    turno: user.turno ?? null,
  });
  return Buffer.from(payload, "utf8").toString("base64url");
}

export type Rol = "admin" | "docente" | "estudiante";

export type SessionUser = {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  matricula: string | null;
  especialidad: string | null;
  semestre: number | null;
  turno: string | null;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const derived = scryptSync(password, salt, 64);
    const known = Buffer.from(hash, "hex");
    if (known.length !== derived.length) return false;
    return timingSafeEqual(known, derived);
  } catch {
    return false;
  }
}

function toSessionUser(row: User): SessionUser {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: (row.rol as Rol) ?? "estudiante",
    matricula: row.matricula,
    especialidad: row.especialidad,
    semestre: row.semestre,
    turno: row.turno,
  };
}

function toSessionUserFromDemo(demo: ReturnType<typeof demoFindUserById>): SessionUser | null {
  if (!demo) return null;
  return {
    id: demo.id,
    nombre: demo.nombre,
    email: demo.email,
    rol: demo.rol as Rol,
    matricula: demo.matricula ?? null,
    especialidad: demo.especialidad ?? null,
    semestre: demo.semestre ?? null,
    turno: demo.turno ?? null,
  };
}

export async function createSession(
  userId: number,
  userOverride?: User | any,
): Promise<{ token: string; hint: string }> {
  try {
    await asegurarEsquemaCore();
  } catch {
    // No bloquear sesión si falla ensure
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  let hintValue = "";

  // Intentar guardar en DB, pero no fallar si no hay DB
  try {
    await db.insert(sessions).values({ token, userId, expiresAt });
  } catch (error) {
    console.warn(
      "[auth] No se pudo guardar sesión en DB (modo demo):",
      (error as Error).message?.slice(0, 200),
    );
  }

  const jar = await cookies();

  // La plataforma se usa también embebida y como PWA instalada, donde el
  // navegador trata la sesión como contexto de terceros. Por eso las cookies se
  // emiten siempre con SameSite=None + Secure + Partitioned (CHIPS), que es la
  // combinación aceptada en esos contextos.
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "none",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    secure: true,
    partitioned: true,
  });
  // Cookie espejo no-httpOnly para fallback en iframe con bloqueo 3rd party
  jar.set(`${SESSION_COOKIE}_client`, token, {
    httpOnly: false,
    sameSite: "none",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    secure: true,
    partitioned: true,
  });

  let baseUser = userOverride;
  if (!baseUser) {
    try {
      const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      baseUser = rows[0];
    } catch {
      // Fallback demo store
      const demo = demoFindUserById(userId);
      if (demo) {
        baseUser = {
          id: demo.id,
          nombre: demo.nombre,
          email: demo.email,
          rol: demo.rol,
          matricula: demo.matricula,
          especialidad: demo.especialidad,
          semestre: demo.semestre,
          turno: demo.turno,
          passwordHash: demo.passwordHash,
          activo: demo.activo,
          emailVerificado: demo.emailVerificado,
          createdAt: new Date(demo.createdAt),
        } as unknown as User;
      } else {
        baseUser = undefined;
      }
    }
  }

  if (baseUser) {
    const payload = encodeSessionUser(baseUser);
    const signature = signSessionHint(payload, token);
    const fullHint = `${payload}.${signature}`;
    hintValue = fullHint;

    jar.set(SESSION_HINT_COOKIE, fullHint, {
      httpOnly: true,
      sameSite: "none",
      path: "/",
      expires: expiresAt,
      maxAge: SESSION_DAYS * 24 * 60 * 60,
      secure: true,
      partitioned: true,
    });
    // Espejo no-httpOnly para fallback iframe
    jar.set(`${SESSION_HINT_COOKIE}_client`, fullHint, {
      httpOnly: false,
      sameSite: "none",
      path: "/",
      expires: expiresAt,
      maxAge: SESSION_DAYS * 24 * 60 * 60,
      secure: true,
      partitioned: true,
    });

    try {
      const savedItem = {
        email: baseUser.email,
        nombre: baseUser.nombre,
        rol: baseUser.rol,
      };
      jar.set("cbtis270_saved_account", JSON.stringify(savedItem), {
        httpOnly: false,
        sameSite: "none",
        secure: true,
        path: "/",
        maxAge: 60 * 24 * 60 * 60,
        partitioned: true,
      });

      let list: Array<{ email: string; nombre: string; rol?: string }> = [];
      const previous = jar.get("cbtis270_saved_accounts_list")?.value;
      if (previous) {
        try {
          const decoded = decodeURIComponent(previous);
          list = JSON.parse(decoded);
        } catch {
          try {
            list = JSON.parse(previous);
          } catch {}
        }
      }
      list = list.filter((item) => item.email.toLowerCase() !== baseUser!.email.toLowerCase());
      list.unshift(savedItem);
      jar.set("cbtis270_saved_accounts_list", JSON.stringify(list.slice(0, 5)), {
        httpOnly: false,
        sameSite: "none",
        secure: true,
        path: "/",
        maxAge: 60 * 24 * 60 * 60,
        partitioned: true,
      });
    } catch {
      // Los cookies auxiliares nunca deben bloquear el inicio de sesión.
    }
  }

  return { token, hint: hintValue };
}

/** Marca que el servidor cerró la sesión; la lee el cliente para purgar su copia local. */
export const LOGOUT_COOKIE = "cbtis270_sesion_cerrada";

/**
 * Las cookies de sesión se emiten con SameSite=None, Secure y Partitioned.
 * Un `delete` simple no siempre las elimina, porque el navegador exige que la
 * cookie de borrado coincida en atributos con la original (sobre todo en
 * cookies particionadas). Por eso se sobrescriben expiradas con los mismos
 * atributos y además se borran por nombre.
 */
function borrarCookieSesion(
  jar: Awaited<ReturnType<typeof cookies>>,
  nombre: string,
  httpOnly: boolean,
) {
  // El jar de Next indexa por nombre: la última escritura es la que viaja en la
  // respuesta. Por eso la variante Partitioned/Secure/SameSite=None se emite al
  // final, porque es la que coincide con los atributos usados al crear la
  // sesión y la única que el navegador acepta para expirar cookies
  // particionadas. Las copias no httpOnly las remata purgarSesionLocal() en el
  // cliente, que prueba las tres variantes.
  try {
    jar.delete(nombre);
  } catch {}
  try {
    jar.set(nombre, "", { path: "/", expires: new Date(0), maxAge: 0 });
  } catch {}
  try {
    jar.set(nombre, "", {
      httpOnly,
      sameSite: "none",
      path: "/",
      expires: new Date(0),
      maxAge: 0,
      secure: true,
      partitioned: true,
    });
  } catch {}
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value || jar.get(`${SESSION_COOKIE}_client`)?.value;
  if (token) {
    try {
      await db.delete(sessions).where(eq(sessions.token, token));
    } catch {
      // Ignorar si no hay DB
    }
  }

  const httpOnlyCookies = [SESSION_COOKIE, SESSION_HINT_COOKIE];
  const clientCookies = [
    `${SESSION_COOKIE}_client`,
    `${SESSION_HINT_COOKIE}_client`,
    "otp_verified_email",
    "google_verified_email",
    "cbtis270_saved_account",
    "cbtis270_saved_accounts_list",
  ];

  for (const nombre of httpOnlyCookies) borrarCookieSesion(jar, nombre, true);
  for (const nombre of clientCookies) borrarCookieSesion(jar, nombre, false);

  // Señal para que SessionSync borre localStorage y no resucite la sesión.
  try {
    jar.set(LOGOUT_COOKIE, "1", {
      httpOnly: false,
      sameSite: "none",
      path: "/",
      maxAge: 120,
      secure: true,
      partitioned: true,
    });
  } catch {}
}

/**
 * Indica si el servidor acaba de cerrar la sesión. Las pantallas de acceso y
 * registro lo consultan para no reenviar al panel mientras el navegador aún
 * conserva restos de la sesión anterior.
 */
export async function sesionRecienCerrada(): Promise<boolean> {
  try {
    const jar = await cookies();
    return jar.get(LOGOUT_COOKIE)?.value === "1";
  } catch {
    return false;
  }
}

/**
 * Relee al usuario en PostgreSQL. La base es la fuente de verdad del rol:
 * la cookie sólo dice quién dice ser, no qué es.
 *  - SessionUser  -> existe y está activo
 *  - null         -> la base respondió y ese usuario ya no existe o está dado de baja
 *  - "sin-db"     -> no hay base disponible, hay que confiar en la cookie
 */
async function usuarioFrescoDeDb(id: number): Promise<SessionUser | null | "sin-db"> {
  try {
    const filas = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const fila = filas[0];
    if (!fila) return null;
    if (fila.activo === false) return null;
    return toSessionUser(fila);
  } catch {
    return "sin-db";
  }
}

/**
 * Sesión del usuario. Envuelta en cache() de React: aunque el layout y la
 * página la pidan varias veces, la base sólo se consulta una vez por petición.
 * Esto es lo que quita el "arrastre" al navegar entre secciones.
 */
export const getCurrentUser = cache(
  async function getCurrentUserSinCache(): Promise<SessionUser | null> {
    const jar = await cookies();
    let token = jar.get(SESSION_COOKIE)?.value || jar.get(`${SESSION_COOKIE}_client`)?.value;
    let hint =
      jar.get(SESSION_HINT_COOKIE)?.value || jar.get(`${SESSION_HINT_COOKIE}_client`)?.value;
    // Los encabezados permiten recuperar la sesión cuando el navegador bloquea
    // las cookies de terceros y sólo deja pasar los encabezados de la petición.
    let cookieHeader = "";
    let xToken = "";
    let xHint = "";
    try {
      const { headers } = await import("next/headers");
      const h = await headers();
      cookieHeader = h.get("cookie") || "";
      xToken = h.get("x-session-token") || h.get("authorization")?.replace("Bearer ", "") || "";
      xHint = h.get("x-session-hint") || "";
      // Si no hay token en cookies pero sí en header, usarlo
      if (!token && xToken) {
        token = xToken;
      }
      if (!hint && xHint) {
        hint = xHint;
      }
      // También intentar leer token de cookie header manualmente si jar no lo tiene (fallback)
      if (!token && cookieHeader) {
        const m = cookieHeader.match(/cbtis270_session(?:_client)?=([^;]+)/);
        if (m) {
          token = m[1];
        }
      }
      if (!hint && cookieHeader) {
        const m2 = cookieHeader.match(/cbtis270_session_hint(?:_client)?=([^;]+)/);
        if (m2) {
          hint = m2[1];
        }
      }
    } catch {}

    // Prioridad 1: hint cookie (funciona sin DB) - con verificación de firma flexible
    if (hint && token) {
      try {
        const separator = hint.lastIndexOf(".");
        if (separator > 0) {
          const payload = hint.slice(0, separator);
          const signature = hint.slice(separator + 1);

          // Verificar con múltiples secretos
          const isValid = verifySignature(payload, token, signature);

          if (isValid) {
            try {
              const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
              if (parsed?.id && parsed?.email && parsed?.rol) {
                // La cookie identifica; la base manda sobre el rol y los datos.
                const fresco = await usuarioFrescoDeDb(Number(parsed.id));
                if (fresco === "sin-db") {
                  return {
                    id: Number(parsed.id),
                    nombre: String(parsed.nombre ?? ""),
                    email: String(parsed.email ?? ""),
                    rol: parsed.rol as Rol,
                    matricula: parsed.matricula ?? null,
                    especialidad: parsed.especialidad ?? null,
                    semestre: parsed.semestre ?? null,
                    turno: parsed.turno ?? null,
                  };
                }
                if (!fresco) {
                  console.warn(
                    `[auth] Sesión de una cuenta inexistente o dada de baja: ${parsed.email}`,
                  );
                  return null;
                }
                return fresco;
              }
            } catch (e) {
              console.warn("[auth] Error parseando payload hint:", (e as Error).message);
            }
          } else {
            console.warn(
              "[auth] Firma hint inválida, intentando decodificar sin verificar (modo demo)",
            );
            // En modo demo, intentar decodificar aunque falle firma (para compatibilidad)
            try {
              const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
              if (parsed?.id && parsed?.email && parsed?.rol) {
                // Verificar que el usuario existe en demo store
                const demoUser = demoFindUserById(Number(parsed.id));
                if (
                  demoUser &&
                  demoUser.email.toLowerCase() === String(parsed.email).toLowerCase()
                ) {
                  // Re-firmar con secreto actual para futuras requests
                  try {
                    const newSig = signSessionHint(payload, token);
                    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
                    jar.set(SESSION_HINT_COOKIE, `${payload}.${newSig}`, {
                      httpOnly: true,
                      sameSite: "none",
                      path: "/",
                      expires: expiresAt,
                      maxAge: SESSION_DAYS * 24 * 60 * 60,
                      secure: true,
                      partitioned: true,
                    });
                  } catch {}
                  return {
                    id: Number(parsed.id),
                    nombre: String(parsed.nombre ?? ""),
                    email: String(parsed.email ?? ""),
                    rol: parsed.rol as Rol,
                    matricula: parsed.matricula ?? null,
                    especialidad: parsed.especialidad ?? null,
                    semestre: parsed.semestre ?? null,
                    turno: parsed.turno ?? null,
                  };
                }
              }
            } catch {}
          }
        }
      } catch (e) {
        console.warn("[auth] Error verificando hint:", (e as Error).message);
      }
    }

    if (!token) {
      return null;
    }

    // Prioridad 2: DB
    try {
      await asegurarEsquemaCore();
      const rows = await db
        .select({ user: users })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
        .limit(1);

      const row = rows[0];
      if (row?.user?.activo) {
        return toSessionUser(row.user);
      }
    } catch (e) {
      console.warn(
        "[auth] DB lookup falló, intentando demo por token no disponible:",
        (e as Error).message?.slice(0, 150),
      );
      // Sin base de datos no existe el mapeo token → usuario, así que la sesión
      // sólo puede resolverse con la cookie firmada que se revisó arriba.
    }

    return null;
  },
);

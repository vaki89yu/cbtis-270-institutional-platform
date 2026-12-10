/**
 * Plataforma de Logística · CBTIS No. 270
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Limpia los errores típicos al pegar la cadena de conexión en Vercel:
 * comillas alrededor, saltos de línea, el prefijo `DATABASE_URL=`, el comando
 * `psql` completo o el parámetro `channel_binding` que node-postgres no acepta.
 */
export function normalizarCadenaConexion(valor: string): string {
  let url = (valor || "").trim();
  if (!url) return "";

  url = url.replace(/^psql\s+/i, "").trim();
  url = url.replace(/^DATABASE_URL\s*=\s*/i, "").trim();
  // Comillas simples o dobles envolviendo el valor
  if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith("'") && url.endsWith("'"))) {
    url = url.slice(1, -1).trim();
  }
  // Saltos de línea o espacios intermedios que rompen la URL
  url = url.replace(/\s+/g, "");
  if (url.startsWith("postgres://")) url = `postgresql://${url.slice("postgres://".length)}`;
  return url;
}

const databaseUrl = normalizarCadenaConexion(process.env.DATABASE_URL || "");

const globalForDb = globalThis as typeof globalThis & {
  __cbtis270Pool?: Pool;
  __cbtis270DbDisponible?: boolean;
};

let pool: Pool;

if (!databaseUrl) {
  console.warn("[db] DATABASE_URL no configurada: se opera con el respaldo en memoria.");
  // Pool dummy que fallará al conectar pero no rompe la importación
  pool = new Pool({
    connectionString: "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
    connectionTimeoutMillis: 1000,
    idleTimeoutMillis: 1000,
  });
  // Evitar que errores de conexión no manejados crasheen el proceso
  pool.on("error", () => {});
  globalForDb.__cbtis270DbDisponible = false;
} else {
  // Neon, Supabase, Render y en general cualquier Postgres administrado exigen
  // TLS. node-postgres NO lo activa solo, así que lo encendemos salvo que la
  // conexión sea local.
  const esLocal = /@(localhost|127\.0\.0\.1)/i.test(databaseUrl);
  const sslDesactivado = /sslmode=disable/i.test(databaseUrl);
  const ssl = esLocal || sslDesactivado ? undefined : { rejectUnauthorized: false };

  pool =
    globalForDb.__cbtis270Pool ??
    new Pool({
      connectionString: databaseUrl,
      ssl,
      connectionTimeoutMillis: 10000,
      max: 5,
    });
  pool.on("error", (err) => {
    console.warn("[db] Fallo del pool de conexiones:", err.message);
  });
  globalForDb.__cbtis270DbDisponible = true;
}

if (process.env.NODE_ENV !== "production") {
  globalForDb.__cbtis270Pool = pool;
}

export { pool };

// Indica si hay una base de datos configurada y utilizable.
export function isDbConfigured(): boolean {
  return !!databaseUrl && (globalForDb.__cbtis270DbDisponible ?? true);
}

// La instancia de Drizzle se crea siempre; si no hay base, las consultas fallan
// y cada llamador decide cómo degradar.
export const db = drizzle(pool);

// Ejecuta una operación de base de datos y devuelve un valor de respaldo si falla.
export async function safeDbOperation<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.warn(
      "[db] Operación fallida, se usa el respaldo en memoria:",
      (error as Error).message?.slice(0, 200),
    );
    return fallback;
  }
}

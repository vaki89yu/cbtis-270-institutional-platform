/**
 * Plataforma de Logística · CBTIS No. 270
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { courses, users } from "@/db/schema";
import { BotonEnviar } from "@/components/form-estado";
import { Icono } from "@/components/iconos";
import { RefrescoVivo } from "@/components/refresco-vivo";
import { ETIQUETA_MATERIAL, materialesDelModulo } from "@/lib/academico/materiales";
import {
  ETIQUETA_EVIDENCIA,
  actividadPorClave,
  actividadesDelModulo,
  type TipoEvidencia,
} from "@/lib/academico/actividades";
import {
  actividadesDelAlumnoEnAula,
  materialesDelAula,
  muroDelAula,
  actividadesDelAula,
  alumnosDelAula,
  asistenciasDeSesion,
  historialPasesDeLista,
  paseDeListaAbierto,
  promedioDelAlumno,
  sincronizarGrupoDelAula,
} from "@/lib/academico/aula";
import {
  abrirPaseDeListaAction,
  agregarCodocenteAction,
  quitarCodocenteAction,
  activarActividadAction,
  activarMaterialAction,
  borrarDelMuroAction,
  cargarListaGrupoAction,
  cargarParcialAction,
  cargarSemestreAction,
  desactivarMaterialAction,
  empezarClaseAction,
  publicarEnMuroAction,
  publicarTodoElMaterialAction,
  ajustarAsistenciaAction,
  calificarEvidenciaAction,
  cerrarPaseDeListaAction,
  desactivarActividadAction,
  entregarEvidenciaAction,
  marcarMiAsistenciaAction,
  recordarPendientesAction,
  sincronizarGrupoAction,
} from "@/lib/actions/aula";
import { alternarAccesoFormatoAction } from "@/lib/actions/formatos-acceso";
import { listarHabilitaciones } from "@/lib/formatos/acceso";
import { FORMATOS_DINAMICOS, NOMBRE_MODULO } from "@/lib/formatos/catalogo";
import { PLANTILLAS_EXCEL } from "@/lib/formatos/plantillas";
import { cookies } from "next/headers";
import { formatoFechaHora, requireUser } from "@/lib/guards";
import {
  docentesDelAula,
  docentesDisponiblesParaAula,
  esDocenteDelAula,
} from "@/lib/permisos-aula";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const COLOR_ESTADO: Record<string, string> = {
  presente: "bg-emerald-100 text-emerald-800",
  retardo: "bg-amber-100 text-amber-800",
  falta: "bg-rose-100 text-rose-800",
  justificado: "bg-sky-100 text-sky-800",
};

export default async function AulaPage({ params }: Props) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isFinite(courseId)) notFound();

  const user = await requireUser();

  const [fila] = await db
    .select({ curso: courses, docente: users.nombre })
    .from(courses)
    .innerJoin(users, eq(users.id, courses.docenteId))
    .where(eq(courses.id, courseId))
    .limit(1);
  if (!fila) notFound();
  const { curso, docente } = fila;

  const esDocente =
    user.rol === "admin" ||
    curso.docenteId === user.id ||
    (user.rol === "docente" && (await esDocenteDelAula(courseId, user.id)));
  const esDocentePrincipal = user.rol === "admin" || curso.docenteId === user.id;
  const docentesAula = esDocente ? await docentesDelAula(courseId) : [];
  const candidatosCodocente = esDocentePrincipal ? await docentesDisponiblesParaAula(courseId) : [];

  // La lista del grupo se arma sola con los registros de los alumnos
  if (esDocente) await sincronizarGrupoDelAula(courseId);

  const alumnos = await alumnosDelAula(courseId);
  const esAlumnoDelAula = alumnos.some((a) => a.id === user.id);
  if (!esDocente && !esAlumnoDelAula) {
    return (
      <div className="space-y-6">
        <Link href="/panel/clases" className="btn-mini">
          ← Mis aulas
        </Link>
        <div className="tarjeta p-10 text-center">
          <Icono nombre="candado" tamano={36} className="mx-auto text-slate-400" />
          <h1 className="mt-3 text-lg font-black text-slate-900">Esta aula no es tuya</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            El aula {curso.aula ?? curso.clave} es de {curso.semestre}° {curso.grupo} con el Prof.{" "}
            {docente}. Sólo aparece para los alumnos de ese semestre y grupo que lo eligieron como
            docente en su registro.
          </p>
        </div>
      </div>
    );
  }

  const [sesionAbierta, habilitaciones, materialesActivos, muro] = await Promise.all([
    paseDeListaAbierto(courseId),
    listarHabilitaciones(),
    materialesDelAula(courseId, !esDocente),
    muroDelAula(courseId),
  ]);
  const registros = sesionAbierta ? await asistenciasDeSesion(sesionAbierta.id) : [];
  const mapaRegistros = new Map(registros.map((r) => [r.asistencia.studentId, r.asistencia]));
  const miRegistro = sesionAbierta ? (mapaRegistros.get(user.id) ?? null) : null;

  const clavesDelAula = new Set(
    habilitaciones
      .filter(
        (h) =>
          h.docenteId === curso.docenteId &&
          h.semestre === curso.semestre &&
          h.grupo === curso.grupo,
      )
      .map((h) => h.codigo),
  );

  const moduloAula = curso.modulo ?? null;
  const formatosModulo = moduloAula
    ? FORMATOS_DINAMICOS.filter((f) => f.modulo === moduloAula)
    : FORMATOS_DINAMICOS;
  const plantillasModulo = moduloAula
    ? PLANTILLAS_EXCEL.filter((p) => p.modulo === moduloAula)
    : PLANTILLAS_EXCEL;

  const precargadas = actividadesDelModulo(moduloAula);
  const materialesPrecargados = materialesDelModulo(moduloAula);
  const materialPorOrigen = new Map(
    materialesActivos.filter((m) => m.origen).map((m) => [m.origen as string, m]),
  );
  const galletas = await cookies();
  const avisoAsistencia = galletas.get("cbtis270_asistencia_aviso")?.value ?? null;
  const avisoCarga = galletas.get("cbtis270_carga_aviso")?.value ?? null;

  return (
    <div className="space-y-6">
      <Link href="/panel/clases" className="btn-mini">
        ← Mis aulas
      </Link>

      {/* Encabezado del aula */}
      <header className="tarjeta overflow-hidden">
        <div className="h-2" style={{ backgroundColor: curso.color }} />
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {curso.clave} · {curso.turno}
            </p>
            <h1 className="mt-1 text-2xl font-black text-slate-900">
              {curso.aula ? `${curso.aula} · ` : ""}
              {curso.nombre}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {curso.semestre}° {curso.grupo}
              {moduloAula ? ` · Módulo ${moduloAula}: ${NOMBRE_MODULO[moduloAula]}` : ""} · Prof.{" "}
              {docente}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-inst-50 px-3 py-1 text-xs font-bold text-inst-700">
              {alumnos.length} alumnos en lista
            </span>
            {sesionAbierta ? (
              <>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Pase de lista abierto
                </span>
                <RefrescoVivo segundos={7} etiqueta="En vivo" />
              </>
            ) : null}
            <Link href={`/panel/calificaciones?aula=${courseId}`} className="btn-mini">
              Calificaciones
            </Link>
            <a
              href={`/api/reportes/grupo/${courseId}`}
              target="_blank"
              rel="noreferrer"
              className="btn-mini"
            >
              Reporte del grupo
            </a>
          </div>
        </div>
      </header>

      {/* --------------------------- EQUIPO DOCENTE ---------------------------- */}
      {esDocente ? (
        <section className="tarjeta p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
                <Icono nombre="usuarios" tamano={20} className="text-inst-700" />
                Equipo docente del aula
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-500">
                Varios docentes pueden compartir el aula: todos pasan lista, publican material y
                califican. El docente principal no se puede quitar.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500">
              {docentesAula.length} docente(s)
            </span>
          </div>

          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {docentesAula.map((docente) => (
              <li
                key={docente.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">{docente.nombre}</p>
                  <p className="truncate text-xs text-slate-500">{docente.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      docente.principal ? "bg-inst-50 text-inst-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {docente.principal ? "Principal" : "Co-docente"}
                  </span>
                  {!docente.principal && (esDocentePrincipal || docente.id === user.id) ? (
                    <form action={quitarCodocenteAction}>
                      <input type="hidden" name="courseId" value={courseId} />
                      <input type="hidden" name="teacherId" value={docente.id} />
                      <BotonEnviar
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                        pendienteTexto="Quitando…"
                      >
                        Quitar
                      </BotonEnviar>
                    </form>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          {esDocentePrincipal ? (
            <form action={agregarCodocenteAction} className="mt-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="courseId" value={courseId} />
              <label className="min-w-56 flex-1">
                <span className="mb-1.5 block text-[11px] font-black uppercase tracking-wide text-slate-500">
                  Sumar docente
                </span>
                <select name="teacherId" className="campo" defaultValue="" required>
                  <option value="" disabled>
                    {candidatosCodocente.length === 0
                      ? "No hay docentes disponibles"
                      : "Selecciona un docente…"}
                  </option>
                  {candidatosCodocente.map((docente) => (
                    <option key={docente.id} value={docente.id}>
                      {docente.nombre} · {docente.email}
                    </option>
                  ))}
                </select>
              </label>
              <BotonEnviar className="btn-primario px-4 py-2 text-xs" pendienteTexto="Sumando…">
                Agregar al aula
              </BotonEnviar>
            </form>
          ) : null}
        </section>
      ) : null}

      {/* ---------------------------- PASE DE LISTA ---------------------------- */}
      <section className="tarjeta p-6">
        <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <Icono nombre="asistencias" tamano={20} className="text-inst-700" />
          Pase de lista
        </h2>

        {esDocente ? (
          sesionAbierta ? (
            <div className="mt-4 space-y-4">
              {sesionAbierta.codigo ? (
                <div className="rounded-2xl border-2 border-dashed border-inst-300 bg-inst-50 p-5 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-inst-700">
                    Código de la clase · proyéctalo en el salón
                  </p>
                  <p className="mt-1 font-mono text-5xl font-black tracking-[0.35em] text-inst-900">
                    {sesionAbierta.codigo}
                  </p>
                  <p className="mt-1 text-xs text-inst-700">
                    Sólo quien esté aquí y vea la pantalla puede registrarse. Nadie marca asistencia
                    desde su casa.
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3">
                <p className="text-sm font-semibold text-emerald-800">
                  Abierto desde {formatoFechaHora(sesionAbierta.fecha)}
                  {sesionAbierta.tema ? ` · ${sesionAbierta.tema}` : ""} · tolerancia{" "}
                  {sesionAbierta.toleranciaMin} min
                </p>
                <form action={cerrarPaseDeListaAction}>
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="sessionId" value={sesionAbierta.id} />
                  <BotonEnviar
                    className="btn-secundario px-4 py-2 text-xs"
                    pendienteTexto="Cerrando..."
                  >
                    Cerrar lista y marcar faltas
                  </BotonEnviar>
                </form>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                {(() => {
                  const presentes = registros.filter(
                    (r) => r.asistencia.estado === "presente",
                  ).length;
                  const retardos = registros.filter(
                    (r) => r.asistencia.estado === "retardo",
                  ).length;
                  const faltan = alumnos.length - registros.length;
                  return (
                    <>
                      <div className="rounded-xl bg-emerald-50 p-3">
                        <p className="text-2xl font-black text-emerald-800">{presentes}</p>
                        <p className="text-[11px] font-bold uppercase text-emerald-700">
                          Presentes
                        </p>
                      </div>
                      <div className="rounded-xl bg-amber-50 p-3">
                        <p className="text-2xl font-black text-amber-800">{retardos}</p>
                        <p className="text-[11px] font-bold uppercase text-amber-700">Retardos</p>
                      </div>
                      <div className="rounded-xl bg-slate-100 p-3">
                        <p className="text-2xl font-black text-slate-700">
                          {faltan < 0 ? 0 : faltan}
                        </p>
                        <p className="text-[11px] font-bold uppercase text-slate-500">
                          Sin registrar
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {alumnos.map((a) => {
                  const reg = mapaRegistros.get(a.id);
                  return (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{a.nombre}</p>
                        <p className="text-xs text-slate-500">
                          {a.matricula ?? "sin matrícula"}
                          {reg?.origen === "alumno" ? " · se registró solo" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            reg ? COLOR_ESTADO[reg.estado] : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {reg ? reg.estado : "sin registrar"}
                        </span>
                        {["presente", "retardo", "falta", "justificado"].map((estado) => (
                          <form key={estado} action={ajustarAsistenciaAction}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="sessionId" value={sesionAbierta.id} />
                            <input type="hidden" name="studentId" value={a.id} />
                            <input type="hidden" name="estado" value={estado} />
                            <BotonEnviar
                              className="rounded-md border border-slate-300 px-1.5 py-1 text-[10px] font-bold uppercase text-slate-600"
                              pendienteTexto="..."
                            >
                              {estado.slice(0, 1)}
                            </BotonEnviar>
                          </form>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {alumnos.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-500">
                    Todavía no hay alumnos que te hayan elegido como docente en {curso.semestre}°{" "}
                    {curso.grupo}.
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border-2 border-inst-200 bg-inst-50/60 p-5">
                <p className="text-xs font-black uppercase tracking-widest text-inst-700">
                  Tablero del día
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  Un solo botón: abre el pase de lista con código, activa la actividad de hoy y la
                  publica en el muro del grupo.
                </p>
                <form action={empezarClaseAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="courseId" value={courseId} />
                  <label className="text-xs font-bold text-slate-600">
                    Tema de hoy
                    <input
                      name="tema"
                      className="campo mt-1"
                      placeholder="Control de inventarios: conteo cíclico"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Actividad del día
                    <select name="clave" defaultValue="" className="campo mt-1">
                      <option value="">Sin actividad nueva</option>
                      {precargadas.map((a) => (
                        <option key={a.clave} value={a.clave}>
                          P{a.parcial} · {a.titulo}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Tolerancia
                    <select name="tolerancia" defaultValue="10" className="campo mt-1">
                      {[5, 10, 15, 20].map((t) => (
                        <option key={t} value={t}>
                          {t} min
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-end">
                    <BotonEnviar
                      className="btn-primario w-full px-5 py-2.5 text-sm"
                      pendienteTexto="Empezando..."
                    >
                      Empezar clase
                    </BotonEnviar>
                  </div>
                </form>
              </div>

              <details className="rounded-xl border border-slate-200 p-4">
                <summary className="cursor-pointer text-xs font-bold text-slate-600">
                  Sólo abrir el pase de lista
                </summary>
                <form
                  action={abrirPaseDeListaAction}
                  className="mt-3 flex flex-wrap items-end gap-3"
                >
                  <input type="hidden" name="courseId" value={courseId} />
                  <label className="text-xs font-bold text-slate-600">
                    Tema de la clase de hoy
                    <input
                      name="tema"
                      className="campo mt-1 w-72"
                      placeholder="Control de inventarios: conteo cíclico"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Tolerancia
                    <select name="tolerancia" defaultValue="10" className="campo mt-1 w-28">
                      {[5, 10, 15, 20].map((t) => (
                        <option key={t} value={t}>
                          {t} min
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">
                    <input
                      type="checkbox"
                      name="conCodigo"
                      value="1"
                      defaultChecked
                      className="h-4 w-4"
                    />
                    Pedir código proyectado
                  </label>
                  <BotonEnviar
                    className="btn-secundario px-5 py-2.5 text-sm"
                    pendienteTexto="Abriendo..."
                  >
                    Abrir pase de lista
                  </BotonEnviar>
                </form>
              </details>
            </div>
          )
        ) : sesionAbierta ? (
          miRegistro ? (
            <div className="mt-4 rounded-xl bg-emerald-50 p-5 text-center">
              <Icono nombre="verificado" tamano={30} className="mx-auto text-emerald-700" />
              <p className="mt-2 text-sm font-bold text-emerald-800">
                Tu asistencia quedó registrada como {miRegistro.estado}
              </p>
              <p className="text-xs text-emerald-700">
                Ya le llegó al Prof. {docente}. {formatoFechaHora(miRegistro.createdAt)}
              </p>
            </div>
          ) : (
            <form action={marcarMiAsistenciaAction} className="mt-4 text-center">
              <input type="hidden" name="courseId" value={courseId} />
              <input type="hidden" name="sessionId" value={sesionAbierta.id} />
              <p className="text-sm text-slate-600">
                El Prof. {docente} abrió el pase de lista
                {sesionAbierta.tema ? ` · ${sesionAbierta.tema}` : ""}. Tienes{" "}
                {sesionAbierta.toleranciaMin} minutos de tolerancia.
              </p>
              {avisoAsistencia ? (
                <p className="mx-auto mt-3 max-w-sm rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
                  {avisoAsistencia}
                </p>
              ) : null}
              {sesionAbierta.codigo ? (
                <div className="mx-auto mt-3 max-w-xs">
                  <label className="text-xs font-bold text-slate-600">
                    Escribe el código que tu docente proyectó
                    <input
                      name="codigo"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoComplete="off"
                      placeholder="000000"
                      className="campo mt-1 text-center font-mono text-2xl tracking-[0.3em]"
                    />
                  </label>
                </div>
              ) : null}
              <BotonEnviar
                className="btn-primario mt-3 px-6 py-3 text-base"
                pendienteTexto="Registrando..."
              >
                Registrar mi asistencia
              </BotonEnviar>
            </form>
          )
        ) : (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 p-6 text-center">
            <p className="text-sm text-slate-500">
              El pase de lista está cerrado. Aparecerá aquí solo, en cuanto tu docente lo abra en
              clase.
            </p>
            <div className="mt-3 flex justify-center">
              <RefrescoVivo segundos={10} etiqueta="Esperando a tu docente" />
            </div>
          </div>
        )}

        {esDocente ? <HistorialAsistencia courseId={courseId} /> : null}
      </section>

      {/* ---------------------------- ACTIVIDADES ---------------------------- */}
      {esDocente ? (
        <ActividadesDocente courseId={courseId} modulo={moduloAula} precargadas={precargadas} />
      ) : (
        <ActividadesAlumno courseId={courseId} studentId={user.id} />
      )}

      {/* ------------------------------ MURO DEL AULA ------------------------------ */}
      <section className="tarjeta p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
            <Icono nombre="conversacion" tamano={20} className="text-inst-700" />
            Muro del aula
          </h2>
          <RefrescoVivo segundos={15} etiqueta="En vivo" />
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {esDocente
            ? "Publica el tema del día, un recordatorio o una indicación; le llega a todo el grupo."
            : "Avisos de tu docente y dudas del grupo. Puedes preguntar aquí."}
        </p>

        <form action={publicarEnMuroAction} className="mt-4 space-y-2">
          <input type="hidden" name="courseId" value={courseId} />
          <textarea
            name="contenido"
            required
            rows={3}
            maxLength={1500}
            className="campo"
            placeholder={
              esDocente
                ? "Hoy vemos conteo cíclico. Traigan su Kardex impreso."
                : "Profe, ¿la evidencia se entrega impresa o aquí en la plataforma?"
            }
          />
          <div className="flex justify-end">
            <BotonEnviar className="btn-primario px-5 py-2 text-sm" pendienteTexto="Publicando...">
              Publicar
            </BotonEnviar>
          </div>
        </form>

        <div className="mt-4 space-y-3">
          {muro.map(({ post, autor, rol }) => (
            <div
              key={post.id}
              className={`rounded-xl border p-4 ${
                rol === "estudiante" ? "border-slate-200" : "border-inst-200 bg-inst-50/60"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-black text-slate-800">
                  {rol === "estudiante" ? autor : `Prof. ${autor}`}
                  <span className="ml-2 font-semibold text-slate-400">
                    {formatoFechaHora(post.createdAt)}
                  </span>
                </p>
                {esDocente || post.autorId === user.id ? (
                  <form action={borrarDelMuroAction}>
                    <input type="hidden" name="courseId" value={courseId} />
                    <input type="hidden" name="postId" value={post.id} />
                    <BotonEnviar
                      className="text-[11px] font-bold text-slate-400 hover:text-rose-600"
                      pendienteTexto="..."
                    >
                      Borrar
                    </BotonEnviar>
                  </form>
                ) : null}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{post.contenido}</p>
            </div>
          ))}
          {muro.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              El muro está vacío.{" "}
              {esDocente
                ? "Escribe el primer aviso del día."
                : "Aquí aparecerán los avisos de tu docente."}
            </p>
          ) : null}
        </div>
      </section>

      {/* --------------------------- MATERIAL DE CLASE --------------------------- */}
      <section className="tarjeta p-6">
        <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <Icono nombre="formatos" tamano={20} className="text-inst-700" />
          Material de la clase
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {esDocente
            ? "Lecturas, guías y casos ya cargados del módulo. Sólo activa el que vas a usar hoy."
            : "Lecturas y guías que tu docente activó para esta clase."}
        </p>

        <div className="mt-4 space-y-2">
          {esDocente
            ? materialesPrecargados.map((m) => {
                const fila = materialPorOrigen.get(m.clave);
                const activo = Boolean(fila?.activo);
                return (
                  <div
                    key={m.clave}
                    className={`rounded-xl border p-4 ${
                      activo ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-900/5 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-600">
                            {ETIQUETA_MATERIAL[m.tipo]}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {m.submodulo} · {m.duracion}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-slate-900">{m.titulo}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{m.descripcion}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={`/panel/material/${m.clave}`} className="btn-mini">
                          Leer
                        </Link>
                        {activo && fila ? (
                          <form action={desactivarMaterialAction}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="materialId" value={fila.id} />
                            <BotonEnviar
                              className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                              pendienteTexto="..."
                            >
                              Activo · quitar
                            </BotonEnviar>
                          </form>
                        ) : (
                          <form action={activarMaterialAction}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="clave" value={m.clave} />
                            <BotonEnviar
                              className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600"
                              pendienteTexto="..."
                            >
                              Activar
                            </BotonEnviar>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            : materialesActivos.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-900/5 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-600">
                          {ETIQUETA_MATERIAL[
                            (m.tipo as keyof typeof ETIQUETA_MATERIAL) ?? "apunte"
                          ] ?? m.tipo}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {m.submodulo ?? ""} {m.duracion ? `· ${m.duracion}` : ""}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-slate-900">{m.titulo}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{m.descripcion}</p>
                    </div>
                    {m.origen ? (
                      <Link href={`/panel/material/${m.origen}`} className="btn-mini">
                        Leer
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
          {!esDocente && materialesActivos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Tu docente aún no activa material de lectura para esta clase.
            </p>
          ) : null}
        </div>
      </section>

      {/* ----------------------------- FORMATOS ----------------------------- */}
      <section className="tarjeta p-6">
        <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <Icono nombre="formatos" tamano={20} className="text-inst-700" />
          Formatos del aula
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {esDocente
            ? `Al activarlos aquí quedan disponibles para ${curso.semestre}° ${curso.grupo}.`
            : "Formatos que tu docente activó para esta clase."}
        </p>

        <div className="mt-4 space-y-2">
          {[
            ...formatosModulo.map((f) => ({
              codigo: f.codigo,
              titulo: f.titulo,
              tipo: "llenable" as const,
              url: `/panel/formatos/${f.codigo}`,
            })),
            ...plantillasModulo.map((p) => ({
              codigo: p.codigo,
              titulo: p.titulo,
              tipo: "plantilla" as const,
              url: p.url,
            })),
          ]
            .filter((f) => esDocente || clavesDelAula.has(f.codigo))
            .map((f) => {
              const activo = clavesDelAula.has(f.codigo);
              return (
                <div
                  key={f.codigo}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-black text-slate-700">
                      {f.codigo}
                    </span>
                    <p className="truncate text-sm font-semibold text-slate-800">{f.titulo}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {esDocente ? (
                      <form action={alternarAccesoFormatoAction}>
                        <input type="hidden" name="codigo" value={f.codigo} />
                        <input type="hidden" name="tipo" value={f.tipo} />
                        <input type="hidden" name="modulo" value={moduloAula ?? 1} />
                        <input type="hidden" name="habilitar" value={activo ? "0" : "1"} />
                        <BotonEnviar
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                            activo
                              ? "bg-emerald-100 text-emerald-800"
                              : "border border-slate-300 bg-slate-100 text-slate-600"
                          }`}
                          pendienteTexto="..."
                        >
                          {activo ? "Activo para el grupo" : "Activar"}
                        </BotonEnviar>
                      </form>
                    ) : null}
                    <Link href={f.url} className="btn-mini">
                      {f.tipo === "llenable" ? "Abrir" : "Descargar"}
                    </Link>
                  </div>
                </div>
              );
            })}
          {!esDocente && clavesDelAula.size === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Tu docente aún no activa formatos para esta clase.
            </p>
          ) : null}
        </div>
      </section>

      {/* --------------------------- LISTA DEL GRUPO --------------------------- */}
      {esDocente ? (
        <section className="tarjeta p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
              <Icono nombre="usuarios" tamano={20} className="text-inst-700" />
              Lista del grupo ({alumnos.length})
            </h2>
            <form action={sincronizarGrupoAction}>
              <input type="hidden" name="courseId" value={courseId} />
              <BotonEnviar className="btn-mini" pendienteTexto="Actualizando...">
                Actualizar lista
              </BotonEnviar>
            </form>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Se llena sola con los alumnos que te eligieron como docente y cursan {curso.semestre}°{" "}
            {curso.grupo}.
          </p>

          {avisoCarga ? (
            <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
              {avisoCarga}
            </p>
          ) : null}

          <details className="mt-3 rounded-xl border border-slate-200 p-4">
            <summary className="cursor-pointer text-sm font-bold text-slate-700">
              Cargar la lista del grupo desde Excel
            </summary>
            <p className="mt-2 text-xs text-slate-500">
              Copia de tu lista de Excel tres columnas —matrícula, nombre completo y correo— y
              pégalas aquí. Se crean las cuentas ya vinculadas a ti, a {curso.semestre}°{" "}
              {curso.grupo}. La contraseña inicial de cada alumno es su matrícula.
            </p>
            <form action={cargarListaGrupoAction} className="mt-3 space-y-2">
              <input type="hidden" name="courseId" value={courseId} />
              <textarea
                name="lista"
                required
                rows={6}
                className="campo font-mono text-xs"
                placeholder={
                  "20250001, PÉREZ LÓPEZ JUAN, juan.perez@cbtis270.edu.mx\n20250002, RAMOS DÍAZ ANA, ana.ramos@cbtis270.edu.mx"
                }
              />
              <div className="flex justify-end">
                <BotonEnviar
                  className="btn-secundario px-4 py-2 text-xs"
                  pendienteTexto="Cargando..."
                >
                  Crear y vincular alumnos
                </BotonEnviar>
              </div>
            </form>
          </details>
          <div className="mt-4 divide-y divide-slate-100">
            {alumnos.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{a.nombre}</p>
                  <p className="text-xs text-slate-500">{a.email}</p>
                </div>
                <Link href={`/panel/expedientes/${a.id}`} className="btn-mini">
                  Expediente
                </Link>
              </div>
            ))}
            {alumnos.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Aún no hay alumnos registrados contigo en {curso.semestre}° {curso.grupo}.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/* ------------------------------ Subcomponentes ------------------------------ */

async function HistorialAsistencia({ courseId }: { courseId: number }) {
  const historial = await historialPasesDeLista(courseId);
  if (historial.length === 0) return null;
  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-slate-700">Clases anteriores</h3>
      <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
        {historial.map(({ sesion, presentes, retardos, faltas }) => (
          <div
            key={sesion.id}
            className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs"
          >
            <span className="font-semibold text-slate-700">
              {formatoFechaHora(sesion.fecha)}
              {sesion.tema ? ` · ${sesion.tema}` : ""}
            </span>
            <span className="flex gap-2">
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                {presentes} presentes
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                {retardos} retardos
              </span>
              <span className="rounded-full bg-rose-100 px-2 py-0.5 font-bold text-rose-800">
                {faltas} faltas
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

async function ActividadesDocente({
  courseId,
  modulo,
  precargadas,
}: {
  courseId: number;
  modulo: number | null;
  precargadas: ReturnType<typeof actividadesDelModulo>;
}) {
  const [activas, alumnos] = await Promise.all([
    actividadesDelAula(courseId),
    alumnosDelAula(courseId),
  ]);
  const totalAlumnos = alumnos.length;
  const porOrigen = new Map(activas.filter((a) => a.tarea.origen).map((a) => [a.tarea.origen!, a]));

  return (
    <section className="tarjeta p-6">
      <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
        <Icono nombre="evidencias" tamano={20} className="text-inst-700" />
        Actividades del plan de estudios
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        {modulo
          ? `Ya vienen cargadas las del Módulo ${modulo}. Actívalas cuando toque verlas en clase.`
          : "Asigna un módulo al aula para ver sus actividades precargadas."}
      </p>

      {/* Carga masiva del semestre */}
      {modulo ? (
        <div className="mt-4 rounded-2xl border-2 border-inst-200 bg-inst-50/60 p-5">
          <p className="text-xs font-black uppercase tracking-widest text-inst-700">
            Carga masiva del semestre
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Activa todo de un golpe: fechas calculadas en cascada dentro de cada parcial, rúbrica
            institucional en las instrucciones y un aviso al grupo. Nada se duplica.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3].map((parcial) => {
              const cuantas = precargadas.filter((a) => a.parcial === parcial).length;
              return (
                <form key={parcial} action={cargarParcialAction}>
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="parcial" value={parcial} />
                  <BotonEnviar
                    className="btn-secundario px-3.5 py-2 text-xs"
                    pendienteTexto="Cargando…"
                  >
                    Parcial {parcial} ({cuantas} actividades)
                  </BotonEnviar>
                </form>
              );
            })}
            <form action={cargarSemestreAction}>
              <input type="hidden" name="courseId" value={courseId} />
              <BotonEnviar className="btn-primario px-3.5 py-2 text-xs" pendienteTexto="Cargando…">
                Todo el semestre: actividades + material
              </BotonEnviar>
            </form>
            <form action={publicarTodoElMaterialAction}>
              <input type="hidden" name="courseId" value={courseId} />
              <BotonEnviar className="btn-mini px-3.5 py-2" pendienteTexto="Publicando…">
                Publicar todo el material
              </BotonEnviar>
            </form>
          </div>
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {precargadas.map((act) => {
          const fila = porOrigen.get(act.clave);
          const activa = fila?.tarea.activa ?? false;
          return (
            <div key={act.clave} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-inst-50 px-2 py-0.5 text-[10px] font-black text-inst-700">
                      {act.parcial}° parcial
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {ETIQUETA_EVIDENCIA[act.evidencia as TipoEvidencia]}
                    </span>
                    {act.formatoCodigo ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Usa {act.formatoCodigo}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">{act.titulo}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{act.instrucciones}</p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">{act.submodulo}</p>
                  {fila ? (
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-bold text-inst-700">
                      <span>
                        {fila.entregas} entregas · {fila.porCalificar} por calificar ·{" "}
                        <Link href={`/panel/tareas/${fila.tarea.id}`} className="underline">
                          revisar y calificar
                        </Link>
                      </span>
                      {(() => {
                        const pendientes = Math.max(0, totalAlumnos - fila.entregas);
                        if (!fila.tarea.activa || pendientes === 0) return null;
                        return (
                          <form action={recordarPendientesAction}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="assignmentId" value={fila.tarea.id} />
                            <BotonEnviar
                              className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800"
                              pendienteTexto="Avisando…"
                            >
                              Recordar a {pendientes}{" "}
                              {pendientes === 1 ? "pendiente" : "pendientes"}
                            </BotonEnviar>
                          </form>
                        );
                      })()}
                    </div>
                  ) : null}
                </div>

                <div className="shrink-0">
                  {activa ? (
                    <form action={desactivarActividadAction}>
                      <input type="hidden" name="courseId" value={courseId} />
                      <input type="hidden" name="assignmentId" value={fila!.tarea.id} />
                      <BotonEnviar
                        className="rounded-lg bg-emerald-100 px-3 py-1.5 text-[11px] font-bold text-emerald-800"
                        pendienteTexto="..."
                      >
                        Activa · ocultar
                      </BotonEnviar>
                    </form>
                  ) : (
                    <form action={activarActividadAction}>
                      <input type="hidden" name="courseId" value={courseId} />
                      <input type="hidden" name="clave" value={act.clave} />
                      <BotonEnviar
                        className="btn-primario px-3 py-1.5 text-[11px]"
                        pendienteTexto="..."
                      >
                        Activar para el grupo
                      </BotonEnviar>
                    </form>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {precargadas.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Edita el aula y asígnale un módulo para cargar sus actividades.
          </p>
        ) : null}
      </div>
    </section>
  );
}

async function ActividadesAlumno({ courseId, studentId }: { courseId: number; studentId: number }) {
  const [actividades, promedio] = await Promise.all([
    actividadesDelAlumnoEnAula(courseId, studentId),
    promedioDelAlumno(courseId, studentId),
  ]);

  return (
    <section className="tarjeta p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
          <Icono nombre="evidencias" tamano={20} className="text-inst-700" />
          Actividades de la clase
        </h2>
        {promedio !== null ? (
          <span className="rounded-full bg-inst-50 px-3 py-1 text-xs font-bold text-inst-700">
            Tu promedio: {promedio}
          </span>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {actividades.map(({ tarea, entrega }) => {
          const plantilla = tarea.origen ? actividadPorClave(tarea.origen) : null;
          return (
            <div key={tarea.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-inst-50 px-2 py-0.5 text-[10px] font-black text-inst-700">
                  {tarea.parcial}° parcial
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  {ETIQUETA_EVIDENCIA[(tarea.evidencia ?? "documento") as TipoEvidencia]}
                </span>
                {plantilla?.formatoCodigo ? (
                  <Link
                    href={`/panel/formatos/${plantilla.formatoCodigo}`}
                    className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800"
                  >
                    Abrir {plantilla.formatoCodigo} →
                  </Link>
                ) : null}
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900">{tarea.titulo}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{tarea.instrucciones}</p>
              <p className="mt-1 text-[11px] font-semibold text-slate-400">
                Entrega: {formatoFechaHora(tarea.fechaEntrega)} · {tarea.puntos} puntos
              </p>

              {entrega?.calificacion !== null && entrega?.calificacion !== undefined ? (
                <div className="mt-3 rounded-lg bg-emerald-50 p-3">
                  <p className="text-sm font-bold text-emerald-800">
                    Calificada: {entrega.calificacion} / {tarea.puntos}
                  </p>
                  {entrega.retroalimentacion ? (
                    <p className="mt-1 text-xs text-emerald-700">{entrega.retroalimentacion}</p>
                  ) : null}
                </div>
              ) : (
                <form action={entregarEvidenciaAction} className="mt-3 space-y-2">
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="assignmentId" value={tarea.id} />
                  <textarea
                    name="contenido"
                    rows={2}
                    defaultValue={entrega?.contenido ?? ""}
                    className="campo text-sm"
                    placeholder="Describe tu evidencia o pega aquí tu respuesta"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      name="url"
                      defaultValue={entrega?.url ?? ""}
                      className="campo flex-1 text-sm"
                      placeholder="Enlace a tu archivo (Drive, PDF, foto)"
                    />
                    <BotonEnviar
                      className="btn-primario px-4 py-2 text-xs"
                      pendienteTexto="Enviando..."
                    >
                      {entrega ? "Actualizar entrega" : "Entregar evidencia"}
                    </BotonEnviar>
                  </div>
                  {entrega ? (
                    <p className="text-[11px] font-semibold text-emerald-700">
                      Entregada el {formatoFechaHora(entrega.entregadoEn)} · puedes reemplazarla
                      mientras no la califiquen.
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          );
        })}
        {actividades.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Tu docente aún no activa actividades en esta aula.
          </p>
        ) : null}
      </div>
    </section>
  );
}

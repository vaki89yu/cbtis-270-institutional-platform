/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/iconos";

export const dynamic = "force-dynamic";

const modulos: Array<[string, NombreIcono, string, string]> = [
  ["/panel/clases", "aulas", "Aulas", "Consulta tus clases y módulos."],
  ["/panel/asistencias", "asistencias", "Asistencias", "Consulta o administra asistencias."],
  [
    "/panel/tareas",
    "evidencias",
    "Evidencias y calificaciones",
    "Tareas, entregas y calificaciones.",
  ],
  ["/panel/almacen", "almacen", "Almacén Escuela", "Prácticas y agenda del almacén."],
  ["/panel/formatos", "formatos", "Biblioteca de formatos", "Formatos de logística disponibles."],
  ["/panel/expedientes", "expedientes", "Expedientes", "Información académica y expediente."],
  ["/panel/notificaciones", "notificaciones", "Notificaciones", "Avisos de tu cuenta."],
  ["/panel/mensajes", "mensajes", "Mensajes", "Comunicación interna."],
];

export default function PanelPage() {
  return (
    <div className="space-y-6">
      <section className="tarjeta-cristal overflow-hidden">
        <div className="border-b border-white/15 bg-white/[0.06] p-6">
          <p className="text-sm font-semibold text-sky-100/85">
            JEMCIS SYSTEM · Plataforma Institucional
          </p>
          <h1 className="mt-2 text-3xl font-black text-white">Plataforma iniciada</h1>
          <p className="mt-2 text-sm text-sky-100/75">
            Carrera Técnica en Logística · Panel institucional
          </p>
        </div>
        <div className="p-6">
          <div className="rounded-2xl border border-emerald-300/35 bg-emerald-400/10 p-4 backdrop-blur-sm">
            <p className="flex items-center gap-2 font-bold text-emerald-100">
              <Icono nombre="verificado" tamano={18} />
              Acceso correcto
            </p>
            <p className="mt-1 text-sm text-emerald-100/80">
              El panel principal está disponible. Los módulos se abren desde el menú.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-black text-white">Módulos de la plataforma</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modulos.map(([href, icono, titulo, descripcion]) => (
            <Link key={href} href={href} className="tarjeta-cristal tarjeta-cristal--enlace p-5">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-200">
                  <Icono nombre={icono} tamano={24} />
                </span>
                <div>
                  <h3 className="font-bold text-white">{titulo}</h3>
                  <p className="mt-1 text-sm text-sky-100/70">{descripcion}</p>
                  <span className="mt-3 inline-block text-xs font-bold text-sky-200">
                    Abrir módulo →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

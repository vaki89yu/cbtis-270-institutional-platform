/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Link from "next/link";

/**
 * Isotipo de la plataforma: una caja isométrica abierta, el símbolo clásico de
 * la carga unitaria. Se dibuja en SVG para que no dependa de un archivo externo
 * ni pierda nitidez en pantallas de alta densidad.
 */
export function Escudo({ size = 44 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-sm ring-1 ring-white/25"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #3b91f3 0%, #17295a 100%)",
      }}
    >
      <svg
        viewBox="0 0 64 64"
        width={Math.round(size * 0.64)}
        height={Math.round(size * 0.64)}
        fill="none"
        role="presentation"
      >
        <path
          d="M11 22.5 32 11l21 11.5v21L32 55 11 43.5v-21Z"
          stroke="#eaf4ff"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        <path
          d="M11 22.5 32 34l21-11.5M32 34v21"
          stroke="#bfe0fd"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function MarcaInstitucional({
  variante = "oscuro",
  href = "/",
}: {
  variante?: "oscuro" | "claro";
  href?: string;
}) {
  const claro = variante === "claro";
  return (
    <Link href={href} className="flex items-center gap-3">
      <Escudo size={42} />
      <span className="leading-tight">
        <span
          className={`block text-[15px] font-black tracking-tight ${claro ? "text-white" : "text-inst-900"}`}
        >
          JEMCIS SYSTEM
        </span>
        <span
          className={`block text-[11px] font-semibold ${claro ? "text-sky-200" : "text-inst-700"}`}
        >
          Plataforma de Logística
        </span>
      </span>
    </Link>
  );
}

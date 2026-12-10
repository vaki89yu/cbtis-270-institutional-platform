/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Link from "next/link";

/**
 * Isotipo de la marca: caja unitaria en perspectiva isométrica, con tres caras
 * de distinta luminosidad. Es el mismo dibujo que genera `scripts/marca.mjs`
 * para los iconos de la aplicación instalable y los archivos de `public/marca`.
 */
export function Escudo({ size = 44 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[23%] shadow-sm"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #3b91f3 0%, #17295a 100%)",
      }}
    >
      <svg viewBox="0 0 512 512" width={size} height={size} role="presentation">
        <g transform="translate(256 256) scale(1.14) translate(-256 -256)">
          <path d="M256 104 404 190 256 276 108 190Z" fill="#ffffff" />
          <path d="M256 276 404 190 404 360 256 446Z" fill="#a9cdf7" />
          <path d="M256 276 108 190 108 360 256 446Z" fill="#d8e9ff" />
          <path
            d="M256 104 404 190 404 360 256 446 108 360 108 190Z"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M256 276v170M256 276 108 190M256 276l148-86"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.9"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </g>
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

/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Image from "next/image";
import Link from "next/link";

/**
 * Marca de la plataforma: el emblema hexagonal de vidrio con la caja en
 * alambre. El recorte del cubo se usa en tamaños pequeños, donde el emblema
 * completo perdería el texto.
 */
export function Escudo({ size = 44 }: { size?: number }) {
  return (
    <span
      className="relative inline-flex shrink-0 overflow-hidden rounded-[23%] shadow-sm ring-1 ring-white/20"
      style={{ width: size, height: size }}
    >
      <Image
        src="/marca/emblema-cubo.png"
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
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

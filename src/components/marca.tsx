/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import Image from "next/image";
import Link from "next/link";

/**
 * Insignia cuadrada de la marca: el monograma JS sobre el globo. Se usa en
 * tamaños pequeños, como el icono instalable o los avatares del panel.
 */
export function Escudo({ size = 44 }: { size?: number }) {
  return (
    <span
      className="relative inline-flex shrink-0 overflow-hidden rounded-[23%] shadow-sm ring-1 ring-white/20"
      style={{ width: size, height: size }}
    >
      <Image
        src="/marca/insignia.png"
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

/**
 * Marca completa de la plataforma: el monograma sobre el globo y el nombre en
 * una sola pieza horizontal, con el fondo recortado. Al no llevar loseta, se
 * asienta directo sobre la cabecera sin marco ni borde visible.
 */
export function MarcaInstitucional({
  variante = "oscuro",
  href = "/",
}: {
  variante?: "oscuro" | "claro";
  href?: string;
}) {
  const claro = variante === "claro";
  return (
    <Link
      href={href}
      aria-label="JEMCIS SYSTEM · Plataforma de Logística"
      className="inline-flex shrink-0 items-center"
    >
      <Image
        src="/marca/logotipo.webp"
        alt="JEMCIS SYSTEM · Plataforma de Logística"
        width={1883}
        height={340}
        sizes="320px"
        priority
        className={`h-9 w-auto sm:h-11 ${
          claro
            ? "drop-shadow-[0_3px_12px_rgba(3,12,26,0.75)]"
            : "drop-shadow-[0_2px_8px_rgba(3,12,26,0.45)]"
        }`}
      />
    </Link>
  );
}

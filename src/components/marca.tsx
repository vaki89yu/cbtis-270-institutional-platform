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
 * Marca completa de la plataforma: la lámina con el globo, el monograma y el
 * nombre, recortada en una loseta redondeada. Es la firma que abre la cabecera,
 * el acceso y el panel.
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
        src="/marca/portada-jemcis.webp"
        alt="JEMCIS SYSTEM · Plataforma de Logística"
        width={1536}
        height={1024}
        sizes="240px"
        priority
        className={`h-12 w-auto rounded-xl shadow-lg sm:h-14 ${
          claro ? "ring-1 ring-white/25" : "ring-1 ring-inst-900/15"
        }`}
      />
    </Link>
  );
}

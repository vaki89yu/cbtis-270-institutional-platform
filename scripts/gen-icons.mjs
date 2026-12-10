/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Genera los iconos de la aplicación instalable.
 *
 *   npm run iconos:generar
 *
 * Produce tres PNG de 512 px (normal, maskable y de 192 px) a partir de un SVG
 * en memoria, con compresión máxima para que el manifest no cargue archivos de
 * más de unos cuantos kilobytes.
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SALIDA = "public/icons";
mkdirSync(SALIDA, { recursive: true });

function iconoSvg(tamano, relleno) {
  const margen = relleno ? 76 : 0;
  const escala = relleno ? 0.7 : 1;
  const radio = relleno ? 0 : 110;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${tamano}" height="${tamano}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b91f3"/>
      <stop offset="100%" stop-color="#17295a"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${radio}" fill="url(#fondo)"/>
  <g transform="translate(${margen} ${margen}) scale(${escala})">
    <path d="M96 190 256 100l160 90v132l-160 90-160-90V190Z" fill="none" stroke="#eaf4ff" stroke-width="20" stroke-linejoin="round"/>
    <path d="M96 190l160 90 160-90M256 280v142" fill="none" stroke="#bfe0fd" stroke-width="18" stroke-linejoin="round"/>
  </g>
</svg>`;
}

const iconos = [
  { archivo: "icon-192.png", tamano: 192, relleno: false },
  { archivo: "icon-512.png", tamano: 512, relleno: false },
  { archivo: "icon-maskable-512.png", tamano: 512, relleno: true },
];

for (const { archivo, tamano, relleno } of iconos) {
  await sharp(Buffer.from(iconoSvg(tamano, relleno)))
    .resize(tamano, tamano)
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(`${SALIDA}/${archivo}`);
}

console.log(`Iconos generados en ${SALIDA}/`);

/**
 * Plataforma de Logística · CBTIS No. 270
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
  const margen = relleno ? 56 : 0;
  const escala = relleno ? 0.78 : 1;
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
    <path d="M256 60 96 116v150c0 96 68 160 160 184 92-24 160-88 160-184V116L256 60Z" fill="none" stroke="#bfe0fd" stroke-width="18" stroke-linejoin="round"/>
    <path d="M176 300V204l80-48 80 48v96" fill="none" stroke="#dbeefe" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="256" y="300" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="800" fill="#ffffff">270</text>
    <rect x="196" y="330" width="120" height="16" rx="8" fill="#93cdfc"/>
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

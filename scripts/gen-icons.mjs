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
import { isotipoSvg } from "./marca.mjs";

const SALIDA = "public/icons";
mkdirSync(SALIDA, { recursive: true });

const iconos = [
  { archivo: "icon-192.png", tamano: 192, relleno: false },
  { archivo: "icon-512.png", tamano: 512, relleno: false },
  { archivo: "icon-maskable-512.png", tamano: 512, relleno: true },
];

for (const { archivo, tamano, relleno } of iconos) {
  await sharp(Buffer.from(isotipoSvg({ tamano, relleno })))
    .resize(tamano, tamano)
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(`${SALIDA}/${archivo}`);
}

console.log(`Iconos generados en ${SALIDA}/`);

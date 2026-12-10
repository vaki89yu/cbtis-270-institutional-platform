/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Genera los iconos de la aplicación instalable a partir del emblema.
 *
 *   npm run iconos:generar
 *
 * Toma `public/marca/emblema-icono.png` (recorte cuadrado del emblema), lo
 * reescala a 192 y 512 px y arma la versión maskable, que necesita un margen de
 * seguridad para que Android no recorte el símbolo al aplicar su máscara.
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SALIDA = "public/icons";
const ORIGEN = "public/marca/emblema-icono.png";
mkdirSync(SALIDA, { recursive: true });

/** Color del borde del emblema: rellena el margen de la versión maskable. */
const FONDO = { r: 10, g: 21, b: 38, alpha: 1 };

const iconos = [
  { archivo: "icon-192.png", tamano: 192, margen: 0 },
  { archivo: "icon-512.png", tamano: 512, margen: 0 },
  { archivo: "icon-maskable-512.png", tamano: 512, margen: 0.16 },
];

for (const { archivo, tamano, margen } of iconos) {
  const interior = Math.round(tamano * (1 - margen * 2));
  const recorte = await sharp(ORIGEN)
    .resize(interior, interior, { fit: "cover" })
    .png()
    .toBuffer();

  // Esquina redondeada: en la versión maskable el emblema queda como una loseta
  // sobre el fondo, no como un recorte rectangular.
  const mascara = `<svg xmlns="http://www.w3.org/2000/svg" width="${interior}" height="${interior}">
    <rect width="${interior}" height="${interior}" rx="${Math.round(interior * 0.2)}" fill="#fff"/>
  </svg>`;

  const emblema = await sharp(recorte)
    .composite([{ input: Buffer.from(mascara), blend: "dest-in" }])
    .png({ compressionLevel: 9, palette: true, colours: 256, effort: 10 })
    .toBuffer();

  if (margen === 0) {
    await sharp(emblema).toFile(`${SALIDA}/${archivo}`);
    continue;
  }

  const desplazamiento = Math.round((tamano - interior) / 2);
  await sharp({ create: { width: tamano, height: tamano, channels: 3, background: FONDO } })
    .composite([{ input: emblema, top: desplazamiento, left: desplazamiento }])
    .png({ compressionLevel: 9 })
    .toFile(`${SALIDA}/${archivo}`);
}

console.log("Iconos generados en public/icons/");

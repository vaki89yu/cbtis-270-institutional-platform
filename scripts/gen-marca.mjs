/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Escribe el juego de marca en `public/marca`:
 *
 *   npm run marca:generar
 *
 * El emblema (mapa de bits) es la marca principal y vive en
 * `emblema.png`, `emblema.webp`, `emblema-icono.png` y `emblema-cubo.png`.
 * Este script produce además la lámina de presentación y las versiones
 * vectoriales del símbolo, que sirven para impresión a gran formato.
 */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { isotipoSvg, logotipoSvg } from "./marca.mjs";

const SALIDA = "public/marca";
mkdirSync(SALIDA, { recursive: true });

writeFileSync(`${SALIDA}/isotipo.svg`, isotipoSvg(), "utf8");
writeFileSync(`${SALIDA}/logotipo.svg`, logotipoSvg({ variante: "claro" }), "utf8");
writeFileSync(`${SALIDA}/logotipo-blanco.svg`, logotipoSvg({ variante: "oscuro" }), "utf8");

/** Redondea una imagen cuadrada para usarla como loseta. */
async function loseta(ruta, lado, radio) {
  const recorte = await sharp(ruta).resize(lado, lado, { fit: "cover" }).png().toBuffer();
  const mascara = `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}">
    <rect width="${lado}" height="${lado}" rx="${radio}" fill="#fff"/></svg>`;
  return sharp(recorte)
    .composite([{ input: Buffer.from(mascara), blend: "dest-in" }])
    .png()
    .toBuffer();
}

const FUENTE = "DejaVu Sans";
const paleta = [
  ["#1D5BD5", "Azul señal"],
  ["#17295A", "Azul profundo"],
  ["#0A1526", "Azul noche"],
  ["#F0C46A", "Oro"],
];

const fondo = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1080" viewBox="0 0 1600 1080">
  <rect width="1600" height="1080" fill="#ffffff"/>
  <text x="80" y="86" font-family="${FUENTE}" font-size="19" font-weight="bold" fill="#5b6b7d" letter-spacing="5">MANUAL DE MARCA</text>
  <text x="80" y="140" font-family="${FUENTE}" font-size="44" font-weight="bold" fill="#17295a">JEMCIS SYSTEM</text>
  <text x="80" y="178" font-family="${FUENTE}" font-size="19" fill="#5b6b7d">Plataforma institucional para la carrera técnica en Logística</text>
  <line x1="80" y1="210" x2="1520" y2="210" stroke="#e2e9f2" stroke-width="2"/>

  <text x="80" y="252" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">EMBLEMA PRINCIPAL</text>
  <rect x="80" y="272" width="1440" height="356" rx="26" fill="#0a1526"/>
  <text x="500" y="372" font-family="${FUENTE}" font-size="30" font-weight="bold" fill="#ffffff">Uso preferente</text>
  <text x="500" y="412" font-family="${FUENTE}" font-size="18" fill="#a9c6e8">Portada, acceso, constancias de curso y material de venta.</text>
  <text x="500" y="446" font-family="${FUENTE}" font-size="18" fill="#a9c6e8">No se deforma, no se recolorea y no se recorta el hexágono.</text>
  <text x="500" y="500" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#f0c46a" letter-spacing="2">ÁREA DE RESPETO</text>
  <text x="500" y="528" font-family="${FUENTE}" font-size="17" fill="#a9c6e8">Un tercio del ancho del emblema libre de textos y gráficos.</text>

  <text x="80" y="700" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">TAMAÑOS MÍNIMOS</text>
  <rect x="80" y="720" width="700" height="252" rx="22" fill="#f7fafd"/>
  <text x="140" y="944" font-family="${FUENTE}" font-size="16" fill="#5b6b7d">Icono de la aplicación instalable · mínimo legible 48 px</text>

  <text x="820" y="700" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">PALETA</text>
  <rect x="820" y="720" width="700" height="252" rx="22" fill="#f7fafd"/>
  ${paleta
    .map(
      ([color, nombre], i) => `
    <rect x="${856 + (i % 2) * 330}" y="${752 + Math.floor(i / 2) * 104}" width="64" height="64" rx="12" fill="${color}" stroke="#e2e9f2"/>
    <text x="${936 + (i % 2) * 330}" y="${778 + Math.floor(i / 2) * 104}" font-family="${FUENTE}" font-size="16" font-weight="bold" fill="#17295a">${color.toUpperCase()}</text>
    <text x="${936 + (i % 2) * 330}" y="${802 + Math.floor(i / 2) * 104}" font-family="${FUENTE}" font-size="15" fill="#5b6b7d">${nombre}</text>`,
    )
    .join("")}

  <text x="80" y="1034" font-family="${FUENTE}" font-size="15" fill="#8b97a6">© 2026 Josue Vaca Valencia · Todos los derechos reservados · Contacto: josue.vaca.valencia2427@cbtis270.edu.mx</text>
</svg>`;

const emblema = await loseta(`${SALIDA}/emblema.png`, 300, 34);
const icono120 = await loseta(`${SALIDA}/emblema-icono.png`, 120, 26);
const icono88 = await loseta(`${SALIDA}/emblema-icono.png`, 88, 20);
const icono64 = await loseta(`${SALIDA}/emblema-icono.png`, 64, 15);
const icono48 = await loseta(`${SALIDA}/emblema-icono.png`, 48, 11);

await sharp(Buffer.from(fondo))
  .composite([
    { input: emblema, top: 300, left: 140 },
    { input: icono120, top: 768, left: 140 },
    { input: icono88, top: 784, left: 292 },
    { input: icono64, top: 796, left: 408 },
    { input: icono48, top: 804, left: 500 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(`${SALIDA}/hoja-de-marca.png`);

console.log("Marca generada en public/marca/");

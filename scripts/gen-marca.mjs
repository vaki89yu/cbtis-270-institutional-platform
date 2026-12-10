/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Compone la lámina de marca en `public/marca/hoja-de-marca.png`:
 *
 *   npm run marca:generar
 *
 * Toma las dos piezas de la identidad —la portada completa y la insignia del
 * monograma— y arma una hoja con usos, tamaños mínimos y paleta.
 */
import sharp from "sharp";

const SALIDA = "public/marca";
const FUENTE = "DejaVu Sans";

const paleta = [
  ["#1E7BFF", "Azul señal"],
  ["#05070E", "Azul noche"],
  ["#C9CFD6", "Plata"],
  ["#35C7FF", "Cian ruta"],
];

/** Redondea una imagen para usarla como loseta. */
async function loseta(ruta, ancho, alto, radio) {
  const recorte = await sharp(ruta)
    .resize(ancho, alto, { fit: "cover", position: "top" })
    .png()
    .toBuffer();
  const mascara = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}">
    <rect width="${ancho}" height="${alto}" rx="${radio}" fill="#fff"/></svg>`;
  return sharp(recorte)
    .composite([{ input: Buffer.from(mascara), blend: "dest-in" }])
    .png()
    .toBuffer();
}

const fondo = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1080" viewBox="0 0 1600 1080">
  <rect width="1600" height="1080" fill="#ffffff"/>
  <text x="80" y="86" font-family="${FUENTE}" font-size="19" font-weight="bold" fill="#5b6b7d" letter-spacing="5">MANUAL DE MARCA</text>
  <text x="80" y="140" font-family="${FUENTE}" font-size="44" font-weight="bold" fill="#17295a">JEMCIS SYSTEM</text>
  <text x="80" y="178" font-family="${FUENTE}" font-size="19" fill="#5b6b7d">Logística inteligente, sin límites</text>
  <line x1="80" y1="210" x2="1520" y2="210" stroke="#e2e9f2" stroke-width="2"/>

  <text x="80" y="252" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">PIEZA PRINCIPAL</text>
  <rect x="80" y="272" width="1440" height="420" rx="26" fill="#0a1526"/>
  <text x="600" y="360" font-family="${FUENTE}" font-size="30" font-weight="bold" fill="#ffffff">Portada de marca</text>
  <text x="600" y="400" font-family="${FUENTE}" font-size="18" fill="#a9c6e8">Portada del sitio, tarjetas sociales, propuestas y material de venta.</text>
  <text x="600" y="434" font-family="${FUENTE}" font-size="18" fill="#a9c6e8">No se deforma, no se recolorea y no se recorta el monograma.</text>
  <text x="600" y="492" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#f0c46a" letter-spacing="2">ÁREA DE RESPETO</text>
  <text x="600" y="520" font-family="${FUENTE}" font-size="17" fill="#a9c6e8">Un tercio del ancho libre de textos y gráficos ajenos.</text>

  <text x="80" y="756" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">INSIGNIA Y TAMAÑOS MÍNIMOS</text>
  <rect x="80" y="776" width="700" height="240" rx="22" fill="#f7fafd"/>
  <text x="140" y="990" font-family="${FUENTE}" font-size="16" fill="#5b6b7d">Icono instalable · mínimo legible 48 px</text>

  <text x="820" y="756" font-family="${FUENTE}" font-size="15" font-weight="bold" fill="#1d5bd5" letter-spacing="2">PALETA</text>
  <rect x="820" y="776" width="700" height="240" rx="22" fill="#f7fafd"/>
  ${paleta
    .map(
      ([color, nombre], i) => `
    <rect x="${856 + (i % 2) * 320}" y="${806 + Math.floor(i / 2) * 96}" width="60" height="60" rx="12" fill="${color}" stroke="#e2e9f2"/>
    <text x="${930 + (i % 2) * 320}" y="${830 + Math.floor(i / 2) * 96}" font-family="${FUENTE}" font-size="16" font-weight="bold" fill="#17295a">${color.toUpperCase()}</text>
    <text x="${930 + (i % 2) * 320}" y="${854 + Math.floor(i / 2) * 96}" font-family="${FUENTE}" font-size="15" fill="#5b6b7d">${nombre}</text>`,
    )
    .join("")}

  <text x="80" y="1046" font-family="${FUENTE}" font-size="15" fill="#8b97a6">© 2026 Josue Vaca Valencia · Todos los derechos reservados · Contacto: josue.vaca.valencia2427@cbtis270.edu.mx</text>
</svg>`;

const portada = await loseta(`${SALIDA}/portada-jemcis.webp`, 400, 268, 16);
const i120 = await loseta(`${SALIDA}/insignia.png`, 120, 120, 26);
const i88 = await loseta(`${SALIDA}/insignia.png`, 88, 88, 20);
const i64 = await loseta(`${SALIDA}/insignia.png`, 64, 64, 15);
const i48 = await loseta(`${SALIDA}/insignia.png`, 48, 48, 11);

await sharp(Buffer.from(fondo))
  .composite([
    { input: portada, top: 348, left: 124 },
    { input: i120, top: 826, left: 140 },
    { input: i88, top: 842, left: 288 },
    { input: i64, top: 854, left: 404 },
    { input: i48, top: 862, left: 496 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(`${SALIDA}/hoja-de-marca.png`);

console.log("Lámina de marca generada en public/marca/");

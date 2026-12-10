/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Escribe el juego de marca en `public/marca`:
 *
 *   npm run marca:generar
 *
 * - `isotipo.svg`             símbolo suelto, para redes y favicons.
 * - `logotipo.svg`            bloque horizontal para fondos claros.
 * - `logotipo-blanco.svg`     bloque horizontal para fondos oscuros.
 * - `logotipo.png`            la misma versión en mapa de bits, para documentos.
 * - `logotipo-blanco.png`     versión clara en mapa de bits.
 * - `hoja-de-marca.png`       lámina de presentación: usos, tamaños y paleta.
 */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { isotipoSvg, logotipoSvg, cuboEn } from "./marca.mjs";

const SALIDA = "public/marca";
mkdirSync(SALIDA, { recursive: true });

const FUENTE = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

writeFileSync(`${SALIDA}/isotipo.svg`, isotipoSvg(), "utf8");
writeFileSync(`${SALIDA}/logotipo.svg`, logotipoSvg({ variante: "claro" }), "utf8");
writeFileSync(`${SALIDA}/logotipo-blanco.svg`, logotipoSvg({ variante: "oscuro" }), "utf8");

await sharp(Buffer.from(logotipoSvg({ variante: "claro", ancho: 1600 })))
  .png({ compressionLevel: 9 })
  .toFile(`${SALIDA}/logotipo.png`);

await sharp(Buffer.from(logotipoSvg({ variante: "oscuro", ancho: 1600 })))
  .png({ compressionLevel: 9 })
  .toFile(`${SALIDA}/logotipo-blanco.png`);

/** Marco redondeado del isotipo, para la lámina. */
const marco = (x, y, lado, radio) =>
  `<rect x="${x}" y="${y}" width="${lado}" height="${lado}" rx="${radio}" fill="url(#fondo)"/>`;

const muestras = [
  ["#1d5bd5", "Azul señal"],
  ["#17295a", "Azul profundo"],
  ["#3b91f3", "Azul claro"],
  ["#bfe0fd", "Celeste"],
];

const hoja = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1080" viewBox="0 0 1600 1080">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b91f3"/>
      <stop offset="100%" stop-color="#17295a"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1080" fill="#ffffff"/>

  <text x="80" y="96" font-family="DejaVu Sans" font-size="20" font-weight="bold" fill="#5b6b7d" letter-spacing="4">MANUAL DE MARCA</text>
  <text x="80" y="148" font-family="DejaVu Sans" font-size="42" font-weight="bold" fill="#17295a">JEMCIS SYSTEM</text>
  <text x="80" y="186" font-family="DejaVu Sans" font-size="20" fill="#5b6b7d">Plataforma institucional para la carrera técnica en Logística</text>
  <line x1="80" y1="216" x2="1520" y2="216" stroke="#e2e9f2" stroke-width="2"/>

  <text x="80" y="272" font-family="DejaVu Sans" font-size="16" font-weight="bold" fill="#1d5bd5" letter-spacing="2">VERSIÓN PRINCIPAL</text>
  <rect x="80" y="292" width="1440" height="230" rx="18" fill="#f7fafd"/>
  ${marco(140, 336, 142, 32)}
  ${cuboEn(140, 336, 0.277)}
  <text x="330" y="410" font-family="${FUENTE}" font-size="74" font-weight="800" letter-spacing="-2" fill="#17295a">JEMCIS</text>
  <text x="334" y="456" font-family="${FUENTE}" font-size="27" font-weight="700" letter-spacing="11" fill="#1d5bd5">SYSTEM</text>

  <rect x="80" y="546" width="1440" height="230" rx="18" fill="#0f1d3f"/>
  ${marco(140, 590, 142, 32)}
  ${cuboEn(140, 590, 0.277)}
  <text x="330" y="664" font-family="${FUENTE}" font-size="74" font-weight="800" letter-spacing="-2" fill="#ffffff">JEMCIS</text>
  <text x="334" y="710" font-family="${FUENTE}" font-size="27" font-weight="700" letter-spacing="11" fill="#bfe0fd">SYSTEM</text>

  <text x="80" y="832" font-family="DejaVu Sans" font-size="16" font-weight="bold" fill="#1d5bd5" letter-spacing="2">ISOTIPO</text>
  ${marco(80, 852, 120, 28)}${cuboEn(80, 852, 0.234)}
  ${marco(232, 884, 88, 20)}${cuboEn(232, 884, 0.172)}
  ${marco(348, 908, 64, 15)}${cuboEn(348, 908, 0.125)}
  ${marco(436, 924, 48, 11)}${cuboEn(436, 924, 0.094)}

  <text x="620" y="832" font-family="DejaVu Sans" font-size="16" font-weight="bold" fill="#1d5bd5" letter-spacing="2">PALETA</text>
  ${muestras
    .map(
      ([color, nombre], i) => `
    <rect x="${620 + i * 220}" y="852" width="76" height="76" rx="14" fill="${color}" stroke="#e2e9f2"/>
    <text x="${620 + i * 220}" y="956" font-family="DejaVu Sans" font-size="15" font-weight="bold" fill="#17295a">${color.toUpperCase()}</text>
    <text x="${620 + i * 220}" y="980" font-family="DejaVu Sans" font-size="15" fill="#5b6b7d">${nombre}</text>`,
    )
    .join("")}

  <text x="80" y="1044" font-family="DejaVu Sans" font-size="15" fill="#8b97a6">© 2026 Josue Vaca Valencia · Todos los derechos reservados</text>
</svg>`;

await sharp(Buffer.from(hoja)).png({ compressionLevel: 9 }).toFile(`${SALIDA}/hoja-de-marca.png`);

console.log("Marca generada en public/marca/");

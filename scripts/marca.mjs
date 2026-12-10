/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

/**
 * Definición vectorial de la marca. Es la única fuente del isotipo: de aquí
 * salen los iconos de la aplicación instalable, los archivos de `public/marca`
 * y el bloque de cabecera de la interfaz.
 *
 * El símbolo es una caja unitaria en perspectiva isométrica —la unidad de carga
 * de cualquier almacén— dibujada con tres caras de distinta luminosidad.
 */

export const CARAS_CUBO = `
  <path d="M256 104 404 190 256 276 108 190Z" fill="#ffffff"/>
  <path d="M256 276 404 190 404 360 256 446Z" fill="#a9cdf7"/>
  <path d="M256 276 108 190 108 360 256 446Z" fill="#d8e9ff"/>
  <path d="M256 104 404 190 404 360 256 446 108 360 108 190Z" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="6" stroke-linejoin="round"/>
  <path d="M256 276v170M256 276 108 190M256 276l148-86" fill="none" stroke="#ffffff" stroke-opacity="0.9" stroke-width="6" stroke-linejoin="round"/>`;

const GRADIENTE = `<linearGradient id="jemcisFondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b91f3"/>
      <stop offset="100%" stop-color="#17295a"/>
    </linearGradient>`;

/**
 * Isotipo cuadrado: la versión que usan el manifest, las redes sociales y el
 * icono de escritorio del sistema operativo.
 */
export function isotipoSvg({ tamano = 512, relleno = false } = {}) {
  const margen = relleno ? 76 : 0;
  const escala = (relleno ? 0.7 : 1) * 1.14;
  const radio = relleno ? 0 : 116;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tamano}" height="${tamano}" viewBox="0 0 512 512">
  <defs>${GRADIENTE}</defs>
  <rect width="512" height="512" rx="${radio}" fill="url(#jemcisFondo)"/>
  <g transform="translate(${margen} ${margen}) scale(${escala}) translate(-40 -40)">${CARAS_CUBO}</g>
</svg>`;
}

const PALETAS = {
  claro: { fondo: "#ffffff", nombre: "#17295a", sistema: "#1d5bd5" },
  oscuro: { fondo: "transparente", nombre: "#ffffff", sistema: "#bfe0fd" },
};

/**
 * Logotipo horizontal: isotipo + nombre + descriptor. Se usa en la cabecera de
 * la aplicación, en la documentación y en el material impreso.
 */
export function logotipoSvg({ variante = "claro", ancho = 1200 } = {}) {
  const paleta = PALETAS[variante];
  const alto = 300;
  const fondo =
    paleta.fondo === "transparente" ? "" : `<rect width="${ancho}" height="${alto}" fill="${paleta.fondo}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">
  <defs>${GRADIENTE}</defs>
  ${fondo}
  <g transform="translate(72 74) scale(0.29)">${isotipoSvg({ tamano: 512 })
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>/, "")}</g>
  <text x="250" y="164" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="86" font-weight="800" letter-spacing="-2" fill="${paleta.nombre}">JEMCIS</text>
  <text x="254" y="216" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="32" font-weight="700" letter-spacing="13" fill="${paleta.sistema}">SYSTEM</text>
</svg>`;
}

/** Coloca el isotipo en una hoja mayor (hojas de marca, presentaciones). */
export function cuboEn(x, y, escala) {
  return `<g transform="translate(${x} ${y}) scale(${escala})">${CARAS_CUBO}</g>`;
}

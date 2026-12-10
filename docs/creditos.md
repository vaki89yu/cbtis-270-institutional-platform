# Créditos

## Institución

Centro de Bachillerato Tecnológico Industrial y de Servicios No. 270
CCT 08DCT0270T · Ciudad Juárez, Chihuahua, México
Dependencia: SEP · DGETI · Dirección General de Planeación y Vinculación

## Proyecto

JEMCIS SYSTEM, plataforma de Logística desarrollada para la carrera técnica en Logística del plantel.
Comprende el portal público de la carrera, el panel académico y los formatos
institucionales del área.

## Autoría

**Josue Vaca Valencia** — desarrollo, arquitectura, diseño de interfaz y contenido académico
de la plataforma. Docente del plantel.

Obra desarrollada para el CBTIS No. 270, Ciudad Juárez, Chihuahua, México.

Contacto: josue.vaca.valencia2427@cbtis270.edu.mx

## Marca

La marca **JEMCIS SYSTEM** se compone de una portada de logística global —globo,
avión, camión, buque y monograma JS— y de la insignia del monograma, que es la
que se usa en tamaños pequeños. Los archivos están en `public/marca/`:

- `portada-jemcis.webp`: pieza principal, para portadas y material impreso.
- `insignia.png`: monograma recortado en cuadrado, origen de los iconos.
- `og-jemcis.jpg`: versión 1200x630 para tarjetas sociales.
- `hoja-de-marca.png`: lámina con usos, tamaños mínimos y paleta.

Los iconos se regeneran con `npm run iconos:generar` y la lámina con
`npm run marca:generar`.

## Contenido académico

Los módulos, submódulos y horas se tomaron del plan de estudios DGETI de la carrera técnica
en Logística. Los formatos institucionales siguen los lineamientos de control escolar del
plantel.

## Agradecimientos

Al personal docente y de control escolar del plantel que revisó los flujos de asistencias,
calificaciones y formatos, y al alumnado que participó en las pruebas de uso.

## Bibliotecas de código abierto

El proyecto utiliza Next.js, React, Tailwind CSS, Drizzle ORM, `pg`, `pdf-lib`, `exceljs`,
`leaflet` y `nodemailer`, entre otras. Cada una conserva su licencia original.

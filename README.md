# JEMCIS SYSTEM · Plataforma de Logística

<img src="public/marca/portada-jemcis.webp" alt="JEMCIS SYSTEM · Logística inteligente, sin límites" width="760">

JEMCIS SYSTEM es el nombre de la plataforma. Su primera instalación opera en la carrera
técnica en Logística del Centro de Bachillerato Tecnológico Industrial y de Servicios No.
270 (Ciudad Juárez, Chihuahua), y el producto puede instalarse en cualquier plantel de
media superior que ofrezca la carrera. Integra el portal público con el plan de estudios
DGETI ya cargado y un panel de trabajo para estudiantes, docentes y dirección: actividades,
materiales, formatos y escenarios de rastreo sólo se activan, no se capturan.

## Alcance funcional

- **Aulas y clase en vivo.** Apertura de aulas por módulo y parcial, pase de lista con
  código de seis dígitos, tablero del día, muro de avisos, horario y materiales de lectura.
- **Evaluación.** 200 actividades alineadas al plan DGETI, entregas de evidencia, rúbricas,
  boleta del alumno, concentrado del docente y reportes imprimibles para firma.
- **Biblioteca de formatos.** 20 formatos institucionales llenables (órdenes de compra,
  kardex, cartas porte, pedimentos, listas de verificación) y 6 plantillas de Excel.
- **Cuestionarios.** 15 cuestionarios autocalificables, banco de reactivos del docente y
  analítica por reactivo.
- **Rastreo de embarques.** 25 escenarios logísticos con mapa en vivo y avance por etapas.
- **Expedientes y seguimiento.** Expediente del alumno, alertas tempranas de riesgo,
  concentrado de indicadores y bitácora de auditoría.
- **Comunicación.** Avisos institucionales, banner urgente, mensajes internos,
  notificaciones, recordatorios automáticos y calendario de entregas.
- **Consulta para tutores.** Liga personal por alumno, de sólo lectura y sin cuenta.
- **Operación escolar.** Altas y bajas de usuarios, carga de grupos desde Excel,
  justificantes de inasistencia, constancias y kardex en PDF.

El detalle de cada función está en [docs/catalogo-de-funciones.md](docs/catalogo-de-funciones.md).

## Arquitectura

| Capa          | Tecnología                                                                |
| ------------- | ------------------------------------------------------------------------- |
| Interfaz      | Next.js 16 (App Router), React 19, Tailwind CSS 4                         |
| Lenguaje      | TypeScript en modo estricto                                               |
| Datos         | PostgreSQL con Drizzle ORM (32 tablas)                                    |
| Autenticación | Sesión propia con cookies firmadas, Google OAuth y códigos OTP por correo |
| Documentos    | PDF con `pdf-lib`, hojas de cálculo con `exceljs`                         |
| Distribución  | Aplicación web instalable (manifest, service worker, iconos)              |

El panel se renderiza en el servidor y las mutaciones pasan por Server Actions; las rutas
`/api/*` atienden descargas, integraciones y trabajos programados. El detalle de módulos,
modelo de datos y flujos está en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior (opcional: sin base de datos la plataforma funciona en modo
  demostración con almacenamiento en memoria)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local     # completar las variables necesarias
npm run dev                    # http://localhost:3000
```

Para preparar la base de datos y los datos de ejemplo:

```bash
npm run db:seed
```

## Variables de entorno

Todas se documentan en [.env.example](.env.example). Las mínimas para desarrollo son
`AUTH_SECRET` (firma de sesiones) y, si se desea persistencia, `DATABASE_URL`. El correo de
los códigos OTP se envía con Resend o SMTP; sin proveedor configurado el código se muestra
en pantalla y la plataforma avisa que está en modo demostración.

## Scripts

| Comando                           | Qué hace                                          |
| --------------------------------- | ------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                            |
| `npm run build` · `npm start`     | Compilación y arranque de producción              |
| `npm run lint`                    | Revisión de ESLint                                |
| `npm run typecheck`               | Verificación de tipos                             |
| `npm run format` · `format:check` | Formato con Prettier                              |
| `npm run db:seed`                 | Esquema y datos iniciales                         |
| `npm run formatos:generar`        | Regenera las plantillas de Excel de la biblioteca |
| `npm run iconos:generar`          | Regenera los iconos de la aplicación instalable   |

## Organización del repositorio

```
src/app            rutas del portal público, del panel y de la API
src/components     componentes de interfaz reutilizables
src/db             conexión, esquema y tipos de la base de datos
src/lib            dominio: aulas, evaluación, formatos, rastreo, sesión, permisos
src/lib/actions    Server Actions (mutaciones)
src/lib/academico  catálogos precargados del plan de estudios
src/lib/formatos   biblioteca de formatos y generación de documentos
scripts            utilidades de línea de comandos
docs               documentación funcional y técnica
public             recursos estáticos, formatos descargables e iconos
```

## Convenciones de código

- TypeScript estricto, sin `any` ni supresiones de tipos.
- Nombres de dominio en español (`aulas`, `asistencias`, `expedientes`); API de la
  plataforma y utilidades en el mismo idioma para no mezclar vocabularios.
- Componentes en kebab-case, un archivo por componente, sin lógica de datos en la vista.
- Sin registros de depuración en el código: los avisos al operador usan `console.warn`
  únicamente cuando hay un fallo real.
- Formato y lint obligatorios antes de integrar cambios (`npm run lint`, `npm run typecheck`,
  `npm run format:check`).

## Seguridad

- Sesión en cookie `HttpOnly`, `Secure`, `SameSite=None` y `Partitioned`, firmada con
  `AUTH_SECRET`; la firma no depende de ninguna clave escrita en el código.
- Contraseñas con `scrypt` y sal por usuario.
- Códigos OTP de seis dígitos con vigencia de diez minutos y un solo uso.
- Permisos por rol y por pertenencia: un docente sólo ve sus aulas y un alumno su propio
  expediente.
- Bitácora de auditoría de las acciones sensibles.

## Estado y limitaciones

- Sin `DATABASE_URL` la plataforma opera en modo demostración: útil para revisar la
  interfaz, sin persistencia real.
- La aplicación es instalable y el portal público abre sin conexión; el trabajo dentro del
  panel todavía requiere red.
- El envío de correo necesita un dominio verificado en el proveedor elegido.

## Autoría y licencia

© 2026 Josue Vaca Valencia. Obra desarrollada para el CBTIS No. 270. Los términos de uso y el
aviso de derechos se encuentran en [LICENSE.md](LICENSE.md); los créditos completos, en
[docs/creditos.md](docs/creditos.md).

# Arquitectura de la plataforma

Documento técnico de referencia: cómo está organizado el sistema, qué responsabilidades
tiene cada capa y por qué se tomaron las decisiones de diseño principales.

## 1. Visión general

La plataforma tiene dos superficies:

- **Portal público** (`/`, `/inicio`, `/login`, `/registro`, `/recuperar`): presenta la
  carrera técnica en Logística del plantel, sus módulos y competencias, y da acceso al
  panel.
- **Panel interno** (`/panel/*`): espacio de trabajo autenticado para estudiantes, docentes
  y dirección, con aulas, evaluación, asistencias, formatos, rastreo y expedientes.

Ambas superficies comparten un mismo despliegue Next.js. El panel se renderiza en el
servidor, de modo que los permisos y los datos se resuelven antes de enviar el HTML al
navegador.

## 2. Tecnologías

| Pieza | Elección | Motivo |
| --- | --- | --- |
| Marco de aplicación | Next.js 16, App Router | Rutas anidadas, Server Components y Server Actions en un solo despliegue |
| Interfaz | React 19 + Tailwind CSS 4 | Componentes de servidor por defecto y estilos utilitarios sin CSS global disperso |
| Lenguaje | TypeScript estricto | Contratos de datos verificados en compilación; el proyecto compila sin `any` |
| Base de datos | PostgreSQL + Drizzle ORM | SQL explícito, tipado y migrable; funciona igual en local y en servicios administrados |
| Documentos | `pdf-lib` y `exceljs` | Generación de PDF y hojas de cálculo en el servidor, sin servicios externos |
| Mapas | Leaflet | Rastreo de embarques sin llave de API |
| Correo | Resend o SMTP (`nodemailer`) | Entrega de códigos OTP con proveedor intercambiable |

## 3. Capas y responsabilidades

```
src/app                 rutas y composición de pantallas
src/components          interfaz reutilizable
src/lib/actions         mutaciones (Server Actions)
src/lib                dominio y acceso a datos
src/lib/academico       catálogos precargados del plan de estudios
src/lib/formatos        biblioteca de formatos y documentos
src/db                  esquema Drizzle, tipos y pool de conexión
scripts                 tareas de línea de comandos
```

Reglas de dependencia:

1. `src/app` y `src/components` no consultan la base de datos: piden datos a `src/lib`.
2. Las mutaciones viven en `src/lib/actions` y validan permisos antes de escribir.
3. `src/lib` concentra las reglas de negocio y es la única capa que habla con Drizzle.
4. `src/db` no conoce reglas de negocio: sólo describe tablas y expone la conexión.

## 4. Modelo de datos

32 tablas agrupadas por dominio:

| Dominio | Tablas |
| --- | --- |
| Identidad y acceso | `users`, `student_profiles`, `teacher_profiles`, `sessions`, `otp_codes` |
| Aulas | `courses`, `course_teachers`, `enrollments`, `materials`, `class_sessions`, `class_posts` |
| Evaluación | `assignments`, `submissions`, `quiz_attempts`, `quiz_questions` |
| Asistencias | `attendances`, `attendance_sessions`, `attendance_justifications` |
| Formatos y documentos | `formatos_llenados`, `logistics_templates`, `formato_habilitaciones` |
| Almacén y rastreo | `warehouse_practices`, `shipments`, `shipment_events` |
| Comunicación | `announcements`, `internal_messages`, `notifications`, `urgent_banner` |
| Tutoría | `tutor_links` |
| Operación | `audit_log`, `user_activity`, `platform_settings` |

El esquema se declara en `src/db/schema.ts`. La aplicación aplica el DDL base al arrancar
(`src/lib/ensure-schema.ts`) para que un entorno nuevo quede operativo sin pasos manuales.

## 5. Sesión y autenticación

1. El usuario entra con correo y contraseña, con Google o con un código OTP.
2. El servidor crea un token aleatorio de 32 bytes y lo guarda en `sessions`.
3. Se emiten dos cookies: una `HttpOnly` con el token y una copia legible que permite
   recuperar la sesión cuando el navegador bloquea cookies de terceros (panel embebido y
   aplicación instalada).
4. La cookie de "pista" lleva los datos mínimos del usuario firmados con HMAC-SHA256 y la
   clave `AUTH_SECRET`; al volver a entrar se verifica la firma y se contrastan rol y estado
   contra la base.
5. Las cookies viajan con `SameSite=None`, `Secure` y `Partitioned` porque la plataforma se
   usa en contextos embebidos.

Contraseñas: `scrypt` con sal única por usuario (`salt:derivada`). Códigos OTP: seis
dígitos, diez minutos de vigencia y un solo uso, con respaldo en cookies para no perder el
flujo si la base falla de forma momentánea.

## 6. Permisos

Tres roles: `admin` (dirección), `docente` y `estudiante`.

- `src/lib/guards.ts` resuelve el usuario en cada ruta del panel y corta el acceso.
- Las consultas de `src/lib/consultas.ts` filtran por pertenencia: el docente sólo ve sus
  aulas; el estudiante, su propio avance.
- `src/lib/permisos-aula.ts` y `src/lib/permisos-documentos.ts` concentran las reglas de
  quién puede abrir un formato o calificar una entrega.
- Las acciones sensibles se registran en `audit_log` (`src/lib/auditoria.ts`).

## 7. Documentos

Tres mecanismos conviven:

| Mecanismo | Uso |
| --- | --- |
| Vistas imprimibles (`src/lib/formatos/imprimible.ts`) | Concentrados, listas de asistencia y formatos llenables con estilo de imprenta y `@media print` |
| PDF en servidor (`src/lib/formatos/pdf.ts`, `constancia.ts`, `justificante.ts`) | Constancias, kardex y justificantes descargables |
| Hojas de cálculo (`src/lib/exportacion.ts`, `src/lib/formatos/plantillas.ts`) | Exportación de concentrados y plantillas de Excel de la biblioteca |

La biblioteca de formatos se declara en `src/lib/formatos/catalogo.ts` (20 formatos) y se
complementa con seis plantillas de Excel en `public/formatos`.

## 8. Datos precargados

El plan de estudios DGETI vive en el repositorio, no en la base:

| Catálogo | Archivo | Contenido |
| --- | --- | --- |
| Actividades | `src/lib/academico/actividades.ts` | 200 actividades (40 por módulo, repartidas en tres parciales) |
| Materiales | `src/lib/academico/materiales.ts` | 20 lecturas y guías |
| Cuestionarios | `src/lib/academico/cuestionarios.ts` | 15 cuestionarios autocalificables |
| Formatos | `src/lib/formatos/catalogo.ts` | 20 formatos institucionales llenables |
| Embarques | `src/lib/academico/embarques.ts` | 25 escenarios de rastreo con ruta y etapas |

El docente activa lo que va a usar; nada se captura a mano al inicio del semestre.

## 9. Rutas de API

| Ruta | Función |
| --- | --- |
| `/api/auth/google` · `/callback` | Inicio y retorno del flujo OAuth |
| `/api/otp` | Emisión y verificación de códigos |
| `/api/me` | Sesión actual |
| `/api/buscar` | Búsqueda global del panel |
| `/api/avisos` | Avisos publicados |
| `/api/docentes` | Directorio docente para el registro |
| `/api/formatos/guardar` · `/pdf` | Guardado y descarga de formatos |
| `/api/constancias/[tipo]/[studentId]` | Constancias y kardex |
| `/api/justificantes/[attendanceId]` | Justificantes de inasistencia |
| `/api/reportes/grupo/[courseId]` | Reporte de grupo |
| `/api/exportar/[tipo]` | Exportación a Excel y CSV |
| `/api/embarques/[id]/posicion` | Posición del embarque para el mapa |
| `/api/cuestionarios/resolver` | Calificación de un intento en el servidor |
| `/api/cron/recordatorios` | Trabajo diario de recordatorios |
| `/api/health` | Estado del servicio |

## 10. Trabajos programados

`vercel.json` declara el cron diario de recordatorios. La ruta exige
`Authorization: Bearer $CRON_SECRET`; sin esa variable, sólo la dirección puede ejecutarla
a mano desde el panel.

## 11. Aplicación instalable

`public/manifest.webmanifest` y `public/sw.js` dan soporte de instalación: caché de recursos
estáticos y de las páginas públicas, sin cachear el panel ni las respuestas de la API. El
trabajo dentro del panel requiere conexión.

## 12. Modo demostración

Si no hay `DATABASE_URL`, `src/db/index.ts` levanta un pool inerte y `src/lib/demo-store.ts`
mantiene los datos en un almacén en memoria con la misma interfaz que las consultas. Así se
puede revisar la plataforma completa sin base de datos; al configurar la cadena de conexión,
la aplicación usa PostgreSQL sin cambios de código.

## 13. Decisiones de diseño

- **Server Actions en lugar de una API intermedia** para las mutaciones del panel: menos
  superficie expuesta y validación en el mismo lugar donde se aplican los permisos.
- **Catálogos en código** para el plan de estudios: versionables, revisables y sin captura
  inicial.
- **Cookies particionadas** porque la plataforma se consulta dentro de paneles embebidos y
  como aplicación instalada.
- **Generación de documentos en el servidor** para que el resultado no dependa del navegador
  ni de complementos externos.

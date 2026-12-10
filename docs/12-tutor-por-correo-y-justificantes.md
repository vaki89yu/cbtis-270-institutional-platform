# Enlace de tutor por correo y justificantes de inasistencia

Dos funciones que evitan trámites presenciales: entregar el enlace de consulta del tutor
por correo y emitir el justificante de una falta sin pasar por ventanilla.

---

## 1 · Envío del enlace de tutor por correo

### Cómo funciona
El formulario de `/panel/expedientes/[id]` → «Enlace de consulta para tutores» tiene un campo
**«Correo del tutor (opcional)»**. Si se captura:

1. Se valida el formato del correo (si no es válido, no se crea nada y se avisa).
2. Se crea el enlace igual que antes (token aleatorio, hash en la base, caducidad, cookie de 3
   minutos).
3. Se envía un correo institucional con la liga, la vigencia y la advertencia de que es personal
   e intransferible.
4. Se guarda `tutor_links.tutor_email` para mostrarlo en la lista («Enviado a …»).
5. Se registra `enlace_tutor_enviado` en la bitácora.

### Si no hay SMTP
El enlace se crea igual y el mensaje de la pantalla lo dice explícitamente:
«El correo no salió (SMTP sin configurar): copia la liga y compártela». La liga sigue visible una
sola vez con la cookie de 3 minutos, así que no se pierde el flujo.

### Detalle técnico
- Nueva columna `tutor_links.tutor_email text` (`ALTER TABLE … ADD COLUMN IF NOT EXISTS`).
- `crearEnlaceTutor` acepta `email` y lo guarda; `plantillaEnlaceTutor` arma asunto, texto y HTML.
- El envío ocurre en la acción de servidor, que ya tenía acceso a `headers()` para construir la
  URL absoluta del enlace.
- El correo nunca contiene el hash ni datos de otros alumnos: sólo nombre del alumno, liga y
  vigencia.

---

## 2 · Justificante de inasistencia en PDF

### Dónde
- `GET /api/justificantes/[attendanceId]` → PDF.
- Botón **«Justificante PDF»** en la tarjeta «Faltas recientes» del expediente.

### Quién puede
Se comparte el mismo criterio que constancias y kardex, ahora centralizado en
`src/lib/permisos-documentos.ts`:

| Rol | Acceso |
| --- | --- |
| Estudiante | sus propios registros |
| Docente | alumno tutorizado o de cualquiera de sus aulas (titular o co-docente) |
| Dirección | cualquier alumno |
| Sin sesión | `401` |
| Registro inexistente | `404` |
| Sin PostgreSQL | `503` con mensaje |

### Contenido
- Encabezado institucional y título «JUSTIFICANTE DE INASISTENCIA».
- Párrafo con nombre, matrícula, semestre, grupo y turno del alumno; asignatura, clave, docente y
  fecha/hora del registro.
- Texto distinto según el estado: «no asistió» (falta) o «presentó una falta justificada».
- Motivo registrado por el aula, o «no especificado».
- Nota de que la justificación formal con comprobantes se resuelve en control escolar.
- Firmas de docente del aula y control escolar, más folio `CB270-J<registro>-AAAAMMDDHHmm`.

### Auditoría
Cada descarga registra `justificante_generado` con alumno, clave de la asignatura, estado y folio.

### Privacidad
El listado «Faltas recientes» sólo muestra las últimas seis faltas del alumno abierto y respeta
las mismas reglas de acceso del expediente (el estudiante sólo ve el suyo).


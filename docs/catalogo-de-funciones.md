# Catálogo de funciones

Inventario de JEMCIS SYSTEM, plataforma de Logística del CBTIS No. 270, ordenado por área de trabajo.
Cada ficha indica qué resuelve la función y en qué pantalla del panel se encuentra.

## 1. Portal público

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Presentación de la carrera | `/` | Módulos, competencias, campo laboral y perfil de egreso con video de portada |
| Acceso institucional | `/login` | Entrada con correo y contraseña, con Google o con código de verificación |
| Registro | `/registro` | Alta de estudiantes y docentes con validación de correo y asignación de grupo y módulo |
| Recuperación de contraseña | `/recuperar` | Restablecimiento con código enviado al correo registrado |
| Aviso urgente | Encabezado del portal | Banda de mensajes críticos administrada desde dirección |
| Aplicación instalable | Todo el portal | Instalación en el teléfono con icono y apertura sin conexión del portal público |

## 2. Aulas y clase

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Apertura de aulas | `/panel/clases/nueva` | El docente abre su aula por módulo, semestre, grupo y parcial |
| Panel del aula | `/panel/clases/[id]` | Concentra alumnos, actividades, material, muro, horario y pase de lista |
| Tablero del día | Aula | Muestra qué toca hoy y abre la clase en un clic |
| Pase de lista con código | Aula · asistencia | Código de seis dígitos que el alumno confirma desde su cuenta; evita el registro a distancia |
| Muro del aula | Aula | Avisos y dudas del grupo, con respuestas del docente |
| Horario del aula | Aula | Días y horas de clase, con aviso de la próxima sesión |
| Materiales de lectura | `/panel/material/[clave]` | 20 lecturas y guías ya redactadas; el docente activa las que va a usar |
| Co-docencia | Aula | Varios docentes pueden atender un mismo grupo |
| Actualización en vivo | Aula | Refresco periódico de la información sin recargar la página |

## 3. Evaluación

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Actividades precargadas | Aula | 200 actividades alineadas al plan DGETI, repartidas en tres parciales; el docente activa |
| Entrega de evidencias | `/panel/tareas/[id]` | El alumno sube su trabajo y el docente lo revisa y califica |
| Rúbricas | Entrega | Cuatro criterios con retroalimentación escrita |
| Calificaciones | `/panel/calificaciones` | Boleta del alumno y concentrado del docente por parcial |
| Reportes para firma | `/panel/calificaciones/imprimir` | Concentrado oficial imprimible |
| Cuestionarios | `/panel/cuestionarios` | 15 cuestionarios autocalificables calificados en el servidor |
| Banco de reactivos | `/panel/cuestionarios/banco` | El docente agrega reactivos propios con explicación |
| Analítica por reactivo | `/panel/cuestionarios/analitica` | Acierto por pregunta, opción más elegida y error más común |

## 4. Asistencias y justificantes

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Registro de asistencia | `/panel/asistencias` | Pase de lista por sesión, con retardos y faltas |
| Lista mensual imprimible | `/panel/asistencias/imprimir` | Formato oficial de control escolar |
| Justificantes | Expediente del alumno | El tutor sube evidencia y el docente aprueba o rechaza la falta |

## 5. Formatos institucionales

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Biblioteca | `/panel/formatos` | 20 formatos de Logística: órdenes de compra, kardex, cartas porte, pedimentos, listas de verificación |
| Formato llenable | `/panel/formatos/[codigo]` | Captura guiada con catálogos (INCOTERMS, monedas, unidades, configuración vehicular) |
| Impresión y PDF | Vista del formato | Dictamen imprimible y descarga en PDF |
| Habilitación por grupo | Biblioteca | Dirección y docentes deciden qué formato ve cada grupo y semestre |
| Plantillas de Excel | Biblioteca | Seis plantillas descargables para trabajo en hoja de cálculo |

## 6. Almacén y rastreo

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Almacén escuela | `/panel/almacen` | Prácticas de recepción, acomodo y conteo con evidencia |
| Rastreo de embarques | `/panel/embarques` | 25 escenarios logísticos con origen, destino, carga y etapas |
| Mapa en vivo | `/panel/embarques/[id]` | Posición del embarque y avance por puntos de control |
| Seguimiento del grupo | `/panel/embarques` | El docente ve el avance de cada equipo en su escenario |

## 7. Expedientes y seguimiento

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Expediente del alumno | `/panel/expedientes/[id]` | Datos, asistencias, calificaciones, entregas, formatos y línea de tiempo |
| Alerta temprana | `/panel/seguimiento` | Detecta tres faltas seguidas, 20 % de inasistencia, dos entregas pendientes o promedio menor a 7 |
| Indicadores del plantel | `/panel/seguimiento` | Panorama de asistencia, entregas y riesgo por grupo |
| Constancias y kardex | Expediente | Documentos en PDF con el formato institucional |
| Consulta para tutores | `/consulta/[token]` | Liga personal de sólo lectura para madre, padre o tutor, sin cuenta ni contraseña |

## 8. Comunicación

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Avisos institucionales | `/panel/avisos` | Publicación por rol, con vigencia |
| Banner urgente | Portal y panel | Mensaje crítico con enlace y cierre por el usuario |
| Mensajes internos | `/panel/mensajes` | Conversación entre docentes y alumnos de un mismo grupo |
| Notificaciones | `/panel/notificaciones` | Entregas, calificaciones, justificantes y avisos |
| Recordatorios automáticos | `/api/cron/recordatorios` | Aviso diario de entregas próximas y resumen semanal para docentes |
| Calendario | `/panel/calendario` | Entregas y sesiones del mes por aula |

## 9. Administración

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Usuarios | `/panel/usuarios` | Altas, bajas, cambio de rol, reasignación de docente y restablecimiento de contraseña |
| Carga de grupos | Aula · lista del grupo | Importación de alumnos desde Excel |
| Bitácora | `/panel/bitacora` | Registro consultable de acciones sensibles |
| Búsqueda global | Barra del panel | Localiza alumnos, aulas, formatos y documentos con `Ctrl/⌘ + K` |
| Exportación | Paneles con datos | Descarga a Excel y CSV |
| Cuentas y dispositivos | Sesión | Sesiones abiertas y cierre remoto |

## 10. Accesibilidad y uso en el salón

| Función | Dónde | Qué resuelve |
| --- | --- | --- |
| Modo clase | Barra del panel | Alto contraste y letra grande para proyectar |
| Navegación por teclado | Todo el panel | Foco visible y atajos en la búsqueda |
| Movimiento reducido | Portal | Respeta `prefers-reduced-motion` |

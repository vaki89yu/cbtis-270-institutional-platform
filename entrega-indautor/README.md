# Paquete de depósito

Material preparado para el registro de la obra. Esta carpeta no se versiona.

| Archivo                           | Contenido                                                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `JEMCIS-SYSTEM-Codigo-Fuente.pdf` | Compilación imprimible: portada, índice con páginas, documentación, configuración y los archivos fuente con numeración de líneas.         |
| `JEMCIS-SYSTEM-Fuente.zip`        | Código completo sin historial de Git, sin dependencias instaladas y sin archivos de entorno. Incluye `LEEME.txt` con la puesta en marcha. |
| `generar-paquete.py`              | Generador del PDF. Requiere `reportlab`, `pygments` y `pypdfium2` (opcional, sólo para revisar páginas).                                  |

## Regenerar

```bash
python3 -m venv /tmp/venv-indautor
/tmp/venv-indautor/bin/pip install reportlab pygments pypdfium2
/tmp/venv-indautor/bin/python generar-paquete.py

# ZIP sin historial ni entorno (desde la raíz del repositorio)
zip -r -X entrega-indautor/JEMCIS-SYSTEM-Fuente.zip . \
  -x ".git/*" "node_modules/*" ".next/*" ".env.local" ".env" "entrega-indautor/*" "*.log"
zip -j entrega-indautor/JEMCIS-SYSTEM-Fuente.zip entrega-indautor/LEEME.txt
```

El generador registra en la portada el número de archivos, las líneas compiladas y la
revisión del repositorio desde la que se armó la compilación.

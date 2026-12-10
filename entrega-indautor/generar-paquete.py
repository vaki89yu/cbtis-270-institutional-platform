#!/usr/bin/env python3
"""Compila el código fuente en un PDF imprimible para el depósito de obra."""

import os
import subprocess
import sys
from datetime import date
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Preformatted,
    Table,
    TableStyle,
)

RAIZ = Path("/home/user/cbtis-270-institutional-platform")
SALIDA = RAIZ / "entrega-indautor" / "JEMCIS-SYSTEM-Codigo-Fuente.pdf"

FUENTES = "/usr/share/fonts/truetype/dejavu"
pdfmetrics.registerFont(TTFont("Mono", f"{FUENTES}/DejaVuSansMono.ttf"))
pdfmetrics.registerFont(TTFont("MonoBold", f"{FUENTES}/DejaVuSansMono-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Sans", f"{FUENTES}/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("SansBold", f"{FUENTES}/DejaVuSans-Bold.ttf"))

AZUL = colors.HexColor("#17295a")
AZUL_CLARO = colors.HexColor("#1d5bd5")
GRIS = colors.HexColor("#5b6b7d")
GRIS_CLARO = colors.HexColor("#e6ebf1")
TINTA = colors.HexColor("#1b2531")

AUTOR = "Josue Vaca Valencia"
INSTITUCION = "Centro de Bachillerato Tecnológico Industrial y de Servicios No. 270"
ANIO = "2026"
TITULO = "JEMCIS SYSTEM"
SUBTITULO = "Plataforma de Logística"

SECCIONES = [
    ("Documentación", [
        "README.md",
        "LICENSE.md",
        "docs/ARQUITECTURA.md",
        "docs/catalogo-de-funciones.md",
        "docs/creditos.md",
        "docs/05-banco-de-reactivos-y-analitica.md",
        "docs/06-bitacora-y-exportacion.md",
        "docs/08-consulta-para-tutores.md",
        "docs/09-recordatorios-automaticos.md",
        "docs/10-busqueda-global-y-documentos.md",
        "docs/11-calendario-avisos-y-reporte.md",
        "docs/12-tutor-por-correo-y-justificantes.md",
        "docs/README.md",
    ]),
    ("Configuración del proyecto", [
        "package.json",
        "next.config.ts",
        "tsconfig.json",
        "eslint.config.mjs",
        "postcss.config.mjs",
        "drizzle.config.json",
        "vercel.json",
        ".env.example",
        ".prettierrc.json",
        ".editorconfig",
        ".prettierignore",
        ".gitignore",
    ]),
    ("Código fuente · rutas y pantallas", []),
    ("Código fuente · componentes", []),
    ("Código fuente · datos y dominio", []),
    ("Código fuente · utilidades y recursos", []),
]


def archivos_de(patron):
    return sorted(
        str(p.relative_to(RAIZ))
        for p in RAIZ.glob(patron)
        if p.is_file()
    )


def construir_manifiesto():
    secciones = []
    for titulo, fijos in SECCIONES:
        if fijos:
            entradas = [f for f in fijos if (RAIZ / f).exists()]
        elif titulo.endswith("rutas y pantallas"):
            entradas = sorted(
                str(p.relative_to(RAIZ))
                for p in (RAIZ / "src" / "app").rglob("*")
                if p.is_file() and p.suffix in {".ts", ".tsx", ".css"}
            )
        elif titulo.endswith("componentes"):
            entradas = sorted(
                str(p.relative_to(RAIZ))
                for p in (RAIZ / "src" / "components").rglob("*")
                if p.is_file() and p.suffix in {".ts", ".tsx", ".css"}
            )
        elif titulo.endswith("datos y dominio"):
            entradas = sorted(
                str(p.relative_to(RAIZ))
                for p in (RAIZ / "src" / "db").rglob("*")
                if p.is_file() and p.suffix in {".ts", ".tsx"}
            ) + sorted(
                str(p.relative_to(RAIZ))
                for p in (RAIZ / "src" / "lib").rglob("*")
                if p.is_file() and p.suffix in {".ts", ".tsx"}
            )
        else:
            entradas = sorted(
                str(p.relative_to(RAIZ))
                for p in (RAIZ / "scripts").rglob("*")
                if p.is_file() and p.suffix in {".mjs", ".js"}
            ) + ["public/sw.js", "public/manifest.webmanifest"]
        secciones.append((titulo, entradas))
    return secciones


def cargar(ruta):
    texto = (RAIZ / ruta).read_text(encoding="utf-8", errors="replace")
    texto = texto.replace("\t", "  ").rstrip("\n")
    return texto


def main():
    secciones = construir_manifiesto()
    total_archivos = sum(len(e) for _, e in secciones)
    total_lineas = 0
    for _, entradas in secciones:
        for ruta in entradas:
            total_lineas += len(cargar(ruta).splitlines())

    try:
        commit = subprocess.check_output(
            ["git", "-C", str(RAIZ), "rev-parse", "--short", "HEAD"], text=True
        ).strip()
    except Exception:
        commit = "sin control de versiones"

    hoy = date.today().strftime("%d de %B de %Y")
    meses = {
        "January": "enero", "February": "febrero", "March": "marzo", "April": "abril",
        "May": "mayo", "June": "junio", "July": "julio", "August": "agosto",
        "September": "septiembre", "October": "octubre", "November": "noviembre",
        "December": "diciembre",
    }
    for en, es in meses.items():
        hoy = hoy.replace(en, es)

    estilo_h1 = ParagraphStyle(
        "h1", fontName="SansBold", fontSize=17, leading=21, textColor=AZUL,
        spaceBefore=6, spaceAfter=14, keepWithNext=1,
    )
    estilo_archivo = ParagraphStyle(
        "archivo", fontName="SansBold", fontSize=9.5, leading=12, textColor=AZUL,
        spaceBefore=14, spaceAfter=1, keepWithNext=1,
    )
    estilo_meta = ParagraphStyle(
        "meta", fontName="Sans", fontSize=7.2, leading=9, textColor=GRIS,
        spaceAfter=4,
    )
    estilo_indice = ParagraphStyle(
        "indice", fontName="Sans", fontSize=8.6, leading=11.6, textColor=TINTA,
    )

    ANCHO_UTIL = letter[0] - 2 * 42
    FUENTE_MONO = 7.0
    MAX_CARACTERES = int(ANCHO_UTIL / (0.602 * FUENTE_MONO)) - 6

    estilo_codigo = ParagraphStyle(
        "codigo", fontName="Mono", fontSize=FUENTE_MONO, leading=FUENTE_MONO * 1.28,
        textColor=TINTA, spaceAfter=2,
    )

    class Documento(BaseDocTemplate):
        def __init__(self, nombre, **kw):
            super().__init__(nombre, pagesize=letter, leftMargin=42, rightMargin=42,
                             topMargin=54, bottomMargin=44, title=f"{TITULO} · Código fuente",
                             author=AUTOR, subject="Código fuente de la obra", **kw)
            portada = Frame(0, 0, letter[0], letter[1], id="portada",
                            leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
            cuerpo = Frame(self.leftMargin, self.bottomMargin, self.width, self.height, id="cuerpo")
            self.addPageTemplates([
                PageTemplate(id="portada", frames=[portada], onPage=dibujar_portada),
                PageTemplate(id="cuerpo", frames=[cuerpo], onPage=dibujar_cuerpo),
            ])

        def afterFlowable(self, flowable):
            clave = getattr(flowable, "clave_indice", None)
            if clave is not None:
                paginas[clave] = self.page

    def dibujar_portada(canvas, doc):
        canvas.saveState()
        ancho, alto = letter
        canvas.setFillColor(AZUL)
        canvas.rect(0, alto - 9.2 * cm, ancho, 9.2 * cm, stroke=0, fill=1)
        canvas.setFillColor(colors.white)
        canvas.setFont("Sans", 8.4)
        canvas.drawCentredString(ancho / 2, alto - 2.3 * cm, INSTITUCION.upper())
        canvas.setFont("Sans", 8.4)
        canvas.drawCentredString(ancho / 2, alto - 2.85 * cm,
                                 "CARRERA TÉCNICA EN LOGÍSTICA · CIUDAD JUÁREZ, CHIHUAHUA")
        canvas.setStrokeColor(colors.HexColor("#60b0f8"))
        canvas.setLineWidth(0.8)
        canvas.line(4 * cm, alto - 3.5 * cm, ancho - 4 * cm, alto - 3.5 * cm)
        canvas.setFont("SansBold", 30)
        canvas.drawCentredString(ancho / 2, alto - 5.6 * cm, TITULO)
        canvas.setFont("Sans", 13)
        canvas.drawCentredString(ancho / 2, alto - 6.55 * cm, f"{SUBTITULO} · Código fuente de la aplicación web")
        canvas.setFont("Sans", 9.4)
        canvas.drawCentredString(ancho / 2, alto - 7.6 * cm,
                                 "Compilación íntegra del programa para registro de obra")

        y = alto - 12.2 * cm
        canvas.setFillColor(AZUL)
        canvas.setFont("SansBold", 11)
        canvas.drawString(3.2 * cm, y, "Autor")
        canvas.setFillColor(TINTA)
        canvas.setFont("Sans", 15)
        canvas.drawString(3.2 * cm, y - 0.85 * cm, AUTOR)
        canvas.setFont("Sans", 9.4)
        canvas.setFillColor(GRIS)
        canvas.drawString(3.2 * cm, y - 1.55 * cm, f"Obra desarrollada para el plantel · {ANIO}")

        caja_y = alto - 20.5 * cm
        canvas.setFillColor(colors.HexColor("#f3f6fa"))
        canvas.roundRect(3.2 * cm, caja_y, ancho - 6.4 * cm, 4.6 * cm, 10, stroke=0, fill=1)
        canvas.setFillColor(AZUL)
        canvas.setFont("SansBold", 8.6)
        canvas.drawString(3.9 * cm, caja_y + 3.65 * cm, "CONTENIDO DE ESTA COMPILACIÓN")
        datos = [
            ("Archivos fuente compilados", f"{total_archivos}"),
            ("Líneas compiladas", f"{total_lineas:,}".replace(",", " ")),
            ("Tecnologías", "Next.js 16 · React 19 · TypeScript · PostgreSQL"),
            ("Fecha de compilación", hoy),
            ("Revisión del repositorio", commit),
        ]
        canvas.setFont("Sans", 9)
        for i, (etiqueta, valor) in enumerate(datos):
            fila = caja_y + 3.0 * cm - i * 0.56 * cm
            canvas.setFillColor(GRIS)
            canvas.drawString(3.9 * cm, fila, etiqueta)
            canvas.setFillColor(TINTA)
            canvas.drawString(9.6 * cm, fila, valor)

        canvas.setFillColor(GRIS)
        canvas.setFont("Sans", 7.6)
        canvas.drawCentredString(
            ancho / 2, 2.4 * cm,
            f"© {ANIO} {AUTOR}. Todos los derechos reservados. Obra protegida por la Ley Federal del Derecho de Autor.",
        )
        canvas.drawCentredString(
            ancho / 2, 1.9 * cm,
            "Documento generado a partir del código fuente del proyecto; incluye documentación y configuración.",
        )
        canvas.restoreState()

    def dibujar_cuerpo(canvas, doc):
        canvas.saveState()
        ancho, alto = letter
        canvas.setStrokeColor(GRIS_CLARO)
        canvas.setLineWidth(0.7)
        canvas.line(42, alto - 36, ancho - 42, alto - 36)
        canvas.setFont("Sans", 7.4)
        canvas.setFillColor(GRIS)
        canvas.drawString(42, alto - 31, f"{TITULO} · {SUBTITULO}")
        canvas.drawRightString(ancho - 42, alto - 31, "Código fuente")
        canvas.line(42, 34, ancho - 42, 34)
        canvas.drawString(42, 24, f"© {ANIO} {AUTOR}")
        canvas.drawRightString(ancho - 42, 24, f"Página {doc.page}")
        canvas.restoreState()

    def tabla_indice(paginas):
        filas = []
        estilos = [
            ("FONT", (0, 0), (-1, -1), "Mono", 7.4),
            ("TEXTCOLOR", (0, 0), (-1, -1), TINTA),
            ("ALIGN", (1, 0), (1, -1), "RIGHT"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("TOPPADDING", (0, 0), (-1, -1), 1.6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 1.6),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, colors.HexColor("#f6f8fb")]),
        ]
        for titulo, entradas in secciones:
            filas.append([titulo, str(paginas.get(titulo, ""))])
            indice = len(filas) - 1
            estilos += [
                ("FONT", (0, indice), (-1, indice), "SansBold", 9),
                ("TEXTCOLOR", (0, indice), (-1, indice), AZUL),
                ("TOPPADDING", (0, indice), (-1, indice), 9),
                ("LINEBELOW", (0, indice), (-1, indice), 0.5, GRIS_CLARO),
                ("BACKGROUND", (0, indice), (-1, indice), colors.white),
            ]
            for ruta in entradas:
                filas.append([ruta, str(paginas.get(ruta, ""))])
                estilos.append(("LEFTPADDING", (0, len(filas) - 1), (0, len(filas) - 1), 16))
        tabla = Table(filas, colWidths=[ANCHO_UTIL - 48, 48], repeatRows=0)
        tabla.setStyle(TableStyle(estilos))
        return tabla

    def construir(paginas):
        historia = []
        historia.append(Spacer(1, 1))
        historia.append(NextPageTemplate("cuerpo"))
        historia.append(PageBreak())

        titulo_indice = Paragraph("Índice general", estilo_h1)
        historia.append(titulo_indice)
        historia.append(tabla_indice(paginas))
        historia.append(PageBreak())

        for titulo, entradas in secciones:
            if not entradas:
                continue
            encabezado = Paragraph(titulo, estilo_h1)
            encabezado.clave_indice = titulo
            historia.append(encabezado)
            for ruta in entradas:
                texto = cargar(ruta)
                lineas = texto.splitlines()
                numero = 0
                bloque = []
                for linea in lineas:
                    numero += 1
                    recortes = []
                    while len(linea) > MAX_CARACTERES:
                        recortes.append(linea[:MAX_CARACTERES])
                        linea = "    " + linea[MAX_CARACTERES:]
                    recortes.append(linea)
                    for i, trozo in enumerate(recortes):
                        prefijo = f"{numero:>5} " if i == 0 else "      "
                        bloque.append(prefijo + trozo)

                cabecera = Paragraph(ruta, estilo_archivo)
                cabecera.clave_indice = ruta
                peso = f"{len(lineas):,} líneas".replace(",", " ")
                meta = Paragraph(
                    f"{peso} · {len(texto):,} caracteres".replace(",", " "), estilo_meta
                )
                # El encabezado del archivo nunca queda solo al pie de página:
                # viaja junto con las primeras líneas del código.
                primeras = Preformatted("\n".join(bloque[:4]), estilo_codigo)
                historia.append(KeepTogether([cabecera, meta, primeras]))
                if len(bloque) > 4:
                    historia.append(Preformatted("\n".join(bloque[4:]), estilo_codigo))
                historia.append(Spacer(1, 6))
        return historia

    paginas = {}
    doc = Documento(str(SALIDA))
    doc.build(construir({}))

    numeros = dict(paginas)
    paginas = {}
    doc = Documento(str(SALIDA))
    doc.build(construir(numeros))

    print(f"PDF generado: {SALIDA}")
    print(f"{total_archivos} archivos · {total_lineas} líneas")


if __name__ == "__main__":
    main()

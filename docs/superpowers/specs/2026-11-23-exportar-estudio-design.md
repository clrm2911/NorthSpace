# Exportar el material de Estudio a PDF y Word (Fase 1) — diseño corto

Fecha: 2026-11-23 · Aprobado por César el 2026-11-23.

## Intención
El estudiante debe poder llevarse el material generado (resumen, cuestionario, tarjetas) como archivo. Hoy el panel de Estudio solo muestra "5 preguntas listas" y el contenido del quiz y de las tarjetas no se puede ver en ningún lado. Sustentación el 24-nov y feria el 27-nov.

## Objetivos
- En el panel de Estudio, cada generación aparece como un archivo: tipo + nombre del Espacio, fecha, un dato breve (n.º de preguntas o tarjetas, o fuentes citadas) y botones **PDF** y **Word**.
- **Resumen:** título, Espacio, fecha, texto y la lista "Fuentes citadas" (archivo, página si la hay).
- **Cuestionario:** preguntas numeradas con opciones a)–d); al final, sección **Respuestas** con letra correcta, explicación y fuente.
- **Tarjetas:** frente, reverso y fuente de cada una (en Word, una tabla de dos columnas).
- Nombre de archivo: `<tipo>-<espacio-slug>-<AAAA-MM-DD>.<pdf|docx>`.

## Fuera de alcance (no-objetivos)
Vista interactiva del quiz y las tarjetas (Fase 2), borrar generaciones, guardar archivos en el servidor (D-020), cambios de backend, contrato o BD.

## Restricciones
- Solo frontend: el API ya devuelve `contenido` y `fuentesCitadas` completos (`openapi.yaml`, `Generacion`).
- La fuente de cada pregunta o tarjeta llega como `fuenteId`: se traduce con las fuentes del Espacio cargadas en la página; si la fuente ya no existe, "Fuente eliminada".
- Las librerías se cargan con `import()` dinámico al hacer clic, para no hacer más pesada la carga inicial.
- No romper la demo: commit aparte, verificación con tests, lint y build, y prueba manual de César en local y en un preview de Vercel.

## Enfoques considerados
1. **`jspdf` (PDF) + `docx` (Word), generación en el navegador — elegido.** Descarga directa de archivos reales; dos dependencias nuevas cargadas bajo demanda.
2. Diálogo de impresión del navegador ("Guardar como PDF") — descartado: no es una descarga directa y el resultado depende del navegador; no resuelve Word.
3. HTML guardado como `.doc` — descartado: Word muestra una advertencia al abrirlo.
4. Generar los archivos en el servidor — descartado: más trabajo, toca el contrato y no aporta nada para la demo.

Fase por fases (opción C, elegida por César): Fase 1 = archivos; Fase 2 = vista interactiva, si queda tiempo.

## Decisiones de implementación (de Claude, por defecto)
- `src/app/estudio/exportar.ts`: funciones puras que convierten una `Generacion` en un documento neutro (título, subtítulo, secciones con párrafos, listas o tabla) y arman el nombre del archivo; probadas con vitest.
- `src/app/estudio/pdf.ts` y `src/app/estudio/word.ts`: convierten ese documento a PDF o DOCX y disparan la descarga.
- `page.tsx`: el listado de resultados pasa a tarjetas de archivo con los dos botones; `globals.css`: estilos de esa lista.
- Registro de las dependencias nuevas en `docs/decisiones.md`.

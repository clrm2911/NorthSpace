# Exportar el material de Estudio (Fase 1) — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cada generación del panel de Estudio se muestra como un archivo descargable en PDF y Word.

**Architecture:** Solo frontend. Una capa pura (`exportar.ts`) convierte una `Generacion` en un `Documento` neutro; dos renderizadores (`pdf.ts`, `word.ts`) lo convierten en `Blob`; `page.tsx` los carga con `import()` dinámico al hacer clic y dispara la descarga.

**Tech Stack:** Next.js 16 / React 19.2, TypeScript, vitest, `jspdf@4.2.1`, `docx@9.16.0`.

**Spec:** `docs/superpowers/specs/2026-11-23-exportar-estudio-design.md`

## Global Constraints

- Sin cambios en backend, contrato (`openapi.yaml`), BD ni almacenamiento de archivos (D-020).
- Las librerías se importan solo con `import()` dinámico desde el manejador del clic.
- Nombre de archivo: `<tipo>-<espacio-slug>-<AAAA-MM-DD>.<pdf|docx>`, con `tipo` = `resumen` | `cuestionario` | `tarjetas`.
- Fuente de un `fuenteId` desconocido: `"Fuente eliminada"`.
- Textos de interfaz en español; la entidad se llama "Espacio".

## Review Focus

1. Fuente borrada después de generar → la pregunta o tarjeta dice "Fuente eliminada" (test en Task 1).
2. Nombre de Espacio con tildes, eñes o símbolos ("Análisis Numérico / 2026") → slug `analisis-numerico-2026` (test en Task 1).
3. Generación sin preguntas ni tarjetas (contenido vacío o ausente) → documento con el párrafo "Este material no tiene contenido." y sin errores (test en Task 1).
4. Resumen largo → el PDF ajusta líneas y crea páginas nuevas en vez de cortar el texto (test en Task 2: un texto de 300 párrafos produce más de una página).
5. Doble clic o descargas seguidas → el botón queda desactivado mientras se arma el archivo (Task 3, revisión manual).

Limitación conocida, no se corrige en Fase 1: la fuente estándar de jsPDF (Helvetica, WinAnsi) muestra tildes, eñes, ¿ y ¡, pero no símbolos como letras griegas o flechas.

---

### Task 1: Documento neutro y nombre de archivo (puro, TDD)

**Files:**
- Create: `src/app/estudio/exportar.ts`
- Test: `src/app/estudio/exportar.test.ts`

**Interfaces:**
- Produces:
  - `export type Generacion` (la misma forma que hoy declara `page.tsx`, movida aquí).
  - `export type Bloque = { tipo: "seccion"; texto: string } | { tipo: "parrafo"; texto: string } | { tipo: "lista"; items: string[] } | { tipo: "tabla"; encabezados: [string, string]; filas: [string, string][] }`
  - `export type Documento = { titulo: string; subtitulo: string; bloques: Bloque[] }`
  - `export type FuenteRef = { id: string; nombreArchivo: string }`
  - `export function armarDocumento(g: Generacion, espacio: string, fuentes: FuenteRef[]): Documento`
  - `export function nombreArchivo(g: Generacion, espacio: string, ext: "pdf" | "docx"): string`
  - `export function detalleCorto(g: Generacion): string`
  - `export const ETIQUETA: Record<Generacion["tipo"], string>` = `{ resumen: "Resumen", quiz: "Cuestionario", flashcards: "Tarjetas" }`

- [ ] **Step 1: Escribir las pruebas que fallan.** `createdAt` fijo `"2026-11-23T15:00:00.000Z"` (mediodía en Colombia, el mismo día en cualquier zona).
  - `nombreArchivo` → `"cuestionario-analisis-numerico-2026-2026-11-23.pdf"` para quiz + `"Análisis Numérico / 2026"`; `"resumen-espacio-2026-11-23.docx"` para un nombre de solo símbolos `"¿?"`.
  - `armarDocumento` de un resumen: `titulo === "Resumen — Compiladores"`, `subtitulo` contiene `"2026"`, primer bloque `{tipo:"parrafo", texto}` con el texto; último bloque `{tipo:"lista"}` con `"analisis.pdf (p. 3)"` y `"notas.docx"` (sin página).
  - Quiz de 2 preguntas: bloque `seccion` `"Preguntas"`, una `lista` por pregunta cuyo primer ítem es `"1. ¿…?"` y siguientes `"a) …"`…`"d) …"`; sección `"Respuestas"` con `"1. b) <opción> — <explicación> (Fuente: analisis.pdf)"`; con un `fuenteId` desconocido dice `"(Fuente: Fuente eliminada)"`.
  - Tarjetas: un bloque `tabla` con `encabezados ["Frente","Reverso"]` y una fila por tarjeta; el reverso termina en `" (Fuente: …)"`.
  - Contenido vacío (`contenido: {}`) para quiz y para tarjetas → `bloques` incluye `{tipo:"parrafo", texto:"Este material no tiene contenido."}`.
  - `detalleCorto`: `"2 preguntas"`, `"1 tarjeta"`, `"3 tarjetas"`, `"Cita 2 fuentes"`, `"Cita 1 fuente"`, `"Sin fuentes citadas"`.
- [ ] **Step 2: Ejecutar `npx vitest run src/app/estudio/exportar.test.ts`.** Esperado: FALLA (el módulo no existe).
- [ ] **Step 3: Implementar `exportar.ts`.** El slug quita las tildes con `normalize("NFD")`, pasa a minúsculas, cambia lo que no sea `[a-z0-9]` por `-`, recorta guiones y usa `"espacio"` si queda vacío. Fecha del nombre: `toLocaleDateString("en-CA")`. Subtítulo: `"<espacio> · " + toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })`. Letras de opción: `"abcd"[i]`.
- [ ] **Step 4: Ejecutar la misma prueba.** Esperado: PASA.
- [ ] **Step 5: Commit** `Estudio: documento exportable a partir de una generación`.

### Task 2: Renderizadores PDF y Word

**Files:**
- Create: `src/app/estudio/pdf.ts`, `src/app/estudio/word.ts`
- Test: `src/app/estudio/render.test.ts`
- Modify: `package.json` / `package-lock.json` (`npm install jspdf@4.2.1 docx@9.16.0`), `docs/decisiones.md` (nueva decisión D-0xx: jsPDF + docx en el navegador, cargados bajo demanda, por qué se descartaron la impresión y el `.doc` en HTML)

**Interfaces:**
- Consumes: `Documento`, `Bloque` (Task 1).
- Produces: `export async function crearPdf(doc: Documento): Promise<Blob>` y `export async function crearWord(doc: Documento): Promise<Blob>`; `export function descargarBlob(blob: Blob, nombre: string): void` en `word.ts` (enlace `<a download>` con `URL.createObjectURL` y `revokeObjectURL` después del clic).

- [ ] **Step 1: Escribir las pruebas que fallan** (entorno node de vitest):
  - Los primeros 4 bytes de `crearPdf(doc)` son `%PDF`; los primeros 2 de `crearWord(doc)` son `PK`.
  - Un resumen de 300 párrafos genera un PDF con más de una página (contar `/Type /Page` sin `s` en el texto del PDF > 1).
  - Un documento con tabla produce un Word que no está vacío (`size > 0`).
- [ ] **Step 2: Ejecutar `npx vitest run src/app/estudio/render.test.ts`.** Esperado: FALLA.
- [ ] **Step 3: Instalar las dependencias e implementar.** PDF: A4, márgenes de 20 mm, Helvetica; título 16 pt negrita, subtítulo 10 pt gris, `seccion` 13 pt negrita, cuerpo 11 pt con `splitTextToSize` y salto de página cuando `y` pasa el margen inferior; devuelve `doc.output("blob")`. Word: `Document` con `HeadingLevel.TITLE` para el título, `HEADING_2` para cada `seccion`, `Paragraph` para párrafos y elementos de lista, y `Table` de dos columnas al 100 % de ancho; devuelve `Packer.toBlob`.
- [ ] **Step 4: Ejecutar la prueba y `npm run test`.** Esperado: todo PASA.
- [ ] **Step 5: Commit** `Estudio: PDF y Word con jsPDF y docx`.

### Task 3: Panel de Estudio como lista de archivos

**Files:**
- Modify: `src/app/page.tsx` (tipo `Generacion` importado de `./estudio/exportar`; bloque `results-list`; nuevo manejador), `src/app/globals.css` (estilos de la tarjeta de archivo)

**Interfaces:**
- Consumes: `Generacion`, `armarDocumento`, `nombreArchivo`, `detalleCorto`, `ETIQUETA` (Task 1); `crearPdf`, `crearWord`, `descargarBlob` mediante `await import("./estudio/pdf")` y `await import("./estudio/word")` (Task 2).
- Produces: `async function exportar(g: Generacion, ext: "pdf" | "docx")` en `Home`.

- [ ] **Step 1: Implementar `exportar`.** Arma el documento con `activeSpace.nombre` y `fuentes`, crea el Blob, lo descarga, usa `setBusy(\`export-${g.id}\`)` mientras trabaja y, si algo falla, `setNotice("No fue posible crear el archivo")`.
- [ ] **Step 2: Reemplazar cada `result-card` por una tarjeta de archivo:** ícono de documento, `"<ETIQUETA> — <espacio>"`, fecha y hora local (`toLocaleString("es-CO", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })`), `detalleCorto(g)` y los botones `PDF` y `Word`, desactivados mientras `busy` no esté vacío. Se mantiene el estado vacío actual.
- [ ] **Step 3: Estilos** `.file-card`, `.file-name`, `.file-meta`, `.file-actions` con la misma paleta que `.result-card`, y quitar las reglas `result-*` que ya no se usen.
- [ ] **Step 4: Verificar** `npm run test`, `npx eslint` (0 problemas), `npx next build` (compila); `npm run dev` y `GET /` → 200.
- [ ] **Step 5: Commit** `Estudio: los materiales se muestran como archivos PDF y Word`.

### Verificación manual (César)
En local y luego en un preview de Vercel: generar un resumen, un cuestionario y tarjetas; descargar cada uno en PDF y en Word; abrirlos y revisar tildes, la sección de respuestas y la tabla de tarjetas.

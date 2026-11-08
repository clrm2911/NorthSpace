<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Contexto para agentes de código (Claude Code, Codex u otros). Léelo completo antes de actuar. El detalle está en `docs/`; aquí solo lo imprescindible. Los docs se planearon fuera del repo y son **referencia**: si algo de aquí contradice el código o `openapi.yaml`, **avisa en lugar de improvisar**.

**Estamos en sprint de urgencia (entrega final ≈ 20-nov-2026).** Se prefiere lo simple que funcione a lo elegante. Cada decisión de diseño ya está tomada en `docs/superpowers/specs/2026-11-03-espacios-mvp-design.md`: no la reabras sin motivo; si algo falla, usa la lista de recortes de `docs/04-plan-y-estado.md`.

## Proyecto

Plataforma web de estudio inteligente estilo NotebookLM para estudiantes universitarios (proyecto de grado, Universidad del Norte). El usuario crea **Espacios** (uno por materia o tema), sube **Fuentes** (PDF, DOCX, PPTX, TXT) y la plataforma genera resumen, quiz y flashcards y responde en un chat, **siempre a partir de esas fuentes (RAG) y citándolas**.

- **Desde 2026-11-07 César lleva todo el repo, frontend incluido (D-048).** El repo nació del prototipo de Anghely (frontend previo + rutas `/api/*`), ampliado con `/api/v1`; ese código previo puede cambiarse o retirarse.
- Alcance, glosario y fuera de alcance: `docs/00-vision-y-alcance.md`.

## Stack

Next.js 16 (App Router) + TypeScript · Route Handlers en `src/app/api/v1/**` · PostgreSQL en Neon con pgvector · Prisma para CRUD + SQL crudo para búsqueda vectorial y de texto completo · Groq (LLM) vía SDK `openai` con `baseURL` configurable · Gemini `gemini-embedding-001` (embeddings, 768 dim) · bcryptjs + JWT (`jose`) · zod · vitest · despliegue en Vercel.

**No hay** NestJS, modelos locales, Redis, colas ni almacenamiento de archivos. No los introduzcas.

**La planeación está cerrada (D-034).** No reabras decisiones salvo que algo no funcione; en ese caso, avisa y usa la lista de recortes.

## Comandos

Ejecútalos desde WSL (Node 24 vía nvm), no desde Windows.

```bash
cp .env.example .env.local           # o `neon env pull`; añadir JWT_SECRET (≥ 32 caracteres)
psql "$DATABASE_URL_UNPOOLED" -f db/init/001_schema.sql   # una vez por base (ya aplicado en Neon)
npx prisma db pull && npx prisma generate        # usa DATABASE_URL_UNPOOLED; generate también corre en postinstall
npm run dev                          # http://localhost:3000
npm run test                         # vitest: funciones puras
npx eslint src/server src/app/api/v1 # lint del backend (el lint global falla por código legacy)
scripts/smoke.sh [URL base]          # curl contra el API v1 (necesita las claves reales); por defecto http://localhost:3000/api/v1
node scripts/backfill-embeddings.mjs # rellena embeddings NULL (cuota de Gemini agotada al subir; D-041); se corre una vez y espera solo
```
`npx tsc --noEmit` y `next build` fallan por un import roto en el legacy `src/app/api/chat/route.ts` (`@/lib/study-generator`), pendiente de la limpieza del código previo (D-048).

## Reglas que no se negocian

1. **El contrato manda.** `openapi.yaml` (raíz) es la fuente de verdad de rutas y formas de datos. Si hay que cambiarlo: primero el contrato y registro en `docs/decisiones.md`; el frontend lo consume. Solo cambios aditivos.
2. **Errores siempre** `{ "error": { "codigo": "...", "mensaje": "..." } }` con los códigos HTTP del contrato. Nunca un stack trace ni HTML al cliente.
3. **Aislamiento por usuario.** Un recurso ajeno devuelve 404, no 403. Toda consulta filtra por el usuario del token (directo o vía el Espacio).
4. **RAG estricto.** Generación y chat usan solo fragmentos de las fuentes `listo` del Espacio, nunca el conocimiento general del LLM como fuente. Toda búsqueda filtra por `espacio_id`. Toda cita devuelta debe corresponder a un fragmento que realmente se entregó al modelo.
5. **Proveedores detrás de un módulo cada uno:** LLM en `src/server/llm/`, embeddings en `src/server/embeddings/`. Nada de importar sus SDK fuera de ahí (excepción: el legacy `src/lib/openai.ts`). Modelos, URL y claves salen de variables de entorno; no los fijes en código.
6. **Acceso a datos en `src/server/db/` y módulos de dominio.** El SQL crudo (vector y FTS) vive solo en `src/server/rag/` y en la inserción de fragmentos.
7. **Sin secretos en el repo.** `.env*` en `.gitignore`; solo `.env.example`.
8. **Esquema:** `db/init/001_schema.sql` es la fuente de verdad. Cambios en archivos nuevos numerados (`002_*.sql`). `prisma db pull` mostrará `embedding` y `contenido_tsv` como `Unsupported`: `contenido_tsv` es generada (nunca se escribe) y `embedding` se escribe solo con SQL crudo. La dimensión 768 es fija: no cambies modelo ni dimensión de embeddings.
9. **Respeta el alcance.** No construyas gamificación, analítica, podcasts, streaming, OCR, refresh token ni conexión real con D2L (ver `docs/00`).
10. **Registra.** Decisión técnica nueva → `docs/decisiones.md` con fecha. Estado del trabajo → `docs/04-plan-y-estado.md`. Evidencia para el informe → `docs/05-contexto-academico.md`.
11. **TDD mínimo:** funciones puras (chunking, selección de contexto, validación/mapeo de salida del LLM, armado de la consulta FTS) con vitest, escribiendo la prueba primero. Las rutas HTTP se verifican a mano con `curl` o un script; no gastes tiempo en mocks complejos.
12. **No inventes datos.** Límites gratuitos de Groq y Gemini, nombre del modelo de Groq y planes de Vercel/Neon están **sin verificar**; léelos de variables de entorno o márcalos así en los docs.

## Alcance de este agente

El agente trabaja en **todo el repo** (D-048): backend y frontend. Como siempre, nada se empieza sin aprobación de César.

## Mapa del repo

| Qué | Carpetas |
|---|---|
| Backend (hecho, Cortes A y B) | `src/server/**`, `src/app/api/v1/**`, `prisma/**`, `db/**`, `scripts/**` |
| Frontend | `src/app/**` (excepto `api/**`), `src/components/**`, estilos, `public/**` |
| Código previo (prototipo de Anghely; se puede cambiar o retirar) | `src/app/api/*` fuera de `v1`, `src/lib/**`, `src/content/**` y las pantallas que los usan |
| Documentación | `docs/**`, `openapi.yaml`, `AGENTS.md`, `README.md` |

El frontend nuevo debe usar solo `/api/v1`. Las rutas previas `/api/*` se retiran en cuanto nada dependa de ellas. Los extractores (`pdf-parse`, `mammoth`, `jszip`) ya están en `package.json`: reutilízalos, no dupliques dependencias.

## Mapa de documentación

| Archivo | Para qué |
|---|---|
| `openapi.yaml` | Contrato del API v1 (fuente de verdad) |
| `db/init/001_schema.sql` | Esquema SQL (fuente de verdad) |
| `.env.example` | Variables de entorno |
| `docs/PROMPT-INICIAL.md` | Prompt original para arrancar la sesión de Claude Code |
| `docs/superpowers/specs/2026-11-03-espacios-mvp-design.md` | **Spec de diseño completa** |
| `docs/00-vision-y-alcance.md` | Qué es, MVP, fuera de alcance, glosario |
| `docs/01-arquitectura.md` | Arquitectura, flujos de ingesta/RAG, riesgos |
| `docs/02-modelo-de-datos.md` | Tablas y reglas |
| `docs/03-contrato-api.md` | Convenciones y comportamientos del API (detalle en `openapi.yaml`) |
| `docs/04-plan-y-estado.md` | Cortes, fechas, recortes, estado actual, pendientes |
| `docs/05-contexto-academico.md` | Informes, hitos del profesor, evidencia |
| `docs/06-setup-inicial.md` | Pasos de arranque (BD, Vercel, claves) |
| `docs/decisiones.md` | Registro de decisiones |

## Convención de estados

**[Decidido]** lo eligió César · **[Por defecto]** detalle de implementación fijado por Claude, no se reabre salvo veto de César · **[Pendiente]** sin resolver · **[Sin verificar]** dato no comprobado.

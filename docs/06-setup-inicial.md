# 06 · Setup inicial

Pasos para dejar el entorno listo antes del primer corte. Marca cada paso cuando lo hagas en `04-plan-y-estado.md`.

## 1. Base de datos en Neon [Sin verificar límites del plan]
1. Crear proyecto/base Postgres (versión 14+; el esquema se probó en 16).
2. Copiar dos cadenas: **con pooler** (para la app, `DATABASE_URL`) y **directa** (para ejecutar el esquema).
3. Aplicar el esquema una vez:
   ```bash
   psql "<URL-directa>" -f db/init/001_schema.sql
   ```
   `gen_random_uuid()` requiere Postgres 13+ (nativo). Si el proveedor lo exigiera, `CREATE EXTENSION IF NOT EXISTS pgcrypto;` [Sin verificar].
4. Verificar:
   ```sql
   SELECT to_tsvector('spanish','El análisis léxico');                    -- debe devolver lexemas
   SELECT extname, extversion FROM pg_extension WHERE extname = 'vector'; -- pgvector instalado
   ```

## 2. Prisma
```bash
npm i prisma @prisma/client
npx prisma init            # si no existe
npx prisma db pull         # introspección desde el SQL
npx prisma generate
```
`contenido_tsv` y `embedding` aparecerán como `Unsupported(...)`: no las uses con el cliente de Prisma; van por SQL crudo. [Sin verificar]

## 3. Dependencias previstas
`openai`, `@google/genai` (embeddings; o `fetch` a la API REST de Gemini) [Sin verificar la API exacta del SDK], `bcryptjs`, `jose`, `zod`, `pdf-parse`, `mammoth`, `jszip`; dev: `vitest`. (El frontend previo ya usa varias de las de extracción: no duplicar.)

## 4. Variables de entorno
Copiar `.env.example` a `.env.local`. Clave de Groq desde su panel [Sin verificar el modelo]; clave de Gemini desde Google AI Studio. En Vercel: cargar las mismas variables en el proyecto. `.env.local` nunca al repo.

## 5. Vercel
- El proyecto del frontend ya existe en Vercel. Añadir las variables de entorno.
- Rutas de subida e IA: `export const maxDuration = 60` (Hobby admite más con Fluid compute; confirmar en el proyecto).
- Recordar: cuerpo de petición máx. 4.5 MB (D-023).

## 6. Verificación mínima
`npm run dev` → `scripts/smoke.sh` contra `http://localhost:3000/api/v1`.

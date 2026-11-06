# 02 · Modelo de datos

Fuente de verdad: `db/init/001_schema.sql` (probado en Postgres 16). Convención: **BD en snake_case, API en camelCase**; mapear en una función por recurso.

| Tabla | Campos clave | Notas |
|---|---|---|
| `users` | id uuid, email, password_hash, name, created_at | Índice único `lower(email)` |
| `espacios` | id, user_id→users, nombre (1-120), materia (≤120, nulo), created_at, updated_at | Trigger `set_updated_at`; la app "toca" `updated_at` al cambiar fuentes |
| `fuentes` | id, espacio_id→espacios, nombre_archivo, tipo (pdf/docx/pptx/txt), estado (procesando/listo/error), error, created_at | Sin ruta de archivo: no se guardan originales (D-020) |
| `fragmentos` | id, fuente_id, espacio_id (denormalizado), orden, contenido, metadata jsonb, **embedding** `vector(768)` (nulo si falló), **contenido_tsv** (generada) | GIN sobre `contenido_tsv`; índice `(fuente_id, orden)`; sin HNSW |
| `generaciones` | id, espacio_id, tipo, contenido jsonb, fuentes_citadas jsonb, created_at | Índice `(espacio_id, tipo, created_at DESC)` |
| `chat_mensajes` | id, espacio_id, rol (user/assistant), contenido, fuentes_citadas jsonb (solo assistant), created_at | Índice `(espacio_id, created_at)` |

Reglas:
- Todo `ON DELETE CASCADE` desde `users` y `espacios`. Borrar un Espacio elimina todo lo suyo.
- El esquema empieza con `CREATE EXTENSION IF NOT EXISTS vector`.
- `contenido_tsv` es **generada**: la app nunca la escribe. `embedding` se escribe solo con SQL crudo como literal `'[n1,…,n768]'::vector`.
- `prisma db pull` traerá ambas como `Unsupported(...)`: insertar fragmentos con `$executeRaw` y consultarlos con `$queryRaw`. [Sin verificar] el comportamiento exacto.
- Dimensión 768 fija: cambiar modelo o dimensión obliga a recalcular todos los embeddings.
- `metadata` de fragmento: `{"pagina": n}` o `{"slide": n}` cuando se pueda; si no, `{}`.
- Cuota: sin tabla; se cuenta en `generaciones` y `chat_mensajes` (rol `user`) del día (D-024).

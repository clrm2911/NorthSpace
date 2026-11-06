# 01 · Arquitectura

## Visión general [Decidido, D-018]
```
Navegador (UI Next.js, Anghely)
      │ fetch /api/v1/*  + JWT Bearer
      ▼
Next.js Route Handlers (Vercel)  ── src/app/api/v1/**
      ▼
Dominio (src/server/**): auth · espacios · fuentes/ingesta · rag · llm · cuota
      ├──► PostgreSQL en Neon + pgvector: tablas, vectores (768) y FTS español
      ├──► Groq: LLM (API compatible con OpenAI, vía SDK `openai` + baseURL)
      └──► Gemini: embeddings (gemini-embedding-001)
```
Un solo repo, un despliegue. Monolito modular (D-012).

## Niveles de certeza
| Pieza | Estado |
|---|---|
| Next.js 16 + TypeScript (frontend existente) | [Decidido] (ya existía) |
| Groq como LLM | [Decidido] |
| Prisma | [Decidido] |
| API `/api/v1` dentro de la app Next | [Decidido] D-018 |
| Neon con pgvector (en todos los planes, según su documentación) | [Por defecto] D-030; límites del plan [Sin verificar] |
| Embeddings Gemini 768 dim + pgvector, coseno | [Decidido] D-032; límites gratuitos [Sin verificar] |
| FTS Postgres `spanish` como respaldo | [Decidido] D-033 |
| Tamaño máx. 4 MB | [Decidido] D-023 |
| Sin almacenamiento de originales | [Por defecto] D-020 |
| Ingesta síncrona | [Por defecto] D-021 |
| `baseURL` de Groq `https://api.groq.com/openai/v1`, modelo | [Sin verificar] |
| Vercel: cuerpo máx. 4.5 MB; `maxDuration` Hobby hasta 300 s con Fluid compute | Visto en documentación de Vercel; confirmar en el proyecto |

## Flujo de ingesta
Subida (multipart) → validar tamaño/tipo → fila `fuentes(procesando)` → extraer texto → fragmentar (≈1000 car., solape ≈150) → embeddings en lotes con Gemini (si falla: `NULL`) → insertar `fragmentos` (la BD genera `contenido_tsv`) → `listo` o `error`. Todo dentro de la request (≈60 s máx.). Detalle: spec §4.3.

## Flujo de RAG
- **Chat:** pregunta → embedding de la pregunta → top 6 por distancia coseno filtrando por `espacio_id` y fuentes `listo` (respaldo: FTS OR en español) → prompt con fragmentos `[C1]…` + últimos ~6 mensajes → respuesta con citas válidas. Sin evidencia: "No encontré eso en tus fuentes". Último respaldo: primeros fragmentos por `orden`.
- **Generaciones:** no hay pregunta; el contexto son todos los fragmentos de fuentes `listo` hasta `CONTEXT_MAX_CHARS`, con muestreo uniforme entre fuentes si excede (cierra P-01). Prompt con `[S1]…`; el servidor traduce etiquetas a `fuenteId`.

## Probado en la sandbox (Postgres 16)
- Columna `tsvector` generada con `'spanish'` + índice GIN: OK.
- Consulta OR con signos y acentos: encuentra el fragmento correcto; "analisis lexico" sin acentos también; "optimiza" → "optimización".
- Pregunta de solo palabras vacías → `tsquery` vacía (0 nodos): hay que usar el respaldo.
- Cascada espacio→fuentes→fragmentos y unicidad de correo sin distinguir mayúsculas: OK.
- pgvector 0.6.0: columna `vector(768)` nula, búsqueda coseno filtrada por espacio que ignora fragmentos sin embedding, cast desde texto `'[…]'` OK, dimensión equivocada rechazada (con vectores sintéticos, no de Gemini).
**No probado:** Neon real, llamadas reales a Gemini, `prisma db pull` con la columna generada, calidad con documentos reales de la universidad.

## Seguridad
JWT HS256 24 h, bcryptjs, 404 en recursos ajenos, validación zod, consultas parametrizadas (`$queryRaw` con parámetros), prompts que tratan el contenido de los fragmentos como datos, cuota diaria en BD, secretos solo en variables de entorno. Privacidad [Pendiente]: los fragmentos viajan a un LLM externo (Groq); considerar la Ley 1581 de 2012 y el permiso sobre material docente.

## Riesgos
Ver tabla de la spec §7.

## Futuro (no en el sprint)
Índice HNSW y búsqueda híbrida (vector + FTS combinados); cola de ingesta; almacenamiento de originales; conector D2L (`SourceConnector`) con LTI/Valence cuando CEDU dé acceso; streaming del chat.

# Registro de decisiones

Agrega entradas **al final**, con fecha y siguiente ID. Estados: **Decidido** (lo eligió César), **Por defecto** (detalle de implementación elegido por Claude y aceptado como fijo; no se reabre salvo que César lo vete), **Reemplazada** (indica por cuál). No borres entradas; marca las obsoletas.

Formato: `D-NNN · título · estado · fecha` → decisión, motivo, alternativas, costo aceptado.

---

### D-001 · Nombre "Espacios" · Decidido · 2026-11-02
Se usa "Espacio" en vez de "cuaderno" (identidad propia, cercanía con Brightspace).

### D-002 · Alcance del MVP · Decidido · 2026-11-02
Auth, Espacios, fuentes con ingesta, generación con RAG citando fuentes, chat anclado, persistencia. Fuera: conector D2L real, gamificación, analítica, podcasts. Ver `00-vision-y-alcance.md`.

### D-003 · LLM: Groq · Decidido · 2026-11-02
Gratuito para el MVP. Costo: límites del nivel gratuito sin medir; modelo sin fijar. Refinada por D-022 (cómo se conecta).

### D-004 · Embeddings locales de 384 dimensiones · **Reemplazada por D-032** · 2026-11-03
Un modelo local no cabe en funciones serverless de Vercel. Se mantienen los embeddings, pero vía API (Gemini).

### D-005 · Persistir las generaciones · Decidido · 2026-11-02

### D-006 · Borrado en cascada · Decidido · 2026-11-02
Borrar un Espacio elimina fuentes, fragmentos, generaciones y chat. (Ya no hay archivos originales: ver D-020.)

### D-007 · Un solo token de acceso, sin refresh · Decidido · 2026-11-02
JWT de 24 h. Implementación en D-029.

### D-008 · Sin streaming · Decidido · 2026-11-02

### D-009 · Límite de 20 MB por archivo · **Reemplazada por D-023** · 2026-11-02
César eligió 20 MB (se había sugerido 50). Vercel limita el cuerpo de la petición a 4.5 MB: ver D-023.

### D-010 · Reparto backend/frontend · Decidido · 2026-11-02
César: backend. Anghely: frontend. (Ahora en el mismo repo: D-028.)

### D-011 · Contrato OpenAPI v1 · Decidido · 2026-11-02
Compartido con el frontend. Cambios solo aditivos y registrados aquí. 2026-11-03: añadidas respuestas 429 `CUOTA_DIARIA` y 502 `ERROR_LLM`, y una nota sobre el tamaño de subida y la ingesta (todo aditivo; el frontend debe manejar 429 y 502).

### D-012 · Monolito modular, sin microservicios · Decidido de facto · 2026-11-03
Sigue en pie (ahora dentro de Next.js). Contradice el Informe 2 (microservicios): reconciliar en el documento.

### D-013 · ORM: Prisma + SQL crudo donde haga falta · Decidido · 2026-11-03
César: "Solo Prisma" (único ORM que conoce). SQL crudo (`$queryRaw`) para la búsqueda de texto completo. Costo aceptado: Prisma no modela `tsvector`.

### D-014 · Ingesta en el mismo proceso, sin Redis ni colas · **Reemplazada por D-021** (se mantiene la idea, cambia el mecanismo) · 2026-11-03

### D-015 · Archivos en disco local · **Reemplazada por D-020** · 2026-11-03

### D-016 · SQL como fuente de verdad; `espacio_id` denormalizado; sin índice HNSW · Decidido · 2026-11-03
Se mantiene. Filtrando por espacio, la búsqueda vectorial exacta basta a escala de MVP.

### D-017 · D2L: interfaz + mock; carga manual funcional · **Aplazada** · 2026-11-03
Fuera del sprint. Solo se documenta como trabajo futuro. D2L real depende del aval de CEDU.

---

## Cierre de planeación 2026-11-03 (sprint de urgencia)

### D-018 · Ampliar la app Next.js de Anghely con `/api/v1` en el mismo repo · **Decidido** · 2026-11-03
Un solo repo y un solo despliegue en Vercel; sin CORS ni segundo servicio. Reemplaza el plan de NestJS separado. Alternativa: backend aparte (más limpio para el informe, más tiempo). Costo: acoplamiento de repos y de despliegue; César aprende Route Handlers de Next.js. César confirmó que tiene permiso de escritura en el repo.

### D-019 · Búsqueda de texto completo de Postgres (`spanish`) · **Reemplazada por D-032/D-033** (queda como respaldo) · 2026-11-03
Motivo: elimina el modelo local, pgvector y el re-embebido; suficiente para un MVP. Probado en Postgres 16: consulta OR sobre texto con acentos y variantes morfológicas ("optimiza" → "optimización"); una pregunta solo de palabras vacías produce consulta vacía (hay que usar el respaldo de D-025). César prefirió embeddings por calidad; el FTS se conserva como respaldo (D-033).

### D-020 · No se guardan los archivos originales; solo texto fragmentado · Por defecto · 2026-11-03
Sin bucket ni disco. Costo: no se puede re-procesar ni descargar el original; una mejora de extracción exige re-subir. Beneficio de privacidad: menos datos retenidos.

### D-021 · Ingesta síncrona dentro de la request de subida · Por defecto · 2026-11-03
`maxDuration` ≈ 60 s. Hobby permite hasta 300 s con Fluid compute (visto en documentación de Vercel; confirmar en el proyecto). La respuesta es 202 con el estado final (normalmente `listo`); el contrato admite también `procesando`. Fuentes en `procesando` más de ~3 min se tratan como `error` al listar. Alternativa: cola (Redis/BullMQ), descartada por tiempo.

### D-022 · LLM mediante el SDK `openai` con `baseURL` configurable apuntando a Groq · Por defecto · 2026-11-03
Una sola dependencia, cambiar de proveedor = cambiar variables. `LLM_BASE_URL` esperado `https://api.groq.com/openai/v1` (visto en código de terceros; confirmar en la documentación de Groq **[Sin verificar]**). `LLM_MODEL` sin fijar **[Sin verificar]**.

### D-023 · Límite de subida de 4 MB (`MAX_UPLOAD_MB=4`) · **Decidido** · 2026-11-03
Vercel rechaza cuerpos de petición mayores a 4.5 MB (error 413 de plataforma, no JSON). Con el despliegue en Vercel, 20 MB no es posible subiendo el archivo a la función. Valor por defecto propuesto: **4 MB** en Vercel, 20 MB si se aloja en otro sitio (Docker en Render/Railway/Fly, **[Sin verificar]** planes). Alternativas: (a) 4 MB y documentarlo como limitación del MVP; (b) alojar la app en un host de contenedores; (c) subida directa a almacenamiento (Vercel Blob) y procesamiento posterior, más trabajo. César eligió (a): 4 MB, declarado como limitación del MVP. Reemplaza el valor de D-009. El contrato dice "máximo 20 MB" pero aclara que el límite efectivo lo fija el servidor.

### D-024 · Cuota diaria por usuario contada en BD, respuesta 429 `CUOTA_DIARIA` · Por defecto · 2026-11-03
Sustituye el rate limit en memoria (inútil en serverless). Se cuenta con `generaciones` y mensajes `user` del día, sin tabla nueva. Límites por variables (`GEN_DAILY_LIMIT`, `CHAT_DAILY_LIMIT`). Primer recorte si falta tiempo.

### D-025 · Selección de contexto (cierra P-01) · Por defecto · 2026-11-03
- **Generaciones (sin pregunta):** todos los fragmentos de fuentes `listo` en orden hasta `CONTEXT_MAX_CHARS` (por defecto 24000, ajustar a los límites de Groq); si excede, muestreo uniforme entre fuentes.
- **Chat:** búsqueda vectorial (D-032), top 6; si falla, FTS (D-033); si tampoco hay coincidencias, primeros fragmentos por `orden`; si tampoco hay evidencia, responder "no encontré eso en tus fuentes" sin citas.
- Prompts rotulados S1, S2… (generación) y C1… (chat), mapeados a `fuenteId` en el servidor; el modelo nunca inventa IDs. Salida JSON validada con zod, un reintento, y se descartan ítems con etiqueta inválida.

### D-026 · Estrategia de entrega: corte vertical delgado primero · Por defecto · 2026-11-03
Login → crear Espacio → subir TXT/PDF → generar resumen, de punta a punta y desplegado, antes de ampliar. Lista de recortes ordenada en `04-plan-y-estado.md`.

### D-027 · Fuera del sprint · Decidido · 2026-11-03
Conector D2L real, gamificación, analítica, podcasts, streaming, OCR, refresh token.

### D-028 · Propiedad de rutas en el repo compartido · Por defecto · 2026-11-03
Ver `AGENTS.md`. Las rutas exactas de `src/` están **sin verificar**: el agente explora primero.

### D-029 · Auth: bcryptjs + JWT con `jose`, 24 h · Por defecto · 2026-11-03
`bcryptjs` (JS puro, sin compilación nativa en serverless). Secreto en `JWT_SECRET`.

### D-030 · Hosting: Vercel + Neon · Decidido · 2026-11-03
Neon incluye pgvector en todos sus planes (documentación oficial). **[Sin verificar]** límites del plan gratuito. Neon cierra conexiones inactivas y usa pooling: usar la URL con pooler para la app y la directa para ejecutar el SQL de esquema.

### D-031 · TDD mínimo con vitest en funciones puras · Por defecto · 2026-11-03

## Cierre definitivo 2026-11-03 (respuestas de César)

### D-032 · Embeddings con Gemini `gemini-embedding-001`, 768 dimensiones, en pgvector (Neon) · Decidido · 2026-11-03
César eligió embeddings sobre FTS y Gemini como proveedor. Datos vistos en fuentes oficiales: Neon trae pgvector en todos sus planes (`CREATE EXTENSION vector`); `gemini-embedding-001` tiene nivel gratuito, más de 100 idiomas, 2048 tokens de entrada, salida por defecto de 3072 dimensiones reducible a 768. Groq no ofrece embeddings (documentación de terceros). Distancia coseno (`<=>`), que no exige normalizar los vectores reducidos. **[Sin verificar]** límites del nivel gratuito de Gemini y la forma exacta del SDK/REST. Variables: `EMBEDDINGS_API_KEY`, `EMBEDDINGS_MODEL`, `EMBEDDINGS_DIM=768`. Costo aceptado: una clave y un proveedor más, y ~2-3 días.

### D-033 · FTS como respaldo de la búsqueda vectorial · Decidido · 2026-11-03
Si el embedding de la pregunta falla o el fragmento no tiene embedding, se usa la búsqueda de texto completo (ya probada). Si el embedding falla en la ingesta, el fragmento se guarda con `embedding = NULL` y la fuente queda `listo`. Así un fallo de Gemini no tumba la demo.

### D-034 · Planeación cerrada · Decidido · 2026-11-03
No se reabren decisiones salvo bloqueo real (algo que no funcione); en ese caso se usa la lista de recortes y se registra aquí.

## Implementación (Corte A)

### D-035 · Versiones fijadas: Prisma 7.10.1 y vitest 4.1 · Por defecto · 2026-11-05
La etiqueta `latest` de `prisma` en npm apuntaba a `8.0.0-rc.30` (candidata) mientras `@prisma/client` estaba en 7.10.1; se fijan ambos en 7.10.1 (estable). `vitest` 5 choca con `@types/node@20` del frontend; se usa vitest 4.1 para no tocar dependencias ajenas.

### D-036 · Variables de entorno validadas en la primera petición · Por defecto · 2026-11-05
`src/server/env.ts` valida con zod y falla con un mensaje que nombra cada variable faltante. Al arrancar solo se exigen `DATABASE_URL` y `JWT_SECRET` (≥ 32 caracteres); las de LLM y embeddings las exigen sus módulos en el Corte B. `EMBEDDINGS_DIM` solo acepta 768. Se valida en la primera petición, no al arrancar el servidor (más simple); se mueve a `instrumentation.ts` si hace falta.

### D-037 · Conexión a Neon: driver `pg` + `@prisma/adapter-pg`; CLI por URL directa · Por defecto · 2026-11-06
Prisma 7 exige un adaptador de driver. La app usa `pg` (Pool sobre la URL con pooler) con `@prisma/adapter-pg` y `attachDatabasePool` de `@vercel/functions` para cerrar conexiones ociosas en Fluid compute, según la guía de Neon para Vercel. El cliente se crea perezosamente (`db()` en `src/server/db/prisma.ts`) para no conectar durante `next build`. La CLI de Prisma (`db pull`, `db execute`) usa `DATABASE_URL_UNPOOLED` vía `prisma.config.ts`, que carga `.env.local`. El cliente generado vive en `src/generated/` (ignorado; `postinstall` lo regenera). Se quitaron `@neon/config`, `@neon/env` y `neon.ts` que añadió `neon init`: el backend no los usa. `sslmode=verify-full` explícito (el driver `pg` cambiará el significado de `require`). Neon real: Postgres 18.6 y pgvector 0.8.6 (el esquema se había probado en 16 / 0.6.0).

### D-038 · Detalles de auth · Por defecto · 2026-11-07
Login busca el correo con `mode: insensitive` de Prisma y luego filtra por igualdad exacta en minúsculas (Prisma puede usar ILIKE, donde `_` y `%` son comodines). Si el correo no existe se compara igual contra un hash ficticio, para no revelar por tiempo qué correos están registrados. El 409 de correo repetido sale del índice `users_email_lower_uidx` (Prisma lo reporta como P2002). bcryptjs con costo 10. Los mensajes de validación de zod salen en español (`z.config(z.locales.es())` en `http/validate.ts`, pedido por César 2026-11-07).

### D-039 · Detalles de la ingesta (Corte A) · Por defecto · 2026-11-07
- `pdf-parse` en `serverExternalPackages` (`next.config.ts`, archivo compartido): empaquetado por Next, pdfjs pierde su `pdf.worker.mjs` y toda extracción de PDF falla. Así carga desde `node_modules`. No hizo falta el polyfill de `DOMMatrix` del legacy.
- Fragmentos por página en PDF (`metadata = {pagina}`), sin cruzar páginas, para que la cita conserve la página. TXT sin metadata.
- Inserción de fragmentos con un solo `INSERT … SELECT FROM unnest(...)` crudo por fuente (`embedding` es `Unsupported` en Prisma; el Corte B añade esa columna aquí). Los fragmentos se guardan con `embedding = NULL` (D-033).
- DOCX y PPTX: 415 `TIPO_NO_SOPORTADO` ("por ahora solo PDF y TXT") antes de crear la fila, hasta aplicar o descartar el recorte #1.
- Se rechaza por `Content-Length` antes de leer el cuerpo si ya excede `MAX_UPLOAD_MB`; además se valida el tamaño real del archivo.
- La regla de "procesando > 3 min → error" se aplica al listar fuentes (`GET /espacios/{id}/fuentes`, el que sondea el frontend), no en el detalle del espacio.
- Error inesperado en la ingesta → fuente `error` con mensaje genérico; el detalle va al log del servidor.

## Corte B

### D-040 · Proveedores verificados (B0) · Por defecto · 2026-11-07
Con la documentación oficial y una llamada real a cada uno:
- **Groq:** `baseURL` `https://api.groq.com/openai/v1` (ahora valor por defecto). Modelo `openai/gpt-oss-120b` (producción; respaldo `llama-3.3-70b-versatile`). Admite `response_format` `json_schema` con `strict: true` (decodificación restringida; todos los campos `required` y `additionalProperties: false`; sin streaming ni tools). `reasoning_effort` `low|medium|high` (se usa `low`); el razonamiento llega aparte en `message.reasoning`, no en `content`. Llamada de prueba: 200 en ≈0.9 s, 402 tokens.
- **Límites reales de la clave (cabeceras):** 8000 tokens/min y 1000 peticiones/día; la documentación indica además 30 peticiones/min y 200 000 tokens/día [la cifra diaria, sin confirmar en cabecera]. Consecuencias: `CONTEXT_MAX_CHARS` baja de 24000 a **12000** (≈3-4k tokens + respuesta caben en un minuto); el presupuesto diario alcanza para unas pocas decenas de generaciones **en total, no por usuario**: tenerlo en cuenta para la evaluación con usuarios. Un 429 de Groq se traduce a 502 `ERROR_LLM` con mensaje claro.
- **Hallazgo:** en la prueba, el modelo citó "Aho, Lam, Sethi, Ullman (Dragon Book)" como fuente en vez de la etiqueta `S1` y añadió datos que no estaban en el contexto. Mitigación: en el esquema estricto, el campo de la etiqueta es un `enum` con las etiquetas entregadas (el modelo no puede inventar una fuente), además del prompt estricto (spec §5) y la validación del servidor.
- **Gemini:** `gemini-embedding-001` sigue disponible (Google presenta ahora `gemini-embedding-2`; se mantiene 001 por D-032). REST `POST v1beta/models/gemini-embedding-001:batchEmbedContents` con cabecera `x-goog-api-key`; cuerpo `{requests:[{model, content:{parts:[{text}]}, taskType, outputDimensionality:768}]}`; respuesta `embeddings[].values` (768 números). Consulta: `:embedContent` → `embedding.values`. Se usa `fetch`, sin SDK. Los vectores de 768 **no vienen normalizados** (norma ≈0.58; la documentación pide normalizarlos a mano): se normalizan antes de guardar. **[Sin verificar]** máximo de textos por lote y límites gratuitos (la documentación remite al panel de AI Studio).
- `env.ts` recorta espacios alrededor de los valores (`LLM_MODEL= x` en `.env.local`).

### D-041 · Embeddings en la ingesta (B1) y límite real de Gemini · Por defecto · 2026-11-07
- `src/server/embeddings/client.ts` (única puerta a Gemini, `fetch` sin SDK): `embedDocuments` en lotes de 100 (`RETRIEVAL_DOCUMENT`), **nunca lanza**: un lote que falla (HTTP, cantidad o dimensión inesperadas, red, sin clave) queda en `null` y se registra en el log. `embedQuery` (`RETRIEVAL_QUERY`) sí lanza, para que el RAG caiga a FTS. Ambos normalizan a norma 1 y validan 768 dimensiones. `toVectorLiteral` arma `'[n1,…]'` y rechaza longitud ≠ 768 o valores no finitos.
- La inserción por `unnest` añade `embedding` (`text[]` → `::vector`, `NULL` donde falló). La fuente queda `listo` igual (D-033). Verificado con curl y Neon: PDF de 3 páginas → 3 fragmentos con vector de 768 y norma 1.0000; con clave inválida → `listo` y los 3 con `NULL`.
- **Límite verificado (respuesta 429 de la API, no la documentación):** cuenta Free Tier, cuota `EmbedContentRequestsPerMinutePerUserPerProjectPerModel-FreeTier` = **100 por minuto por proyecto**, y **cada texto del lote cuenta como una petición**. Un lote de 100 pasa; otro de 20 enseguida da 429 con `retryDelay` ≈17 s. La suscripción de AI Studio no cambia esto: depende de vincular facturación de Google Cloud (nivel de pago). **[Sin verificar]** el límite diario.
- Consecuencia: un archivo de más de ~100 fragmentos (~100 KB de texto, unas 30-40 páginas) queda con parte o todos sus fragmentos sin embedding (un TXT de 200 KB = 300 fragmentos: 0 con embedding). La cuota es global del proyecto (todos los usuarios y también la consulta del chat). Pendiente de decisión de César (ver P-12).
- **Decidido por César (2026-11-07): rellenar después.** `scripts/backfill-embeddings.mjs` se corre una vez y busca los fragmentos con `embedding IS NULL`, los envía de a 100 y, ante un 429, espera el `retryDelay` que da Gemini (se rinde tras 10 rechazos seguidos, p. ej. por cuota diaria). Mientras tanto esos fragmentos se encuentran por FTS. Probado: TXT de 300 fragmentos → 100 con embedding al subir (4.4 s) y los 200 restantes en 2 min 45 s con el script.

### D-042 · Recuperación (B2) · Por defecto · 2026-11-07
- `src/server/rag/retrieve.ts`: `recuperar(espacioId, pregunta)` → `{modo, fragmentos}` con las tres consultas de la spec §4.5 (`$queryRaw` parametrizado, siempre filtrando `espacio_id` y fuentes `listo`). Orden D-025: vector (top 6) → FTS con consulta OR (top 6) si el embedding de la pregunta o la consulta vectorial fallan o no hay filas → primeros 4 fragmentos por (fuente, orden). Un fallo de BD en FTS se propaga (500). `modo` queda para el log y la evidencia. El orden se probó con funciones falsas (6 pruebas).
- Verificado contra Neon y Gemini con el PDF de 3 páginas: "¿Cómo se maneja un carácter inválido…?" → vector, pág. 3 primero; "¿Qué programas construyen el escáner automáticamente?" (sin palabras en común con el texto) → vector, pág. 2; con el embedding forzado a fallar, "coincidencia más larga" y "mas larga" → FTS, pág. 2 (la consulta OR resuelve el caso de P-02); "¿qué es lo que hay?" → primeros; espacio ajeno → nada. Tiempos: vector ≈410 ms (casi todo es la llamada a Gemini), FTS ≈80 ms.
- Consecuencias a tener en cuenta: sin umbral de similitud, la búsqueda vectorial **siempre** devuelve algo cuando hay embeddings, aunque la pregunta no tenga relación; el prompt del chat (B5) debe obligar a decir "no encontré". Mientras un archivo tenga fragmentos sin embedding (antes de correr el backfill), la búsqueda vectorial solo ve los que sí tienen.

### D-043 · Cliente LLM y salidas validadas (B3) · Por defecto · 2026-11-07
- `src/server/llm/schemas.ts`: por tipo, un esquema JSON estricto para Groq (`additionalProperties: false`, todo `required`; solo `type/properties/required/items/enum`) y un validador zod que revisa **ítem por ítem**, descarta los inválidos (opciones ≠ 4 o vacías, `correcta` fuera de 0-3 o decimal, etiqueta inexistente, textos vacíos) y devuelve `null` si no queda ninguno. La etiqueta `fuente` es un `enum` con las etiquetas entregadas. 23 pruebas.
- `src/server/llm/client.ts`: `pedirJson(prompt, salida)` con el SDK `openai` (`baseURL`, clave y modelo de entorno), `temperature 0.2`, `reasoning_effort: low`, `response_format` `json_schema` estricto. Un fallo del proveedor → 502 `ERROR_LLM` **sin reintentar** (429: "saturado; intenta en un minuto"; otro: "no respondió"); reintentar un 429 solo gasta cuota. Salida que no valida → un reintento, luego 502 "respuesta inválida". Sin reintentos del SDK y 25 s por llamada, para que dos intentos quepan en `maxDuration = 60`. 8 pruebas con la llamada inyectada.
- `src/server/llm/prompts.ts`: spec §5 (solo el CONTEXTO, español, contexto entre marcas y tratado como datos, etiqueta por ítem).
- **Verificado contra Groq** (`openai/gpt-oss-120b`, contexto de prueba con S1 y S2): Groq acepta el esquema estricto con `enum` (el riesgo de D-040 queda cubierto). Resumen, quiz 5/5 válidas (correcta en posiciones 2,1,0,3,2) y flashcards 9 de 10 pedidas (el prompt permite menos si el contexto no alcanza), cada una en 0.9-1.6 s.
- **Hallazgo (evidencia P-02):** con un contexto corto, el resumen añadía datos ciertos pero ausentes del contexto ("análisis sintáctico y semántico", "verificación de tipos"). Una regla explícita ("no añadas explicaciones, ejemplos, usos ni consecuencias que no estén en el CONTEXTO") lo redujo; lo eliminó quitar la extensión fija (200-400 palabras), que obligaba a rellenar: ahora "como máximo ~400 palabras y nunca más largo que el contexto".

### D-044 · Generaciones (B4) · Por defecto · 2026-11-07
- `rag/context.ts` (puro, 6 pruebas): agrupa por fuente (orden de subida) y ordena por `orden`. Si todo cabe en `CONTEXT_MAX_CHARS` (cuenta el contenido, no las cabeceras `[Sn] nombre`), va todo; si no, el presupuesto se reparte de la fuente más chica a la más grande (lo que una no usa pasa a las demás) y dentro de cada fuente se toman fragmentos espaciados uniformemente de principio a fin. Toda fuente aporta al menos un fragmento (recortado si el presupuesto no alcanza).
- `rag/citas.ts` (puro, 7 pruebas): etiqueta → `fuenteId`; descarta ítems con etiqueta no entregada; recorta a `cantidad` (el modelo puede devolver de más); `fuentesCitadas` únicas en orden de aparición, sin `pagina` (una generación cita fuentes, no páginas). Resumen: entiende `[S1]`, `[S1, S2]` y `[S1][S2]`, y **quita del texto** las etiquetas no entregadas, para que toda cita mostrada exista (regla 4). Un resumen sin citas se acepta con `fuentesCitadas: []`.
- `generaciones/service.ts` y rutas `GET|POST /espacios/{id}/generaciones` (`maxDuration = 60`, `?tipo=` validado → 400) y `DELETE /generaciones/{id}` (204; ajena → 404). `cantidad` por defecto: quiz 5, flashcards 10. Se hicieron los tres tipos juntos: el código es el mismo y los esquemas ya estaban (B3). `exigirEspacio` pasó de `fuentes/service.ts` a `espacios/service.ts` para compartirlo.
- shortcut: el servicio carga todos los fragmentos del espacio para armar el contexto; a escala de MVP son pocos MB.
- Verificado con curl (22 comprobaciones): 409 `SIN_FUENTES_LISTAS`; resumen, quiz (cantidad 3) y flashcards con `fuenteId` reales del espacio y sin la etiqueta interna; lista con recientes primero y filtro; 400 por tipo o cantidad inválidos; 404 entre usuarios; borrado 204 y luego 404. Tiempos: 1.6-1.8 s con dos fuentes chicas; con contexto muestreado (PDF + TXT de 200 KB) resumen 3.1 s y quiz enseguida 2.4 s, sin 429 de Groq: 12000 caracteres caben en los 8000 tokens/min aun con dos generaciones seguidas.

### D-045 · Chat (B5) · Por defecto · 2026-11-07
- `rag/citas.ts` → `citarChat` (pura, 6 pruebas): `[Cn]` = el fragmento n entregado; las etiquetas no entregadas salen del texto; `fuentesCitadas` únicas con `{fuenteId, nombreArchivo, pagina (o null), fragmento}`. Si la respuesta empieza por "no encontré" (con o sin tilde, comillas o negritas) se devuelve exactamente "No encontré eso en tus fuentes." y sin citas. El filtro de etiquetas es el mismo del resumen.
- **Hallazgo:** `gpt-oss` cita por costumbre con corchetes lenticulares **`【C1】`** en vez de `[C1]`; en la primera prueba las citas se perdían. El analizador acepta ambos y los normaliza a `[C1]` (también `【S1】` en el resumen).
- `llm/client.ts` → `pedirTexto(mensajes)`: texto libre, mismo manejo de errores que `pedirJson` (fallo del proveedor → 502 sin reintento; respuesta vacía → un reintento → 502). Ambos comparten el bucle de llamada.
- `llm/prompts.ts` → `promptChat`: fragmentos `[C1] (archivo, pág. n)`, respuesta solo con ellos, frase exacta si no hay respaldo, fragmentos e historial tratados como datos. Historial: los últimos 6 mensajes **sin sus etiquetas `[Cn]`** (apuntaban a fragmentos de otros turnos y confundirían al modelo).
- `chat/service.ts` y rutas `GET|POST|DELETE /espacios/{id}/chat`. **Cambio frente a la spec §4.5 paso 1:** el mensaje `user` se guarda junto con la respuesta (una transacción) y solo si hubo respuesta; así un fallo de Groq no deja una pregunta sin contestar en el historial. La cuota (B6) contará entonces solo los mensajes respondidos. El modo de recuperación (vector/fts/primeros) va al log.
- Verificado con curl (17 comprobaciones): 409 sin fuentes; pregunta del PDF → cita la pág. 3 con su fragmento; pregunta fuera del material → frase exacta sin citas; seguimiento ("¿y qué otras estrategias…?") resuelto con el historial; historial cronológico con `fuentesCitadas` solo en `assistant`; 400 por mensaje vacío o > 4000; 404 entre usuarios; limpiar → 204. Tiempos: 1.5-2.0 s por respuesta.

### D-046 · Cuota diaria (B6) · Por defecto · 2026-11-07
- `cuota/dia.ts` → `inicioDelDiaBogota(ahora)` (pura, 5 pruebas): Bogotá es UTC-5 todo el año, así que el día empieza a las 05:00 UTC; probado en medianoche exacta, un milisegundo antes y cambio de año.
- `cuota/service.ts` → `exigirCuota(userId, "generacion" | "chat")`: cuenta las generaciones del usuario, o sus mensajes `user` respondidos (D-045), desde ese instante y **sumando todos sus espacios**; al llegar al límite (`GEN_DAILY_LIMIT` 30, `CHAT_DAILY_LIMIT` 100) → 429 `CUOTA_DIARIA` "Alcanzaste el límite diario de … (n); vuelve a intentarlo mañana". Orden de errores: 404 → 409 → 429 (spec §4.4). Leer, listar y borrar no consumen cuota.
- **Limitación conocida (shortcut):** se cuentan filas guardadas, así que borrar generaciones o limpiar el chat libera cuota. Basta para el MVP (exige hacerlo a propósito); si hiciera falta, una tabla de uso aparte (`002_*.sql`) lo resolvería. Ojo: aun con estas cuotas, el presupuesto diario de Groq es **global** (D-040) y lo agotan pocos usuarios activos.
- Verificado con curl y `GEN_DAILY_LIMIT=1 CHAT_DAILY_LIMIT=1` (10 comprobaciones): 2.ª generación → 429 con código y mensaje; también en otro espacio del mismo usuario; espacio sin fuentes → 409 antes que 429; otro usuario no se ve afectado; chat igual; leer sigue permitido.

## Después del Corte B

### D-047 · DOCX y PPTX (se deshace el recorte #1) y reintento ante json_validate_failed · Por defecto · 2026-11-07
- `fuentes/extract.ts`: **DOCX** con `mammoth.extractRawText` (un segmento: Word no tiene páginas fijas, así que sus citas van sin página). **PPTX** con `jszip`: `ppt/slides/slideN.xml` en orden numérico (10 después de 9), un segmento por diapositiva, párrafos `<a:p>` separados por salto de línea, entidades XML decodificadas, diapositivas vacías omitidas. No se usa `pptx-parser` (el propio legacy desconfiaba de sus exportaciones). Las notas del orador no se leen. 5 pruebas con archivos armados en memoria.
- **El número de diapositiva va en `metadata.pagina`**: el contrato solo tiene `pagina` en `FuenteCitada`, así que la cita del chat indica la diapositiva sin cambiar `openapi.yaml`. El comentario del esquema (`{"slide": 3}`) era solo un ejemplo. Si el frontend quiere decir "diapositiva" en vez de "página", puede deducirlo del `tipo` de la fuente.
- Se quita el 415 provisional para DOCX y PPTX (la detección por extensión + firma ZIP ya existía). shortcut: no hay límite de descompresión; el tope de 4 MB del archivo comprimido acota el riesgo para el MVP.
- **Hallazgo:** con JSON estricto, Groq valida la salida del modelo y, si no cumple el esquema, responde **HTTP 400 `json_validate_failed`** en vez de devolverla (pasó una vez en el humo, con el resumen). Antes se trataba como caída del proveedor (502 sin reintento); ahora cuenta como salida inválida y usa el reintento. Prueba añadida.
- `scripts/fixtures.mjs` genera `codigo-intermedio.docx` y `semantico.pptx` (con `jszip`) con contenido que no está en los demás archivos; `scripts/smoke.sh` los sube y comprueba que el chat cita el DOCX (sin página) y la diapositiva 2 del PPTX. Humo: 57 verificaciones en verde.

### D-048 · César lleva todo el repo · Decidido · 2026-11-07
César asume también el frontend: el código previo del prototipo de Anghely (pantallas, rutas `/api/*` fuera de `v1`, `src/lib/**`, `src/content/**`) se puede cambiar o retirar. Motivo: el import roto del legacy (`@/lib/study-generator`) bloquea `next build` y por tanto el despliegue. `AGENTS.md` actualizado (alcance y mapa del repo). La limpieza concreta se planea aparte.
Además: `openapi.yaml` decía "máximo 20 MB" en la subida de fuentes; se corrige el texto a 4 MB (`MAX_UPLOAD_MB`, D-023). Solo cambia la descripción, no la forma de los datos.
**Limpieza hecha (2026-11-07):** se retiró el prototipo previo: rutas `/api/{generate,chat,academic,env-check,institutional/upload}`, `src/lib/**`, `src/content/**`, `src/components/**`, `src/types/**` y los SVG de `create-next-app`; paquetes `pptx-parser` y `dommatrix` desinstalados (nada los usaba). `src/app/page.tsx` es una página provisional hasta el frontend nuevo; se conservan `layout.tsx` y `globals.css`. Todo sigue en el historial de git. Resultado: `next build`, `tsc` y el lint de todo el repo en verde por primera vez (antes, 16 errores de lint en el prototipo), y `scripts/smoke.sh` (57) en verde también contra `next start` (build de producción): la extracción de PDF/DOCX/PPTX funciona empaquetada.

## Corte C

### D-049 · Plataforma Vercel verificada (C0) · Por defecto · 2026-11-07
Con la documentación oficial de Vercel (functions/limitations, configuring-functions/duration y region, cli/deploy, cli/env, vercel-ignore, builds/build-features, deployment-protection):
- **Cuerpo de la petición: 4.5 MB.** Si se supera, la plataforma responde **413 `FUNCTION_PAYLOAD_TOO_LARGE`**, que no es nuestro JSON de error: el frontend debe validar el tamaño antes de subir. Confirma D-023 (`MAX_UPLOAD_MB = 4`).
- **Duración en Hobby: 300 s por defecto y como máximo con Fluid compute**, que viene **activado por defecto** en proyectos nuevos. `export const maxDuration = 60` es válido. Un tiempo agotado da 504 `FUNCTION_INVOCATION_TIMEOUT`. (Sin Fluid compute: no lo dice.)
- **Región por defecto: `iad1` (Washington D. C.)** para proyectos nuevos; Hobby admite una sola región. Neon está en `aws us-east-1` (norte de Virginia): es la misma zona, así que **no hace falta `vercel.json`**. [Sin verificar en la doc: la equivalencia exacta `iad1` = AWS us-east-1.]
- **Qué sube `vercel deploy` (CLI, sin Git):** todo el directorio salvo una lista por defecto que incluye `.git`, `.next`, `.vercel`, `node_modules`, `.env.local` y `.env.*.local`; un `.env` a secas **sí** se subiría. No dice que se aplique `.gitignore`. Se añade `.vercelignore` (sintaxis de `.gitignore`) con `.env*` salvo `.env.example`. Hoy solo existen `.env.local` y `.env.example`.
- **Protección de despliegues:** Hobby incluye Vercel Authentication y Standard Protection (protege todo salvo el dominio de producción). El valor por defecto en proyectos nuevos **no está documentado**: se revisa en el panel tras crear el proyecto y el humo se corre contra el dominio de producción.
- **Variables por CLI:** `vercel env add NOMBRE production`; también acepta el valor por stdin (`< archivo`) o `--value` (este último queda en el historial de la terminal: no usarlo con secretos). En Production el tipo por defecto es `secret`.
- **Instalación:** Vercel instala las dependencias de `package.json` (incluidas las dev) en el build; no aclara si siempre corre `postinstall` con la caché. Por eso el build pasa a `prisma generate && next build`.

### D-050 · El frontend vuelve a Anghely; PR solo con archivos funcionales · Decidido · 2026-11-10
- Anghely hace el frontend sobre `/api/v1` (revierte la parte de frontend de D-048). Su prototipo previo **no** se restaura.
- Se despliega con **su** proyecto de Vercel conectado a GitHub (merge a `master` → despliegue); ella carga las variables a partir de `.env.example`. El plan de Corte C con la CLI queda sin efecto salvo C1 (`build` = `prisma generate && next build`, `grande.txt` de 4.2 MB).
- El PR a `master` lleva solo código, configuración, `scripts/`, `db/`, `prisma/`, `openapi.yaml` y `README.md`, en un único commit sobre `origin/master`. `docs/`, `AGENTS.md` y `CLAUDE.md` de esta rama quedan fuera (en `master` siguen los que ya había).
- Respaldo completo (historial con docs, grafo de graphify y memoria de Claude) en el repo privado `clrm2911/Plataforma-Web-de-Estudio-UN-respaldo`.

### D-051 · Frontend NorthSpace integrado y dos repositorios · Decidido · 2026-11-23
- Anghely entregó el frontend NorthSpace sobre `/api/v1` (PR #2 y #3 en el oficial; `scripts/check-db.mjs` con `npm run db:init` y `npm run db:check`). Con eso queda cerrada la parte de frontend de D-048.
- El oficial trabaja con dos ramas: `Develop` (a donde llega todo lo nuevo, PR #4 la sincronizó con `master`) y `master` (despliegue en Vercel). Las dos reciben **solo archivos funcionales**.
- Este respaldo privado es la copia completa: el código del oficial más `docs/`, `respaldo/` y el `AGENTS.md` completo. Para traer lo nuevo del oficial: `git fetch oficial && git merge oficial/Develop`. Para enviar cambios: rama desde `oficial/Develop` con solo los archivos funcionales y PR a `Develop`.

### D-052 · Estudio exportable a PDF y Word en el navegador (jsPDF + docx) · Decidido · 2026-11-23
- César pidió que el material de Estudio (resumen, cuestionario, tarjetas) se entregue como archivos. Eligió hacerlo por fases: **Fase 1** archivos PDF y Word; **Fase 2** vista interactiva, si queda tiempo. Diseño en `docs/superpowers/specs/2026-11-23-exportar-estudio-design.md`.
- Los archivos se arman en el navegador a partir de la `Generacion` que ya devuelve el API: sin cambios de backend, contrato ni BD, y sin guardar archivos (respeta D-020).
- [Por defecto] Dependencias nuevas, versiones exactas: `jspdf` 4.2.1 y `docx` 9.15.2 (se evitó 9.16.0, publicada el 19-nov, por ser demasiado reciente). Se cargan con `import()` dinámico solo al hacer clic.
- Descartados: diálogo de impresión del navegador (no es descarga directa y no da Word) y HTML guardado como `.doc` (Word muestra advertencia).
- Limitación: la fuente estándar del PDF (Helvetica, WinAnsi) cubre tildes, ñ, ¿ y ¡, pero no símbolos como letras griegas o flechas.

### D-053 · El Estudio genera a partir de las fuentes que elija el usuario · Decidido · 2026-11-23
- César pidió que el usuario elija la o las fuentes con que se arma cada material del Estudio. Eligió la opción A: casillas en la lista de Fuentes, todas marcadas por defecto (como NotebookLM).
- Contrato, cambio aditivo: `GeneracionCreate.fuenteIds` (opcional, 1–100 UUID). Sin el campo se usan todas las fuentes `listo`, como antes.
- [Por defecto] Un id que no sea fuente `listo` del espacio responde 400 `VALIDACION` en vez de ignorarse, para que el usuario no crea que se usó su selección. La búsqueda sigue filtrando por `espacio_id` y `estado = listo` (aislamiento y RAG estricto).
- Fuera de alcance por ahora: el chat sigue usando todas las fuentes.

### D-054 · Las tarjetas se repasan en la app, sin PDF ni Word · Decidido · 2026-11-23
- César: las flashcards en un documento no tienen sentido (se ve la respuesta junto a la pregunta). Se reemplazan sus botones PDF y Word por **Repasar**, una vista con una tarjeta a la vez que se voltea (clic, Espacio o Enter), con ◀ ▶ o flechas para navegar y Esc para cerrar. Ajusta D-052 solo para las tarjetas; resumen y cuestionario siguen en PDF y Word.
- Se descartaron exportar a Anki/Quizlet y un PDF para recortar.
- [Por defecto] El código de `exportar.ts` que arma la tabla de tarjetas se conserva aunque ya no se use, para no tocar los generadores de PDF y Word la víspera de la sustentación.

### D-055 · El cuestionario se responde en la app, sin PDF ni Word · Decidido · 2026-11-23
- César: el cuestionario debe practicarse, no descargarse. Su botón PDF/Word se reemplaza por **Responder**: una pregunta a la vez con sus opciones; al elegir se revela la correcta en verde y, si falló, la elegida en rojo, con la explicación y la fuente. ◀ ▶ o flechas navegan, 1–4 o a–d eligen, Esc cierra; al responder todas muestra "Obtuviste N de M" y permite intentar de nuevo. Ajusta D-052: solo el resumen sigue en PDF y Word.
- [Por defecto] Las respuestas no se guardan (se pierden al cerrar): guardarlas exigiría cambiar el API y el esquema.
- [Por defecto] Como en D-054, el código de `exportar.ts` para el cuestionario se conserva aunque ya no se use.
- Ese mismo día se quitó del Estudio la herramienta "Tabla de datos" (estaba desactivada como "Próximamente").

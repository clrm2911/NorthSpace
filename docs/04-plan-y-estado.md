# 04 · Plan y estado

Última actualización: 2026-11-07. **Mantén este archivo al día** al terminar cada tarea.

## Reparto [Decidido, D-010]
| Quién | Qué |
|---|---|
| **César (backend)** | `src/server/**`, `src/app/api/v1/**`, `prisma/**`, `db/**`, docs; despliegue y BD |
| **Anghely (frontend)** | Pantallas de Espacios, fuentes con sondeo de estado, resultados de generaciones, chat; migra de `/api/*` legacy a `/api/v1` |

Frontend en paralelo contra `openapi.yaml` (mock con Prism [Sin probar]).

## Cronograma [Por defecto] — entrega final ≈ 20-nov
| Fecha | Corte | Contenido |
|---|---|---|
| **vie 6-nov** | A | BD creada y esquema aplicado; auth + espacios + fuentes/ingesta (TXT y PDF) funcionando en local. Primer corte vertical: login → crear Espacio → subir TXT → listar. El chat puede probarse ya con FTS; los embeddings entran en B |
| **mar 10-nov** | B | Embeddings con Gemini en la ingesta + chat con búsqueda vectorial y respaldo FTS; generaciones (resumen, quiz, flashcards) con citas; script de humo en verde |
| **jue 12-nov** | C | Desplegado en Vercel con Neon; frontend integrado en lo básico |
| **13–15 nov** | — | Estabilización, DOCX/PPTX si faltan, pruebas, evaluación con usuarios (SUS, tiempo en tarea) |
| **16–20 nov** | — | Informe 3 (IEEE) + manual técnico + cronograma |

Las fechas son una estimación mía; no están en la diapositiva del profesor [Pendiente: fechas reales de hitos].

## Lista de recortes (en este orden si hay retraso)
1. ~~DOCX y PPTX (dejar TXT y PDF).~~ Ya no hace falta: implementados el 2026-11-07 (D-047).
2. Si los embeddings se atascan: lanzar solo con FTS (ya probado) y añadir embeddings después; el diseño lo permite sin cambios de esquema.
3. Persistencia y listado del chat (responder sin guardar historial).
4. `PATCH /espacios/{id}` (renombrar).
5. Cuota diaria.
Lo que **no** se recorta: auth, aislamiento por usuario, citas válidas, despliegue.

## Hitos del profesor (referencia)
| Hito | Contenido | Entrega |
|---|---|---|
| 1 | Requerimientos, arquitectura, repo; historias de usuario | C4 o UML + README |
| 2 | BD montada y backend básico | Código local o demo |
| 3 | 80 % del software | Despliegue en la nube |
| 4 | Pruebas, conclusiones, documento final | PDF (Overleaf) + manual técnico |

## Estado actual
| Área | Estado |
|---|---|
| Contrato `openapi.yaml` | Hecho; sintaxis y `$ref` validados con script, **no** con Prism/Swagger. Añadidos 429 y 502 el 2026-11-03 |
| Esquema SQL v2 | Hecho y **probado** en Postgres 16 + pgvector 0.6.0 (vector 768 coseno, FTS español, cascada, unicidad de correo) |
| Paquete de contexto | Este |
| Base en Neon | **Creada** (2026-11-06): Postgres 18.6 + pgvector 0.8.6, esquema 001 aplicado, Prisma 7 conectado (D-037) |
| Claves de Groq y Gemini | Creadas y verificadas (D-040, D-041). Gemini en Free Tier: 100 embeddings/min por proyecto |
| Corte A | **Terminado 2026-11-07** (meta era 6-nov): auth, espacios, fuentes TXT/PDF; 54 pruebas y `scripts/smoke.sh` (25 verificaciones) en verde. DOCX/PPTX llegaron después (D-047). Plan: `docs/superpowers/plans/2026-11-05-corte-a.md` |
| Corte B | **Terminado 2026-11-07** (meta era 10-nov): embeddings en la ingesta (+ backfill), recuperación vector → FTS → primeros, generaciones (resumen, quiz, flashcards) y chat con citas, cuota diaria. 133 pruebas y `scripts/smoke.sh` con 51 verificaciones en verde. Plan: `docs/superpowers/plans/2026-11-07-corte-b.md` |
| Despliegue | No iniciado |
| Frontend nuevo | A cargo de Anghely |
| D2L | Fuera del sprint |

## Frontend previo (repo de Anghely)
Next.js 16 + React 19 + TS + Tailwind en Vercel. Una sola pantalla sin persistencia; `gpt-4o-mini`; chatbot "Aurora"; modo local sin API key; rutas `/api/generate`, `/api/chat`, `/api/academic`, `/api/institutional/upload`, `/api/env-check`. En transición (lo cambia Anghely; fuera del trabajo de backend). Reutilizables: visor de resultados, chat-bot, extractores (`pdf-parse`, `mammoth`, `jszip`), prompts y esquemas JSON de `openai.ts`. El modo local debe quedar **desactivado** en las pruebas de validación.

## Pendientes y riesgos abiertos
| # | Tema | Estado |
|---|---|---|
| P-01 | Contexto para generaciones sin pregunta | **Resuelto** en D-025 |
| P-02 | Calidad de la recuperación (embeddings y respaldo FTS) con documentos reales; ¿hace falta umbral de similitud? Ojo: en FTS `spanish`, "más" es palabra vacía pero "mas" (sin tilde) no, así que una consulta AND con "mas" no encuentra nada; usar OR (como prevé la spec) | FTS con OR verificado (D-042). Muestra manual con el material de prueba: 6/6 respuestas respaldadas por su cita y 2/2 preguntas ajenas rechazadas (docs/05). Falta: documentos reales (con 4 fragmentos la recuperación trae todo, así que no se midió el ranking) y decidir si hace falta umbral |
| P-03 | Modelo de Groq vigente; límites gratuitos de Groq y Gemini | Groq: verificado (D-040). Gemini: 100/min verificado (D-041); límite diario [Sin verificar] |
| P-04 | Extracción de texto con PDFs/PPTX reales | PDF generado de 3 páginas: OK (texto, tildes y página por fragmento). Falta probar PDFs reales de la universidad; DOCX y PPTX generados: OK (D-047). Falta probar archivos reales de Word y PowerPoint |
| P-05 | Hosting | **Resuelto**: Vercel + Neon; límites del plan [Sin verificar] |
| P-06 | Rate limiting | Cubierto por cuota diaria (D-024) |
| P-07 | Privacidad: fragmentos a dos servicios externos (Groq y Google); Ley 1581/2012; permiso sobre material docente | Pendiente |
| P-08 | Acceso a D2L (CEDU) | Pendiente; fuera del sprint |
| P-09 | ORM | **Resuelto**: Prisma (D-013) |
| P-10 | Límite de subida | **Resuelto**: 4 MB (D-023) |
| P-11 | Acceso de César al repo de Anghely | **Resuelto**: tiene permiso de escritura |
| P-12 | Cuota de Gemini (100 textos/min por proyecto) frente a archivos de más de ~100 fragmentos y a varios usuarios a la vez | **Resuelto** (D-041): se rellena después con `node scripts/backfill-embeddings.mjs`; vincular facturación queda como opción si la cuota no alcanza en la evaluación |

# 05 · Contexto académico

Proyecto de grado (Proyecto Final, Ingeniería de Sistemas, Universidad del Norte). **Los agentes no editan el informe**; dejan evidencia y registran decisiones para escribirlo luego sobre lo realmente construido.

## Estrategia [Decidido]
Construir primero; **cambiar el documento a lo que se lleve** al momento de entregar (decisión de César, 2026-11-03, por urgencia). Informe 2 entregado; fase actual: Informe 3.

## Entregables
- **Informe 3** (IEEE): título, autores, introducción, problema, justificación, objetivos, metodología, marco teórico, arquitectura (+plus), prototipo, instrumento de evaluación, resultados, conclusiones, bibliografía.
- **Prototipo** alineado con la arquitectura documentada.
- **Cronograma de implementación** (el Informe 2 no lo traía).
- Hito 4: PDF (Overleaf) + manual técnico.

## Diferencias Informe 2 ↔ prototipo (reconciliar en el documento)
| Informe 2 dice | Prototipo real |
|---|---|
| Microservicios contenerizados | Monolito modular en Next.js (D-012, D-018) |
| Backend "Node / Python" | Route Handlers de Next.js (TypeScript) |
| VectorDB sin especificar | **PostgreSQL + pgvector** con embeddings de Gemini y búsqueda de texto completo como respaldo (D-032, D-033) |
| Sincronización con D2L (Valence, webhooks) | Carga manual funcional; D2L como trabajo futuro |
| Gamificación, analítica, podcasts | Fuera del MVP |
| 3 sprints de 3 semanas | Sprint de urgencia en ≈ 2.5 semanas con cortes A/B/C |
| LLM sin nombrar | Groq (modelo por fijar); embeddings con Gemini `gemini-embedding-001` |
| "Garantiza respuestas libres de alucinaciones" | Redactar como "mitiga" y medirlo |

## Evidencia a recolectar durante el desarrollo
- Decisiones con fecha (`decisiones.md`) y capturas del prototipo por corte.
- Pruebas reproducibles: tiempos de ingesta/generación/chat, aislamiento entre usuarios (404), validación de archivos (413/415), 409 sin fuentes, cascada, citas válidas. El script `scripts/smoke.sh` es parte de la evidencia.
- **Calidad del RAG:** % de citas que realmente respaldan lo dicho (revisión manual de una muestra) y casos de respuesta sin respaldo. Comparar, si hay tiempo, vectorial frente a FTS con las mismas preguntas: es buen material para resultados. Limitación a declarar: archivos de máximo 4 MB.
- **Corte A (2026-11-07) — insumo para el Hito 2 (BD montada y backend básico):** Postgres 18.6 + pgvector 0.8.6 en Neon con el esquema 001; API v1 de auth, espacios y fuentes (TXT/PDF con fragmentación por página). 54 pruebas unitarias (vitest) y `scripts/smoke.sh` con 25 verificaciones en verde: registro/login, 409 por correo repetido sin distinguir mayúsculas, 401, aislamiento entre usuarios (404 en lectura, edición, subida y borrado), 400/413/415, PDF sin texto → `error`, cascada al borrar. Pendiente medir tiempos de ingesta con documentos reales.
- **B1 (2026-11-07) — ingesta con embeddings:** subida del PDF de 3 páginas con embeddings en ≈1.9-2.3 s (con `next dev` en local); con clave de Gemini inválida ≈1.6 s y la fuente igual queda `listo`. Límite medido de Gemini Free Tier: 100 textos/min por proyecto (D-041), una limitación a declarar.
- **B3 (2026-11-07) — LLM:** resumen, quiz y flashcards con Groq `openai/gpt-oss-120b` en 0.9-1.6 s cada uno; JSON estricto con la etiqueta de fuente restringida a las entregadas. Ejemplo para el informe: con una extensión fija el modelo rellenaba con conocimiento externo; con "nunca más largo que el contexto" se ciñó al material (D-043).
- **B4 (2026-11-07) — generaciones por API:** resumen, quiz y flashcards en 1.6-1.8 s (dos fuentes chicas) y 2.4-3.1 s con contexto muestreado de 12000 caracteres (PDF + TXT de 200 KB). Toda cita devuelta corresponde a una fuente del espacio entregada al modelo; aislamiento entre usuarios verificado (404).
- **B5 (2026-11-07) — chat:** respuestas en 1.5-2.0 s con cita a la página correcta del PDF y el texto del fragmento; ante una pregunta ajena al material responde "No encontré eso en tus fuentes." sin citas; resuelve preguntas de seguimiento con el historial. Hallazgo para el informe: el modelo cita con su propio formato `【C1】`, que el servidor normaliza (D-045).
- **B7 (2026-11-07) — cierre del Corte B:** `scripts/smoke.sh` con 51 verificaciones (25 del Corte A + 26 de generaciones y chat con Groq y Gemini reales) en verde en 25 s. 133 pruebas unitarias.
- **DOCX y PPTX (2026-11-07):** se suben y quedan `listo`; el chat cita el DOCX (sin página) y la diapositiva correcta del PPTX. Humo con 57 verificaciones en verde en 30 s. Hallazgo: Groq rechaza a veces la salida del propio modelo con 400 `json_validate_failed`; el servidor lo reintenta (D-047).
- **Calidad de citas (P-02), muestra manual con el material de prueba (PDF de 3 páginas + TXT):** 8 preguntas (directas, parafraseadas, de la otra fuente y 2 ajenas al material). Las 6 respondibles se contestaron con 1 cita cada una y en las 6 el fragmento citado contiene literalmente lo afirmado (6/6); las 2 ajenas ("complejidad del algoritmo de Thompson", tema vecino pero ausente, y "optimización de código intermedio") dieron "No encontré eso en tus fuentes." sin citas (2/2). Limitación: con 4 fragmentos la recuperación devuelve todo, así que esto mide la fidelidad del modelo al contexto, no el ranking de la búsqueda; repetir con PDFs reales de la universidad.
- Instrumento con usuarios: SUS para usabilidad; tiempo en tarea y utilidad percibida con medición propia (SUS/ISO 25010 no miden ahorro de tiempo ni autonomía). Fijar el modo con IA, no el local.

## Deuda documental (hallazgos de la revisión del Informe 2)
Falta cronograma; metodología no cuadra con el plazo; arquitectura solo lógica (faltan diagrama físico, modelo de datos, RF/RNF, historias de usuario, C4/UML: ya hay insumos en `01` y `02`); problema/justificación sin citas (una referencia por nodo del árbol); marco teórico con antecedentes superficiales y sin brecha frente a NotebookLM; hipótesis no medibles; metodología sin enfoque/muestra/instrumentos; formato con citas autor-año en vez de IEEE numéricas; referencias por verificar con DOI.

## Feedback del profesor al Informe 2
Bien: título, introducción, justificación, objetivos, marco teórico. Mejorar: problema (referencia por nodo) y arquitectura (qué se implementa, fuentes de datos, conexión/interoperabilidad, diagrama del paisaje), alineada con el prototipo.

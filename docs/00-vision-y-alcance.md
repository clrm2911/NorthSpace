# 00 · Visión y alcance

## Qué es
Plataforma web de estudio inteligente estilo NotebookLM para estudiantes universitarios (proyecto de grado, Universidad del Norte). El estudiante organiza su material en **Espacios**; la IA genera resumen, quiz y flashcards y responde preguntas **solo con base en lo que el estudiante subió**, citando de dónde sale cada cosa. El nombre "Espacio" va con Brightspace (D2L), plataforma de la universidad. [Decidido]

## Glosario
| Término | Significado |
|---|---|
| **Espacio** | Contenedor por materia o tema. Tiene fuentes, generaciones y un chat. |
| **Fuente** | Archivo subido (PDF, DOCX, PPTX, TXT). Se extrae su texto y se guarda fragmentado; el original no se conserva. |
| **Fragmento** | Trozo de ≈1000 caracteres de una fuente. Es la unidad que se busca y se entrega al LLM. |
| **Generación** | Resumen, quiz o flashcards producidos a partir de las fuentes, guardados. |
| **RAG** | Dar al LLM solo los fragmentos relevantes del usuario para que responda con ellos y los cite. Aquí la recuperación es por similitud de embeddings, con búsqueda por palabras como respaldo (D-032, D-033). |
| **Embedding** | Lista de 768 números que representa el significado de un fragmento; textos con significado parecido tienen vectores cercanos. Los genera Gemini. |
| **Cita** | Referencia a la fuente (y página si se pudo) que respalda una respuesta o ítem. |

## MVP del sprint [Decidido salvo lo indicado]
- Registro, login, sesión (JWT 24 h).
- Espacios: crear, listar, ver, renombrar (recortable), borrar en cascada.
- Fuentes: subir TXT/PDF (DOCX/PPTX si hay tiempo), ver estado, borrar. Máximo 4 MB por archivo (D-023).
- Generaciones: resumen, quiz, flashcards, con citas, persistidas.
- Chat por Espacio anclado a las fuentes, con citas.
- Desplegado en la nube.

## Fuera del sprint [Decidido, D-027]
Conector D2L real (queda documentado como trabajo futuro; depende del aval de CEDU), gamificación, tablero de analítica, podcasts, streaming de respuestas, OCR, refresh token, almacenamiento de originales.

## Principios
1. Todo contenido generado se apoya en las fuentes del usuario.
2. Cada usuario ve solo lo suyo.
3. Primero que funcione de punta a punta; luego ampliar.

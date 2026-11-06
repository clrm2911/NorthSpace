# 03 · Contrato de API

Detalle en `openapi.yaml` (fuente de verdad). Aquí las convenciones y comportamientos.

- Base `/api/v1`. Auth: `Authorization: Bearer <accessToken>` (JWT 24 h). `register` y `login` devuelven `{ user, accessToken }`.
- Errores: `{ "error": { "codigo", "mensaje" } }`.

| Código HTTP | `codigo` | Cuándo |
|---|---|---|
| 400 | VALIDACION | Cuerpo/parámetros inválidos |
| 401 | NO_AUTENTICADO | Token ausente/ inválido, credenciales malas |
| 404 | NO_ENCONTRADO | No existe **o es de otro usuario** |
| 409 | EMAIL_YA_REGISTRADO | Correo repetido (sin distinguir mayúsculas) |
| 409 | SIN_FUENTES_LISTAS | Generar o chatear sin fuentes `listo` |
| 413 | ARCHIVO_MUY_GRANDE | Supera `MAX_UPLOAD_MB` |
| 415 | TIPO_NO_SOPORTADO | Extensión fuera de pdf/docx/pptx/txt |
| 429 | CUOTA_DIARIA | Cuota diaria de generaciones o chat (añadido 2026-11-03) |
| 502 | ERROR_LLM | Proveedor de IA falló o salida inválida tras reintentar (añadido 2026-11-03) |

Comportamientos:
- **Subida:** `POST /espacios/{id}/fuentes`, multipart campo `archivo`. Responde **202** con la Fuente; normalmente ya en `listo`/`error` (ingesta síncrona), pero el frontend debe tolerar `procesando` y sondear `GET /espacios/{id}/fuentes` cada 2-3 s. El tamaño efectivo lo fija el servidor: **4 MB** (D-023, decidido; el contrato menciona 20 MB como tope teórico). El frontend debe validar 4 MB antes de subir para no chocar con el 413 de Vercel, que no es JSON.
- **Generaciones:** `POST /espacios/{id}/generaciones` `{tipo, cantidad?}` → 201 con `Generacion` (contenido por tipo, `fuentesCitadas`). Sin streaming.
- **Chat:** `POST /espacios/{id}/chat` `{mensaje}` → 201 con el mensaje `assistant` (con `fuentesCitadas` incluyendo `fragmento`). `GET` historial cronológico; `DELETE` lo limpia (204).
- **Cambios al contrato:** solo aditivos, registrados en `decisiones.md` y avisados al frontend. Mock para el frontend: `npx @stoplight/prism-cli mock openapi.yaml` [Sin probar].

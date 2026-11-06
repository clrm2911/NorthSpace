# Prompt inicial para Claude Code

Copia el bloque en la primera sesión, **dentro del repo Next.js de Anghely** (con esta carpeta de contexto ya copiada: `AGENTS.md` en la raíz; `docs/`, `db/` y `openapi.yaml` donde corresponda).

```
Lee AGENTS.md completo y luego docs/superpowers/specs/2026-11-03-espacios-mvp-design.md,
docs/decisiones.md y docs/04-plan-y-estado.md. openapi.yaml y db/init/001_schema.sql
son la fuente de verdad del contrato y del esquema. La planeación está
cerrada (D-034).

Estamos en un sprint de urgencia: entrega ≈ 20-nov-2026 y necesito algo funcionando
de punta a punta cuanto antes. La spec ya cierra las decisiones; no las reabras salvo que algo no funcione.

Pasos:
1. Explora la estructura real del repo (src/, package.json, rutas existentes) sin
   modificar nada. Dime en pocas líneas qué encontraste y qué ajustas respecto a la
   propiedad de rutas de AGENTS.md. No toques las rutas legacy /api/*.
2. Usa superpowers:writing-plans con la spec para producir el plan. Ordénalo por
   cortes: Corte A (auth + espacios + fuentes/ingesta), Corte B (embeddings + generación + chat),
   Corte C (despliegue en Vercel). Empieza por un corte vertical delgado:
   login → crear Espacio → subir TXT → generar resumen.
3. Ejecuta el plan con superpowers:executing-plans, en esta misma sesión (inline).
   TDD mínimo con vitest en las funciones puras. Para las rutas HTTP, verifica con
   scripts/smoke.sh (curl).
4. Al terminar cada tarea: actualiza docs/04-plan-y-estado.md y registra decisiones
   nuevas en docs/decisiones.md.

Reglas duras: no cambies openapi.yaml sin avisarme (solo aditivo); no inventes
nombres de modelo ni límites de Groq (van en variables de entorno); sin secretos en
el repo; si algo contradice la spec o el contrato, avísame en vez de improvisar.
Si vamos tarde, recorta según la lista de docs/04-plan-y-estado.md.
```

## Antes de pegarlo

1. Tener acceso de escritura al repo de Anghely (o trabajar en una rama y abrir PR).
2. Crear la base en Neon y tener a mano `DATABASE_URL` (ver `06-setup-inicial.md`).
3. Tener en `.env.local` (nunca en el repo) la clave de Groq y la de Google AI Studio para Gemini.
4. Habilitar pgvector en la base: lo hace la primera línea del esquema (`CREATE EXTENSION IF NOT EXISTS vector`).

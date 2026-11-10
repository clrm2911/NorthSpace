---
name: project-context-docs
description: "Who the user is on this project, who owns frontend vs backend, what goes to GitHub, and where the context docs are backed up"
metadata:
  node_type: memory
  type: project
  originSessionId: 5d4adf74-33cc-4624-8920-f238b339e4fe
  modified: 2026-11-10T17:05:12.992Z
---

User is César (backend, API v1 done). **Since 2026-11-10 partner Anghely does the frontend again** on `/api/v1` (D-050), deploying through her own GitHub-connected Vercel project (she sets env vars from `.env.example`). Her old prototype stays deleted. Final delivery ≈ 2026-11-20. `openapi.yaml` is the API contract (additive changes only).

**Only functional files go to her GitHub repo** (Angeramos/Plataforma-Web-de-Estudio-UN): code, config, scripts, db, prisma, `openapi.yaml`, README. Never push `docs/`, or our long AGENTS.md/CLAUDE.md, there. The PR branch `feat/api-v1` is one squashed commit on `origin/master`; `backend/espacios-mvp` keeps the full history with docs.

Context docs, full history, graphify output and these memory notes are backed up in the private repo `clrm2911/Plataforma-Web-de-Estudio-UN-respaldo` (César reset his PC around 2026-11-10; restore docs from there). Planning docs were written before seeing the code: reference only, flag mismatches.

**Why:** César wants GitHub to hold only the program, and lost local files in the PC reset.
**How to apply:** Ask before pushing or opening PRs; keep docs out of her repo; record decisions in docs/decisiones.md (in the backup). Related: [[use-graphify-and-ponytail]]

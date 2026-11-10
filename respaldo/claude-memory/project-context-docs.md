---
name: project-context-docs
description: "Who the user is on this project, what they own, and how to treat docs/ (planned in Claude chat, reference only)"
metadata:
  node_type: memory
  type: project
  originSessionId: 5d4adf74-33cc-4624-8920-f238b339e4fe
  modified: 2026-11-08T02:43:47.025Z
---

User is César. Until 2026-11-07 he did only backend while partner Anghely owned the frontend; **since 2026-11-07 César owns the whole repo** (D-048): Anghely's prototype code (old screens, `/api/*` outside v1, `src/lib/**`, `src/content/**`) may be changed or deleted — but still plan the cleanup and get approval before deleting. `openapi.yaml` stays the API contract (additive changes only). Final delivery ≈ 2026-11-20. Planning docs in `docs/` (+ root `openapi.yaml`, `db/init/001_schema.sql`, `.env.example`) were written in Claude chat before seeing the code — reference, not gospel: check against real code and flag mismatches.

**Why:** No word from Anghely and her legacy import broke `next build`, blocking deploy. User wants one unified root AGENTS.md (CLAUDE.md just imports it), no duplicates.
**How to apply:** Keep a single AGENTS.md/CLAUDE.md; update docs/04-plan-y-estado.md and docs/decisiones.md as work progresses; don't push without asking. Related: [[use-graphify-and-ponytail]]

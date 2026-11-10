---
name: use-graphify-and-ponytail
description: User wants the graphify and ponytail skills used proactively when relevant
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5d4adf74-33cc-4624-8920-f238b339e4fe
  modified: 2026-11-04T04:36:09.242Z
---

Use the `graphify` skill (knowledge graph; CLI lives in WSL at /home/PC/.local/bin/graphify, run via `wsl.exe -d Debian -- bash -lc ...`) and the `ponytail` skills (dietrichgebert/ponytail: minimal-change "lazy senior dev" style, plus -review/-audit/-debt) whenever they fit.

**Why:** User explicitly asked (2026-11-03) to adopt both skills.
**How to apply:** ponytail style on coding tasks; graphify for architecture questions or once the user's context docs grow the corpus. The repo is small (~24 src files), so reading files directly is often faster than a graph query. Related: [[project-context-docs]]

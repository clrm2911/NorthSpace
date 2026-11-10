# Graph Report - master-2  (2026-10-27)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 164 nodes · 247 edges · 10 communities (8 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2dc432b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- institutional-knowledge.ts
- page.tsx
- compilerOptions
- openai.ts
- next
- upload/route.ts
- academic/route.ts
- postcss.config.mjs
- pptx-parser.d.ts

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `buildLocalStudyContent()` - 11 edges
3. `generateStudyContent()` - 9 edges
4. `next` - 9 edges
5. `getInstitutionalKnowledge()` - 8 edges
6. `Home()` - 6 edges
7. `StudyForm()` - 6 edges
8. `POST()` - 6 edges
9. `POST()` - 5 edges
10. `AuroraMascot()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `generateStudyContent()`  [EXTRACTED]
  src/app/api/generate/route.ts → src/lib/openai.ts
- `POST()` --calls--> `generateStudyContent()`  [EXTRACTED]
  src/app/api/academic/route.ts → src/lib/openai.ts
- `ResultsProps` --references--> `StudyContent`  [EXTRACTED]
  src/components/study-results.tsx → src/lib/openai.ts
- `POST()` --calls--> `getInstitutionalKnowledge()`  [EXTRACTED]
  src/app/api/chat/route.ts → src/lib/institutional-knowledge.ts
- `POST()` --calls--> `getInstitutionalKnowledge()`  [EXTRACTED]
  src/app/api/generate/route.ts → src/lib/institutional-knowledge.ts

## Import Cycles
- None detected.

## Communities (10 total, 2 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (35): eslintConfig, dependencies, jszip@^3.10.2, mammoth@^1.12.2, openai@^7.15.0, react-dom@19.2.8, devDependencies, eslint@^9 (+27 more)

### Community 1 - "institutional-knowledge.ts"
Cohesion: 0.11
Nodes (18): dommatrix@^1.0.0, pdf-parse@^2.4.5, dommatrix, pdf-parse, POST(), runtime, POST(), runtime (+10 more)

### Community 2 - "page.tsx"
Cohesion: 0.13
Nodes (14): react@19.2.8, react, FeatureCard(), Home(), Metric(), Pill(), AuroraMascot(), options (+6 more)

### Community 3 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 4 - "openai.ts"
Cohesion: 0.21
Nodes (17): buildFlashcards(), buildInstitutionalAppendix(), buildLocalStudyContent(), buildQuizzes(), buildRecommendations(), buildSourceSummary(), buildTopicSummary(), buildUserMessage() (+9 more)

### Community 5 - "next"
Cohesion: 0.14
Nodes (8): nextConfig, next@16.3.4, next, runtime, bodyFont, displayFont, metadata, monoFont

### Community 6 - "upload/route.ts"
Cohesion: 0.29
Nodes (11): buildMarkdown(), cleanText(), createSlug(), decodeXml(), extractPptxText(), extractText(), getAvailableFileName(), institutionalDir (+3 more)

### Community 7 - "academic/route.ts"
Cohesion: 0.28
Nodes (5): pptx-parser@^1.0.0, pptx-parser, POST(), runtime, extractTextFromPpt()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `institutional-knowledge.ts`, `upload/route.ts`, `academic/route.ts`?**
  _High betweenness centrality (0.232) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07357357357357357 - nodes in this community are weakly interconnected._
- **Why does `react` connect `page.tsx` to `package.json`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `institutional-knowledge.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10826210826210826 - nodes in this community are weakly interconnected._
- **Why does `openai` connect `package.json` to `institutional-knowledge.ts`, `openai.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13043478260869565 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
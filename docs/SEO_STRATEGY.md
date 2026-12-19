# SEO & Organic Growth Strategy

## Target Routes (21 Core Indexable Pages)
- **Homepage:** `/`
- **Main Compiler:** `/compiler`
- **11 Language Compiler Pages** (each with unique intro, starter code, syntax quick-reference, common errors, use cases, FAQ, and internal links):
  - `/online-c-compiler`
  - `/online-cpp-compiler`
  - `/online-python-compiler`
  - `/online-java-compiler`
  - `/online-javascript-compiler`
  - `/online-typescript-compiler`
  - `/online-go-compiler`
  - `/online-rust-compiler`
  - `/online-csharp-compiler`
  - `/online-php-compiler`
  - `/online-sql-compiler`
- **9 Visualizer Pages:**
  - `/visualizer`
  - `/visualizer/arrays`
  - `/visualizer/linked-list`
  - `/visualizer/stack`
  - `/visualizer/queue`
  - `/visualizer/trees`
  - `/visualizer/sorting`
  - `/visualizer/searching`
  - `/visualizer/recursion`

## Anti-Thin-Content Guarantee
Every language landing page will include genuinely helpful, language-specific content:
- Compiler version & execution environment notes
- Language-specific starter template & runnable example
- Syntax cheat-sheet tailored to that language
- Common compilation/runtime errors & fixes
- Unique FAQs with `FAQPage` JSON-LD where appropriate
- Internal links to related languages and relevant visualizers

## Technical SEO Checklist (Phase 5)
- Static / server-rendered HTML for all 21 landing pages (Monaco lazy-loads on client so crawlers see instant semantic content).
- Unique `<title>`, meta description, canonical URL, Open Graph & Twitter metadata per route.
- Dynamic `sitemap.xml` and `robots.txt` (excluding `/api/*`).
- Structured data: `WebApplication` / `SoftwareApplication` + `FAQPage` + `BreadcrumbList`.
- Proper heading hierarchy (one `<h1>` per page).
- GA4 + Google Search Console verification placeholders (env-driven, disabled until IDs provided).

## Linked SEO Documents
- [SEO_KEYWORD_MAP.md](./SEO_KEYWORD_MAP.md) — Keyword-to-URL mapping (Groups A, B, C)
- [SEO_IMPLEMENTATION.md](./SEO_IMPLEMENTATION.md) — Technical & editorial SEO checklist
- [SEO_RESEARCH_TEMPLATE.csv](./SEO_RESEARCH_TEMPLATE.csv) — Real-data research sheet (no guessed volumes)
- [COMPETITOR_ANALYSIS.csv](./COMPETITOR_ANALYSIS.csv) — Programiz, OnlineGDB, OneCompiler comparison

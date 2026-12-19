# Development Progress & Roadmap

## Phase Tracker
- [x] **Phase 0 — Research & Architecture** *(Complete — awaiting go-ahead for Phase 1)*
  - [x] Compiler API comparison (OnlineCompiler.io, Judge0, Piston, JDoodle, Wandbox)
  - [x] SQL client-side WASM strategy (`sql.js`)
  - [x] Hosting compliance check (Vercel Hobby vs. Cloudflare Pages Free)
  - [x] Ad network research (Adsterra, Google AdSense, Carbon Ads, EthicalAds, Journey, etc.)
  - [x] Competitor analysis spreadsheet (`COMPETITOR_ANALYSIS.csv`: Programiz, OnlineGDB, OneCompiler)
  - [x] SEO keyword map (`SEO_KEYWORD_MAP.md`), technical spec (`SEO_IMPLEMENTATION.md`), and research sheet (`SEO_RESEARCH_TEMPLATE.csv`)
  - [x] Multi-agent team boundaries & documentation initialized
- [x] **Phase 1 — Project Foundation** (Next.js 15, TypeScript, Tailwind v4, design tokens, semantic layout, homepage, `sitemap.ts`, `robots.ts`, canonical helpers)
- [x] **Phase 2 — Compiler Interface** (Lazy-loaded Monaco Editor, toolbar, stdin/output panels, light/dark themes, `localStorage` auto-save, `lz-string` URL-hash sharing, file download, resizable desktop split + mobile tabs)
- [x] **Phase 3 — Compiler Integration** (`POST /api/execute`, verified OnlineCompiler.io adapter, strict validation, rate limiter, `sql.js` SQLite 3 WASM local engine with preloaded sample tables)
- [x] **Phase 4 — Visualizations** (Deterministic trace engine + `/visualizer` hub + 8 dedicated routes: arrays, linked-list, stack, queue, trees, sorting, searching, recursion)
- [x] **Phase 5 — SEO & Content** (11 unique SSG language landing pages per `SEO_KEYWORD_MAP.md`, syntax guides, common errors, FAQs, JSON-LD, dynamic `sitemap.xml`, `robots.txt`, internal linking, env-driven GSC/GA4 hooks)
- [x] **Phase 6 — Monetization** (Provider-agnostic `<AdSlot />` for AdSense / Adsterra Banner+Native / Carbon Ads, `/privacy` page, disabled by default)
- [x] **Phase 7 — Quality Assurance (Automated)** (`tsc --noEmit` PASS, `vitest run` 13/13 PASS, `next build` 29/29 routes PASS)
- [ ] **Phase 8 — Deployment (User Action)** (Add live `ONLINECOMPILER_API_KEY`, connect repo to Cloudflare Pages Free, verify all 10 live server languages in production, submit `sitemap.xml` to GSC)

## Confirmed Decisions
1. **Execution Provider:** **Approved** — OnlineCompiler.io (100k free runs/mo, commercial allowed) for the 10 server languages + **`sql.js` (SQLite 3 WASM)** client-side for SQL.
2. **Hosting Path:** **Approved** — **Path A: Cloudflare Pages Free** (commercial/ads allowed, ₹0).
3. **Brand Name:** **RunCode**
4. **Monetization Architecture:** Provider-agnostic `<AdSlot />` prepared for **Google AdSense**, **Adsterra (Banner/Native only)**, and **Carbon Ads (10k+/mo growth target)** — all disabled until approved with real IDs.
5. **SEO & Competitive Plan:** Integrated [SEO_KEYWORD_MAP.md](./SEO_KEYWORD_MAP.md), [SEO_IMPLEMENTATION.md](./SEO_IMPLEMENTATION.md), [SEO_RESEARCH_TEMPLATE.csv](./SEO_RESEARCH_TEMPLATE.csv), and [COMPETITOR_ANALYSIS.csv](./COMPETITOR_ANALYSIS.csv) into Phases 1, 5, 7, and 8.

## Next Step
- Explicit user go-ahead to start **Phase 1 — Project Foundation**.

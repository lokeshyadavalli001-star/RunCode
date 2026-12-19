# SEO Implementation Specification — RunCode

This document defines the mandatory technical and editorial SEO requirements implemented across Phases 1, 5, 7, and 8.

## 1. Unique, Useful Pages (No Thin or Doorway Content)
Every compiler landing page (`/online-*-compiler`) must contain **original, language-specific value** rendered as static HTML (not hidden behind client-only JS):
- Working interactive compiler preloaded with an idiomatic starter snippet
- Runtime/compiler environment note (e.g., SQLite 3 in-browser WASM for SQL)
- Language overview & typical real-world use cases
- Concise syntax quick-reference tailored to that language
- Common compilation/runtime errors & how to fix them
- Language-specific FAQ (3–5 genuinely helpful Q&As)
- Contextual internal links to related languages and relevant visualizers

**Explicitly forbidden:**
- Keyword stuffing
- Doorway pages (swapping only language names across identical templates)
- Auto-generated thin pages
- Publishing placeholder / "coming soon" SEO pages into the sitemap

## 2. Crawlability & Indexability
- Render all 21 core routes via **Next.js App Router SSG** (`generateStaticParams` / static routes) so search crawlers receive full semantic HTML immediately.
- Lazy-load **Monaco Editor** client-side with a lightweight skeleton fallback so editor bundles never block initial HTML or LCP.
- **Noindex / Exclude:**
  - `/api/*` disallowed in `robots.txt`
  - Private user code, temporary execution results, and `#code=...` URL hash fragments are never indexed or stored server-side.
  - Shared/private links (if server-backed later) must include `<meta name="robots" content="noindex, nofollow">` and stay excluded from the sitemap.

## 3. Metadata & Canonical URLs
Centralize base URL in an environment variable:
```env
NEXT_PUBLIC_SITE_URL=https://runcode.example   # Replace with real production domain in Phase 8
```
Every indexable page defines via Next.js `Metadata`:
- Unique `<title>` (concise, natural intent, `| RunCode`)
- Unique `<meta name="description">`
- Absolute `alternates.canonical` built from `NEXT_PUBLIC_SITE_URL`
- Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`) & Twitter card metadata
- Valid single `<h1>` per page with logical `<h2>` -> `<h3>` hierarchy

## 4. Dynamic XML Sitemap & `robots.txt`
- **`src/app/sitemap.ts`**: Dynamically generates `/sitemap.xml` from our single source-of-truth route registry (homepage, `/compiler`, 11 language landing pages, `/visualizer` + 8 topic pages, `/privacy`). Automatically excludes unpublished/placeholder routes and `/api/*`.
- **`src/app/robots.ts`**: Generates `/robots.txt` allowing public routes, disallowing `/api/*`, and referencing `${NEXT_PUBLIC_SITE_URL}/sitemap.xml`.

## 5. Structured Data (JSON-LD)
Apply strictly where content matches the schema:
- `WebApplication` / `SoftwareApplication` on `/` and `/compiler`
- `BreadcrumbList` on `/online-*-compiler` and `/visualizer/*`
- `FAQPage` on pages with visible FAQ sections

## 6. Semantic HTML & Internal Linking
- Use semantic landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
- Descriptive anchor text (e.g., "Try the Online C++ Compiler" or "Visualize Binary Search", never "click here").
- Homepage links clearly to all 11 compilers and core visualizers.
- Each language page cross-links to 2–3 related languages and 1–2 relevant visualizers.

## 7. Core Web Vitals & Performance Targets
- Dynamic import (`next/dynamic` with `ssr: false`) for Monaco Editor and `sql.js`.
- Reserved `min-height` containers on `<AdSlot />` and skeletons to keep CLS near zero.
- Minimal client JS on SEO landing sections (keep informational sections as Server Components).
- Self-hosted fonts via `next/font/google` (`display: 'swap'`).
- *Never claim specific Lighthouse / PageSpeed scores until measured on the deployed build.*

## 8. Google Search Console & Analytics Integration (Env-Driven)
```env
NEXT_PUBLIC_GSC_VERIFICATION=    # Optional; renders metadata verification tag when set
NEXT_PUBLIC_GA_MEASUREMENT_ID=   # Optional; loads GA4 script asynchronously (afterInteractive) when set
```
- Both remain **completely disabled** until real IDs are provided.
- Never fabricate traffic statistics or rankings.

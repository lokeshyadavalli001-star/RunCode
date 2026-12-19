# Technology Stack & Hosting Decision

## Core Stack
| Layer | Choice | Rationale |
| --- | --- | --- |
| **Framework** | Next.js (App Router) + React + TypeScript | SSG/ISR for SEO-first landing pages, built-in API routes, strict type safety |
| **Styling** | Tailwind CSS | Small bundle, design tokens, responsive layouts, zero runtime CSS overhead |
| **Code Editor** | Monaco Editor (`@monaco-editor/react`), dynamically imported | Industry-standard syntax highlighting, folding, bracket matching, themes; lazy-loaded so homepage LCP stays fast |
| **Icons** | `lucide-react` | Tree-shakable, consistent, minimal footprint |
| **Animations** | Lightweight CSS transitions (Framer Motion only if needed in visualizer) | Keeps JS payload low for Core Web Vitals |
| **SQL Engine** | `sql.js` (SQLite WASM) in Web Worker | ₹0 cost, zero backend risk, full SQLite support |
| **URL Sharing** | `lz-string` (URL hash fragment) | Stateless sharing with no database |
| **Testing** | Vitest (unit/API) + Playwright (smoke/responsive if needed) | Fast TypeScript-native testing |

## Hosting Decision — Important Compliance Finding

### Vercel Hobby vs. Cloudflare Pages Free
| Criteria | Vercel Hobby (Free) | Cloudflare Pages (Free) |
| --- | --- | --- |
| **Commercial use / Display Ads** | **NOT permitted** by ToS (ads = financial gain; requires Vercel Pro at $20/mo) | **Permitted** by Self-Serve Subscription Agreement |
| **Static bandwidth** | 100 GB/month | **Unlimited** |
| **Dynamic API routes** | 1M invocations/mo, 4 CPU-hrs/mo | 100,000 req/day, 10 ms CPU/invocation (network wait doesn't count) |
| **Next.js support** | Native, zero friction | Supported via adapter (`@cloudflare/next-on-pages` / OpenNext) with Edge runtime caveats |
| **Upgrade path** | Vercel Pro: **$20/seat/mo** | Workers Paid: **$5/mo** |

### Recommendation
- **Phase 1–7 (Development / Preview, ads OFF):** Standard Next.js app that builds cleanly with minimal Node-specific dependencies so it stays portable to **both** Vercel and Cloudflare.
- **Phase 8 (Production Launch with Ads):**
  - **Path A (Strict ₹0 budget, compliant with ads):** Deploy to **Cloudflare Pages Free** (static landing pages + thin Edge `/api/execute` proxy).
  - **Path B (Zero-friction Next.js ops):** Deploy on **Vercel Pro ($20/mo)** once ad revenue or budget covers it.

*Pending user approval on Path A vs. Path B before Phase 8.*

## Future Costs to Anticipate
- **Custom domain:** ~₹700–₹1,000/year (essential for SEO authority and Adsterra approval).
- **Hosting upgrade (if traffic grows past free tier):** $5/mo (Cloudflare Workers Paid) or $20/mo (Vercel Pro).
- **Execution API upgrade (if >100k runs/mo):** OnlineCompiler.io Starter ($10/mo for 150k runs) or self-hosted AMD64 VPS (4–8 GB RAM, ~$6–$15/mo).

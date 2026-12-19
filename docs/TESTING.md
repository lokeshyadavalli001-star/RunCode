# Testing Strategy & Verification Report

## Automated Checks Run (Verified)
- **TypeScript (`npm run typecheck` / `tsc --noEmit`):** **PASS** (0 errors)
- **Unit Tests (`npm test` / `vitest run`):** **PASS** (13/13 tests passed in 15ms)
  - All 11 languages registered with unique slugs and valid execution modes
  - Server payload validator (valid, empty code, unsupported language, SQL rejected, oversized 413)
  - Sliding-window rate limiter (allows within window, blocks overflow with `Retry-After`, resets after window)
  - URL hash sharing (`lz-string` round-trip + malformed/empty payload rejection)
  - Visualizer trace generators (Bubble/Selection/Insertion Sort, Binary/Linear Search, Factorial recursion)
- **Production Build (`npm run build`):** **PASS** (29/29 static pages generated cleanly, 0 errors, `compiled successfully in 15.5s`)
  - Shared First Load JS: `103 kB`
  - Compiler & landing routes: `130 kB` First Load JS (Monaco Editor lazy-loaded client-side)
  - Visualizer routes: `107–112 kB` First Load JS

## What Still Requires Live Environment Verification
- **Live OnlineCompiler.io execution for the 10 server languages:** Add a real `ONLINECOMPILER_API_KEY` in `.env.local` (or Cloudflare Pages env vars) and smoke-test Hello World, stdin, compile error, runtime error, and timeout for each of C, C++, Python, Java, JS, TS, Go, Rust, C#, and PHP.
- **Browser SQLite WASM & UI click-through:** Test `npm run dev` or production preview in browser (SQL queries against `students`/`employees`/`orders`, Reset DB, Monaco Editor rendering, mobile/desktop viewports, and Lighthouse Core Web Vitals).

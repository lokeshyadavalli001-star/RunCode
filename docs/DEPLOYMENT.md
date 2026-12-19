# Deployment Guide — Cloudflare Pages (Path A)

RunCode is built to deploy on **Cloudflare Pages Free** (commercial use and ads permitted) or any Node-compatible Next.js host.

## Local Development
1. Copy `.env.example` to `.env.local`.
2. Add your server-side `ONLINECOMPILER_API_KEY` (get a free key at onlinecompiler.io — 100k runs/mo, commercial allowed).
   - *Note:* **SQL works immediately without an API key** because it executes locally via `public/sql-wasm.wasm`.
3. Run:
   ```bash
   npm install
   npm run dev
   ```

## Cloudflare Pages Production Checklist
1. Push repository to GitHub/GitLab.
2. In Cloudflare Pages, connect the repo and configure environment variables from `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` = your live domain (e.g. `https://runcode.yourdomain.com`)
   - `ONLINECOMPILER_API_KEY` = server secret (never `NEXT_PUBLIC_`)
   - `NEXT_PUBLIC_ADS_ENABLED` = `false` until your ad network approves the site with real keys
   - Optional: `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`
3. After deploying:
   - Verify `/sitemap.xml` and `/robots.txt` return HTTP 200 with your real domain.
   - Submit `/sitemap.xml` in Google Search Console.
   - Smoke-test `/online-sql-compiler` (local WASM) and all 10 server-compiled languages with your live API key.
   - Once traffic & approval are ready, set `NEXT_PUBLIC_AD_PROVIDER` (`adsense` | `adsterra` | `carbon`), populate the unit keys, and flip `NEXT_PUBLIC_ADS_ENABLED=true`.
   - Note: `src/app/api/execute/route.ts` uses an in-memory per-instance rate limiter; for distributed multi-region abuse protection at higher traffic, back it with Upstash Redis (free tier) or Cloudflare Rate Limiting rules.

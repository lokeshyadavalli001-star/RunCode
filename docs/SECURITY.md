# Security Plan

## Non-Negotiable Rules
1. **Never** execute arbitrary user code inside the Next.js server process.
2. **Never** expose compiler API keys in client bundles (`NEXT_PUBLIC_*` forbidden for secrets).
3. **Never** trust client-submitted payloads — validate everything server-side.
4. **Never** leak raw upstream errors, headers, or stack traces to the browser.

## Threat Model & Mitigations

| Threat | Mitigation |
| --- | --- |
| **API key theft** | Keys live exclusively in server-side env vars and are read only in `/api/execute`. |
| **Quota exhaustion / bot abuse** | Per-IP sliding-window rate limiting + request-size caps (max 64 KB code, max 32 KB stdin) + language allowlist + strict JSON schema validation + same-origin check. *(Note: in-memory limiter works per instance; upgrade to Upstash Redis free tier when traffic scales.)* |
| **Infinite loops / fork bombs** | Hard server-side timeout (`AbortController`, 10s default) + provider gVisor/cgroups sandboxing, no network, read-only root. |
| **Malicious SQL** | Runs exclusively inside client-side `sql.js` WebAssembly memory inside a Web Worker. Cannot touch any server or other user's data. |
| **XSS via program output** | Render `stdout`, `stderr`, and `compileOutput` strictly as plain text (`<pre>` / React text nodes), never `dangerouslySetInnerHTML`. |
| **XSS via shared URL hash** | Validate decoded `lz-string` payload length and load strictly as plain text into Monaco Editor. |
| **Third-party ad script risk** | Load Adsterra scripts asynchronously with non-blocking containers, isolated from editor DOM and controls; disabled by default until approved. |
| **Security headers** | Set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-Frame-Options: DENY` (or safe CSP once ad domains are confirmed). |

## Pre-Production Security Checklist (Phase 7)
- [ ] Verify no secrets in git history or `.next/static` client bundles.
- [ ] Fuzz `/api/execute` with oversized code, invalid language, missing fields, malformed JSON, and non-POST methods.
- [ ] Confirm HTTP 429 triggers cleanly under burst requests.
- [ ] Confirm CORS/origin checks block unintended cross-site API abuse.
- [ ] Verify HTML/script tags in `stdout` render safely as escaped text.

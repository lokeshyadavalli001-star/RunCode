# Compiler API Provider Comparison & Integration Plan

*Research verified as of 2026.*

## Provider Comparison

| Provider | Free Tier | Commercial Use | Rate / Concurrency Limits | Languages (of our 11) | Verdict |
| --- | --- | --- | --- | --- | --- |
| **OnlineCompiler.io** | **100,000 runs/mo**, no CC required | **Yes (included)** | 4 concurrent, 60 req/min, gVisor sandbox, read-only root, no network | All 11 (C, C++20, Python, Java, JS/Node, TS/Deno, Go, Rust, C#, PHP, SQL/Postgres) | **Recommended Primary MVP Provider** |
| **Judge0 CE (RapidAPI)** | $0 upfront, **pay-as-you-go $0.0017/run** from run #1 (CC required) | Yes (paid) | Pro: ~$44.99/mo (2,000/day) | All 10 non-SQL + SQLite | Not free; viable paid fallback |
| **Judge0 CE (Self-Hosted)** | Open-source (GPL-3.0) | Yes (self-hosted) | Hardware-bound; needs **4–8 GB RAM, 2–4 vCPUs, AMD64, cgroup v1** | All 10 non-SQL + SQLite | Great long-term option on VPS; note pre-built images are AMD64 only (not Oracle free ARM64) |
| **Piston Public (`emkc.org`)** | **Closed Feb 15, 2026** (HTTP 401; whitelist only) | **No** (educational non-commercial whitelist only) | N/A publicly | N/A | **Disqualified for public API** |
| **Piston (Self-Hosted)** | Open-source (MIT) | Yes (self-hosted) | Hardware-bound | All 10 non-SQL | Good self-hosted alternative to Judge0 |
| **JDoodle API** | 20 credits/day | Restricted | Very low (20 runs/day, no internet) | All 10 non-SQL | Too small for public traffic |
| **Wandbox** | Free community service | No commercial SLA | Best-effort, no official guarantee | Most compiled/scripted | Dev testing only; do not rely on for production |
| **`sql.js` (In-Browser)** | **Unlimited (₹0)** | Yes (MIT) | Client CPU/RAM only | **SQL (SQLite 3)** | **Recommended Primary SQL Engine** |

## Execution Architecture for Our 11 Languages
- **10 languages (C, C++, Python, Java, JS, TS, Go, Rust, C#, PHP):** Routed through `POST /api/execute` -> validated & rate-limited -> `OnlineCompilerAdapter` (with Judge0-compatible payload support and clean adapter abstraction).
- **SQL:** Executed client-side via `sql.js` (SQLite 3 WASM) in a Web Worker with preloaded sample datasets and instant reset.

## Error & Status Normalization
Every provider response is normalized into one predictable JSON shape:
- `accepted` — program exited cleanly (`exitCode === 0`).
- `compile_error` — compilation failed (`compileOutput` populated).
- `runtime_error` — non-zero exit code or exception (`stderr` populated).
- `timeout` — exceeded execution time limit.
- `rate_limited` — HTTP 429 with `Retry-After` guidance.
- `error` — sanitized upstream or network error (never exposes API keys, stack traces, or raw provider headers).

## Honest Limitations to Accept on Free Tier
1. **Concurrency cap (4 concurrent runs on OnlineCompiler.io free):** Under traffic spikes, requests will queue or receive friendly HTTP 429 retry prompts.
2. **No interactive stdin prompts during execution:** Users provide `stdin` upfront in the Input panel (standard for online compilers).
3. **No cancellation guarantee:** Stop button cancels the browser `AbortController` request immediately; remote sandbox termination depends on provider support.
4. **No external network access inside user programs:** Desirable for security, means `pip install` / HTTP fetches won't work in user snippets.
5. **SQL dialect:** SQLite 3 syntax (not MySQL/PostgreSQL extensions) unless a server-backed mode is added later.
6. **Vendor terms can change:** Mitigated by keeping `ExecutionProvider` decoupled from UI and business logic.

## Environment Variables (Server-Side Only)
```env
EXECUTION_PROVIDER=onlinecompiler
ONLINECOMPILER_API_KEY=        # Server-only, NEVER prefixed with NEXT_PUBLIC_
ONLINECOMPILER_BASE_URL=       # Verified against official docs in Phase 3
EXECUTION_TIMEOUT_MS=10000
MAX_CODE_BYTES=65536
MAX_STDIN_BYTES=32768
```

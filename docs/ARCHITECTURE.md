# System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    User["Browser (Guest User)"]
    Pages["Next.js App Router (SSG / ISR Pages)"]
    Monaco["Monaco Editor (Lazy Loaded)"]
    SQL["SQL Worker (sql.js / SQLite WASM)"]
    Viz["Visualization Engine (Client-Side State Machine)"]
    API["Server Route: POST /api/execute"]
    RL["Validation & Rate Limiter"]
    Adapter["ExecutionProvider Adapter"]
    Ext["External Sandbox API (Primary: OnlineCompiler.io)"]
    Ads["Adsterra Slot Component (Disabled by Default)"]

    User --> Pages
    Pages --> Monaco
    Pages --> Viz
    Pages --> Ads
    Monaco -->|SQL| SQL
    Monaco -->|10 Languages| API
    API --> RL --> Adapter --> Ext
```

## Key Architectural Decisions

### 1. Provider-Agnostic Execution Layer
External compiler APIs change pricing and free tiers frequently (e.g., Judge0 RapidAPI moved to pay-per-use; Piston public API closed to non-whitelisted traffic in Feb 2026). All execution goes through a clean internal interface:

```ts
interface ExecutionRequest {
  language: SupportedLanguage;
  code: string;
  stdin?: string;
  timeoutMs?: number;
}

interface ExecutionResult {
  status: 'accepted' | 'compile_error' | 'runtime_error' | 'timeout' | 'error';
  stdout: string;
  stderr: string;
  compileOutput?: string;
  exitCode?: number | null;
  executionTimeMs?: number;
  memoryKb?: number;
}
```

Switching providers (e.g., OnlineCompiler.io -> self-hosted Piston -> self-hosted Judge0 -> paid API) only requires swapping the adapter behind `ExecutionProvider`.

### 2. Dedicated SQL Sandbox (`sql.js` / SQLite WASM)
- Runs **100% in the browser** inside a dedicated Web Worker.
- Preloaded with clean, realistic sample tables (`students`, `employees`, `orders`, etc.) and a reset button.
- Zero server load, ₹0 forever, instant execution, zero SQL injection risk to any backend.
- Clearly labeled as **SQL (SQLite 3 — local in-browser sandbox)**.

### 3. Honest Code Visualizations
We explicitly distinguish between two modes so we never mislead users:
1. **Interactive Algorithm & Data Structure Visualizers** (Arrays, Strings, Linked List, Stack, Queue, Tree/BST, Searching, Sorting, Recursion): deterministic step-by-step trace generators driven by user-editable inputs (array values, target value, operations).
2. **Variable & Memory State Panel**: step-by-step call stack, pointer indices, and variable table derived strictly from the active visualization trace (not fabricated animations unrelated to input).

### 4. Client-Side Persistence & Sharing (No Database)
- **Local persistence:** `localStorage` keyed by language (`oc:code:<lang>`, `oc:stdin:<lang>`, `oc:theme`).
- **Shareable links:** URL-safe compressed code payload (`lz-string` in URL hash `#code=...`), keeping zero user code on the server.
- **Downloads:** Client-side Blob download with proper file extension (`.c`, `.cpp`, `.py`, `.java`, `.js`, `.ts`, `.go`, `.rs`, `.cs`, `.php`, `.sql`).

### 5. Proposed Directory Structure
```text
/docs/                        # All living project documentation
/src/
  /app/
    page.tsx                  # Homepage (/)
    /compiler/page.tsx        # Main multi-language compiler
    /online-c-compiler/       # 11 unique language landing pages
    /online-cpp-compiler/
    /online-python-compiler/
    /online-java-compiler/
    /online-javascript-compiler/
    /online-typescript-compiler/
    /online-go-compiler/
    /online-rust-compiler/
    /online-csharp-compiler/
    /online-php-compiler/
    /online-sql-compiler/
    /visualizer/              # Hub + 8 topic routes
    /privacy/page.tsx         # Privacy & ad disclosure
    /api/execute/route.ts     # Rate-limited execution proxy
    sitemap.ts
    robots.ts
  /components/
    /layout/                  # Navbar, Footer, ThemeToggle
    /ui/                      # Buttons, Cards, Alerts, Skeletons
    /editor/                  # Monaco wrapper, Toolbar, IO panels, LanguageSelector
    /visualizer/              # Controls, Array/List/Tree/Stack/Queue/Sort/Recursion views
    /ads/                     # AdsterraSlot (feature-flagged, responsive, CLS-safe)
  /lib/
    /languages/               # Registry for all 11 languages, templates, extensions, SEO copy
    /execution/               # ExecutionProvider interface + adapters + validation + rate limiter
    /sql/                     # sql.js Web Worker wrapper + sample DB seeds
    /visualizer/              # Pure TypeScript trace generators
    /seo/                     # Metadata & JSON-LD helpers
    /ads/                     # Centralized Adsterra config
    /storage/                 # localStorage + URL hash share helpers
  /types/                     # Shared strict TypeScript types
/tests/                       # Unit tests for trace generators, validation, API proxy
```

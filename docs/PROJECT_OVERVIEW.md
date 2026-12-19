# Project Overview

## Product Vision
A fast, clean, beginner-friendly, ad-monetizable **online compiler and interactive code visualization platform** inspired by the simplicity of Programiz. Visitors can write, run, debug, and visualize code directly in the browser with **no mandatory registration**.

## Business Objectives
1. Attract organic search traffic from Google across 11 programming languages and algorithm visualizers.
2. Deliver a fast, reliable, distraction-free online coding experience.
3. Keep the platform 100% guest-first (no login required to compile or visualize).
4. Encourage repeat visits through local code persistence, shareable links, and clean UX.
5. Monetize traffic sustainably via non-intrusive **Adsterra** ads (disabled until approval and credentials are supplied).
6. Launch on a **₹0 initial budget** using free tiers that allow commercial use (with clear upgrade triggers).

**Initial revenue target:** ₹10,000/month *(target, not guaranteed)*.

## Scope Boundaries (Explicit Non-Goals)
To keep focus sharp, the following are **out of scope**:
- Social features / user profiles / feeds
- Real-time multiplayer coding
- AI chatbots or copilots
- Learning management systems (LMS)
- Mandatory authentication or server-side user code databases

## Supported Languages (11)
1. C
2. C++
3. Python
4. Java
5. JavaScript
6. TypeScript
7. Go
8. Rust
9. C#
10. PHP
11. SQL *(SQLite 3 running client-side via `sql.js` WebAssembly)*

## Multi-Agent Team Structure
| Agent | Responsibility | Primary File Ownership |
| --- | --- | --- |
| **Agent 1: Project Architect** | Architecture, API contracts, tech choices, phase gates, reviews | `/docs/*`, `src/types/*`, `src/lib/config/*` |
| **Agent 2: Frontend Engineer** | Layout, design system, Monaco editor, panels, persistence, UX | `src/components/ui/*`, `src/components/editor/*`, `src/components/layout/*` |
| **Agent 3: Backend & Execution Engineer** | `/api/execute`, provider adapters, SQL WASM worker, rate limiting | `src/app/api/*`, `src/lib/execution/*`, `src/lib/sql/*` |
| **Agent 4: Visualization Engineer** | Step engine, DS & algo visualizers, playback controls | `src/components/visualizer/*`, `src/lib/visualizer/*`, `src/app/visualizer/*` |
| **Agent 5: SEO & Growth Engineer** | Landing pages, metadata, sitemap, robots.txt, JSON-LD, CWV | `src/app/online-*-compiler/*`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo/*` |
| **Agent 6: QA & Security Engineer** | Test suites, edge cases, input validation, security & a11y audits | `tests/*`, `/docs/TESTING.md`, `/docs/SECURITY.md` |

## Current Status
- **Phase 0 (Research & Architecture):** Complete — awaiting user approval before creating application source code.

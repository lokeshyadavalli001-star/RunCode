import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Cpu,
  Database,
  Eye,
  Gauge,
  Globe,
  Layers,
  Lock,
  Play,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AdSlot } from '@/components/ads/AdSlot';
import { CompilerWorkspace } from '@/components/editor/CompilerWorkspace';
import { JsonLd } from '@/components/seo/JsonLd';
import { LANGUAGES } from '@/lib/languages';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Free Online Compiler & Code Visualizer (11 Languages)`,
  description: SITE_CONFIG.description,
  alternates: { canonical: absoluteUrl('/') },
  openGraph: {
    title: `${SITE_CONFIG.name} — Free Online Compiler & Code Visualizer`,
    description: SITE_CONFIG.description,
    url: absoluteUrl('/'),
  },
};

const VISUALIZER_CARDS = [
  { href: '/visualizer/sorting', title: 'Sorting Algorithms', desc: 'Bubble, Selection, Insertion & Merge Sort step by step.' },
  { href: '/visualizer/searching', title: 'Searching Algorithms', desc: 'Linear and Binary Search with mid/low/high pointers.' },
  { href: '/visualizer/arrays', title: 'Arrays & Strings', desc: 'Insert, delete, reverse, and scan elements interactively.' },
  { href: '/visualizer/linked-list', title: 'Linked List', desc: 'Node pointers, head/tail traversal, insert & delete.' },
  { href: '/visualizer/stack', title: 'Stack (LIFO)', desc: 'Push, pop, and peek operations with top pointer.' },
  { href: '/visualizer/queue', title: 'Queue (FIFO)', desc: 'Enqueue, dequeue, front & rear tracking.' },
  { href: '/visualizer/trees', title: 'Binary Search Tree', desc: 'Insert, search, and traversal animations on a live BST.' },
  { href: '/visualizer/recursion', title: 'Recursion Call Stack', desc: 'Factorial & Fibonacci frames pushed and unwound live.' },
];

const HOME_FAQS = [
  {
    q: 'Is RunCode completely free to use?',
    a: 'Yes. You can write, execute, share, and visualize code across all 11 supported languages for free with no mandatory registration.',
  },
  {
    q: 'Do I need to install GCC, Python, Java, or Node.js?',
    a: 'No. Every compiler runs either in an isolated server sandbox or locally in your browser (SQL runs via SQLite 3 WebAssembly).',
  },
  {
    q: 'How does the online SQL compiler work?',
    a: 'RunCode runs SQLite 3 directly in your browser using sql.js (WebAssembly), preloaded with sample tables (students, employees, orders) for instant, private practice.',
  },
  {
    q: 'Is my code saved automatically?',
    a: 'Yes. Edits are automatically saved in your browser localStorage per language, so refreshing the tab will not erase your work. Use Share to copy a URL containing your compressed code.',
  },
  {
    q: 'Does RunCode support custom standard input (stdin)?',
    a: 'Yes. Open the Input (stdin) tab beside the editor to supply inputs before running C, C++, Python, Java, JavaScript, TypeScript, Go, Rust, C#, or PHP.',
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any (Web Browser)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: SITE_CONFIG.description,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <JsonLd data={jsonLd} />

      {/* 1. Hero Section */}
      <section className="py-12 text-center sm:py-16 lg:py-20">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          11 Languages • Zero Installation • No Sign-Up
        </span>
        <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
          Write, Run &amp; Visualize Code{' '}
          <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            Online Instantly
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          A fast, distraction-free online compiler and interactive algorithm visualizer for C, C++,
          Python, Java, JavaScript, TypeScript, Go, Rust, C#, PHP, and SQL. Start coding in seconds
          right inside your browser.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/compiler"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Start Coding Free
          </Link>
          <Link
            href="/visualizer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Explore Visualizers
          </Link>
        </div>

        {/* Popular Compiler Shortcuts */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {['python', 'c', 'cpp', 'java', 'javascript', 'sql'].map((id) => {
            const lang = LANGUAGES.find((l) => l.id === id);
            if (!lang) return null;
            return (
              <Link
                key={lang.id}
                href={`/${lang.slug}`}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:text-blue-400"
              >
                {lang.name} Compiler
              </Link>
            );
          })}
        </div>
      </section>

      {/* Non-intrusive top ad slot (disabled by default) */}
      <AdSlot placement="top-banner" className="mb-10" />

      {/* 2. Interactive Compiler Preview */}
      <section aria-labelledby="live-compiler-heading" className="mb-20">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="live-compiler-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Try the Online Compiler Live
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Switch languages, edit code, pass custom stdin, or run SQL queries instantly.
            </p>
          </div>
          <Link
            href="/compiler"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Open Fullscreen Workspace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <CompilerWorkspace initialLanguage="sql" compact />
      </section>

      {/* 3. Supported Languages Grid */}
      <section aria-labelledby="languages-heading" className="mb-20">
        <div className="mb-8 text-center">
          <h2
            id="languages-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            11 Supported Programming Languages
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Dedicated compiler pages with starter templates, syntax quick-references, and common
            error fixes.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {LANGUAGES.map((lang) => (
            <Link
              key={lang.id}
              href={`/${lang.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${lang.badgeBg}`}
                  >
                    {lang.shortName}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {lang.runtimeLabel}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  Online {lang.name} Compiler
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {lang.tagline}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Open compiler
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Native Banner Ad Unit */}
      <AdSlot placement="in-content" className="mb-16" />

      {/* 4. Interactive Code Visualizer Showcase */}
      <section aria-labelledby="visualizer-heading" className="mb-20">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/40 p-6 sm:p-10 dark:border-slate-800 dark:from-slate-900 dark:to-blue-950/20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Step-by-Step Visual Learning
              </span>
              <h2
                id="visualizer-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Interactive Data Structure &amp; Algorithm Visualizer
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                Deterministic, input-driven visualizers with Play, Pause, Next/Previous Step,
                adjustable speed, and a live state panel — never canned animations.
              </p>
            </div>
            <Link
              href="/visualizer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              Open Visualizer Hub
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {VISUALIZER_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:border-blue-500/40 hover:shadow-sm dark:border-slate-800 dark:bg-slate-950/70"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{card.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {card.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Use RunCode / Features */}
      <section aria-labelledby="features-heading" className="mb-20">
        <div className="mb-8 text-center">
          <h2
            id="features-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Why Developers Choose RunCode
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Built to be faster, cleaner, and easier to focus in than bloated cloud IDEs.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Gauge,
              title: 'Zero Setup, Instant Start',
              desc: 'Open any compiler page and start writing code immediately — no mandatory logins, installs, or environment variable headaches.',
            },
            {
              icon: Code2,
              title: 'Powered by Monaco Editor',
              desc: 'Enjoy VS Code-grade syntax highlighting, bracket pair colorization, code folding, formatting, light/dark themes, and Ctrl+Enter shortcuts.',
            },
            {
              icon: Database,
              title: 'Private In-Browser SQLite',
              desc: 'SQL queries execute locally via WebAssembly (sql.js) with preloaded practice tables and zero server round-trips.',
            },
            {
              icon: Lock,
              title: 'Sandboxed Execution',
              desc: 'Server-compiled languages execute inside isolated containers with strict timeouts, size limits, and no external network access.',
            },
            {
              icon: Share2,
              title: 'Auto-Save & Stateless Sharing',
              desc: 'Edits persist locally in your browser automatically. Share snippets via compressed URL hashes with no server database.',
            },
            {
              icon: Cpu,
              title: 'Clean Mobile & Desktop UX',
              desc: 'Responsive split panes on desktop and clean tab switching on mobile — with strict ad spacing so controls are never blocked.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ */}
      <section aria-labelledby="faq-heading" className="mb-20">
        <h2
          id="faq-heading"
          className="mb-6 text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <div className="mx-auto max-w-3xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/60">
          {HOME_FAQS.map((item) => (
            <details key={item.q} className="group p-5">
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900 dark:text-white">
                {item.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Informational SEO Content */}
      <section className="mb-16 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-start gap-3">
          <Globe className="mt-1 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Free Online Code Editor &amp; Runner Without Installation
            </h2>
            <p>
              Whether you are a student practicing loops for a lab exam, a developer debugging a
              quick C++20 STL snippet, or a data analyst testing SQL JOIN queries, RunCode gives you
              an immediate browser-based coding workspace. Every language ships with a ready-to-run
              template, custom input/output panels, syntax quick-references, and clear error
              diagnostics so you can spend your time solving problems instead of configuring local
              compilers.
            </p>
            <p>
              Looking to build intuition for data structures? Pair the compiler with our interactive{' '}
              <Link href="/visualizer" className="font-medium text-blue-600 underline dark:text-blue-400">
                Algorithm &amp; Data Structure Visualizer
              </Link>{' '}
              to step through arrays, linked lists, stacks, queues, binary search trees, sorting,
              binary search, and recursion call stacks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

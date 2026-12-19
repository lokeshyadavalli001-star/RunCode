import Link from 'next/link';
import { ArrowRight, AlertCircle, BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';
import { AdSlot } from '@/components/ads/AdSlot';
import { CompilerWorkspace } from '@/components/editor/CompilerWorkspace';
import { JsonLd } from '@/components/seo/JsonLd';
import { getLanguageConfig } from '@/lib/languages';
import { absoluteUrl } from '@/lib/seo/config';
import type { LanguageConfig } from '@/types/compiler';

const VISUALIZER_TITLES: Record<string, string> = {
  arrays: 'Array Visualizer',
  'linked-list': 'Linked List Visualizer',
  stack: 'Stack Visualizer',
  queue: 'Queue Visualizer',
  trees: 'BST & Tree Visualizer',
  sorting: 'Sorting Visualizer',
  searching: 'Searching Visualizer',
  recursion: 'Recursion Visualizer',
};

export function LanguageLandingPage({ config }: { config: LanguageConfig }) {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: config.h1, item: absoluteUrl(`/${config.slug}`) },
    ],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: config.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={faqLd} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-700 dark:text-slate-200">{config.h1}</span>
      </nav>

      {/* Header */}
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${config.badgeBg}`}
            >
              {config.name}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {config.runtimeLabel}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {config.h1}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {config.intro}
          </p>
        </div>
        <Link
          href="/compiler"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Switch to All 11 Languages
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      {/* Main Interactive Compiler */}
      <CompilerWorkspace initialLanguage={config.id} lockLanguage />

      {/* Non-intrusive ad slot below the editor */}
      <AdSlot placement="top-banner" className="my-8" />

      {/* Unique SEO-rich Educational Sections */}
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Syntax Quick Reference */}
          <section
            aria-labelledby="syntax-guide"
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <h2
              id="syntax-guide"
              className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white"
            >
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              {config.name} Syntax Quick Reference
            </h2>
            <div className="mt-4 space-y-3">
              {config.syntaxGuide.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.note}
                    </span>
                  </div>
                  <pre className="mt-1.5 overflow-x-auto font-mono text-xs text-blue-700 dark:text-blue-300">
                    {item.code}
                  </pre>
                </div>
              ))}
            </div>
          </section>

          {/* Common Errors */}
          <section
            aria-labelledby="common-errors"
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <h2
              id="common-errors"
              className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white"
            >
              <AlertCircle className="h-5 w-5 text-amber-500" aria-hidden="true" />
              Common {config.name} Errors &amp; Fixes
            </h2>
            <div className="mt-4 space-y-4">
              {config.commonErrors.map((err) => (
                <div
                  key={err.error}
                  className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                    {err.error}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <strong>Cause:</strong> {err.cause}
                  </p>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    <strong>Fix:</strong> {err.fix}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section
            aria-labelledby="lang-faq"
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <h2 id="lang-faq" className="text-xl font-bold text-slate-900 dark:text-white">
              {config.name} Compiler FAQs
            </h2>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {config.faqs.map((faq) => (
                <details key={faq.question} className="py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Best Use Cases for {config.name}
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {config.useCases.map((useCase) => (
                <li key={useCase} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                  <span>{useCase}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Related Compilers
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              {config.relatedLanguages.map((id) => {
                const rel = getLanguageConfig(id);
                if (!rel) return null;
                return (
                  <Link
                    key={rel.id}
                    href={`/${rel.slug}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:text-slate-200 dark:hover:text-blue-400"
                  >
                    <span>Online {rel.name} Compiler</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Practice Visually
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              {config.relatedVisualizers.map((slug) => (
                <Link
                  key={slug}
                  href={`/visualizer/${slug}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  <span>{VISUALIZER_TITLES[slug] ?? slug}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <AdSlot placement="sidebar-rect" />
        </aside>
      </div>
    </div>
  );
}

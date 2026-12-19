import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { AdSlot } from '@/components/ads/AdSlot';
import { JsonLd } from '@/components/seo/JsonLd';
import { absoluteUrl } from '@/lib/seo/config';

export function VisualizerShell({
  title,
  description,
  slug,
  children,
}: {
  title: string;
  description: string;
  slug: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Visualizer', item: absoluteUrl('/visualizer') },
            { '@type': 'ListItem', position: 3, name: title, item: absoluteUrl(`/visualizer/${slug}`) },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/visualizer" className="hover:text-blue-600 dark:hover:text-blue-400">Visualizer</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-700 dark:text-slate-200">{title}</span>
      </nav>

      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {description}
        </p>
        <p className="mt-2 inline-flex rounded-md border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300">
          Interactive Algorithm Mode — driven strictly by your input data, step by step.
        </p>
      </header>

      {children}

      <AdSlot placement="top-banner" className="mt-10" />
    </div>
  );
}

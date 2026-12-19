import type { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/ads/AdSlot';
import { CompilerWorkspace } from '@/components/editor/CompilerWorkspace';
import { JsonLd } from '@/components/seo/JsonLd';
import { LANGUAGES } from '@/lib/languages';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Online Compiler & Code Editor (11 Languages) | RunCode',
  description:
    'Free online code runner and IDE for beginners. Switch seamlessly between C, C++, Python, Java, JavaScript, TypeScript, Go, Rust, C#, PHP, and SQL with stdin/stdout support.',
  alternates: { canonical: absoluteUrl('/compiler') },
};

export default function CompilerPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `${SITE_CONFIG.name} Online Compiler`,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web Browser',
          url: absoluteUrl('/compiler'),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Online Compiler &amp; Code Editor
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Write, run, share, and download code in 11 languages — auto-saved locally in your browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((lang) => (
            <Link
              key={lang.id}
              href={`/${lang.slug}`}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {lang.shortName}
            </Link>
          ))}
        </div>
      </div>

      <CompilerWorkspace initialLanguage="python" />

      <AdSlot placement="top-banner" className="mt-6" />
    </div>
  );
}

import type { Metadata } from 'next';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: `Privacy & Advertising Policy | ${SITE_CONFIG.name}`,
  description:
    'Learn how RunCode handles guest source code, local browser storage, analytics, and third-party advertising partners.',
  alternates: { canonical: absoluteUrl('/privacy') },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Privacy &amp; Advertising Policy
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Guest Code &amp; Local Storage
          </h2>
          <p className="mt-2">
            RunCode does not require user accounts or store your source code in a persistent server
            database. Code drafts, custom input (stdin), and theme preferences are stored exclusively
            in your browser&apos;s <code>localStorage</code>. Shareable links encode your snippet
            inside the URL hash fragment (<code>#code=...</code>).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Code Execution Processing
          </h2>
          <p className="mt-2">
            SQL queries run 100% locally inside your browser using SQLite 3 (WebAssembly). Programs
            written in C, C++, Python, Java, JavaScript, TypeScript, Go, Rust, C#, and PHP are
            forwarded transiently over HTTPS to our isolated third-party execution sandbox solely to
            compile, run, and return output.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Analytics &amp; Advertising Partners
          </h2>
          <p className="mt-2">
            When enabled, RunCode may use Google Analytics (with IP anonymization) to measure page
            performance and usage trends. RunCode may also display non-intrusive advertisements
            served by partners such as Google AdSense, Adsterra, or Carbon Ads to keep the platform
            free. Third-party ad networks may use cookies or similar technologies in accordance with
            their own privacy policies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Security</h2>
          <p className="mt-2">
            Never paste passwords, API keys, or confidential data into any online compiler.
            Automated rate limiting and request validation are used to protect platform availability.
          </p>
        </section>
      </div>
    </article>
  );
}

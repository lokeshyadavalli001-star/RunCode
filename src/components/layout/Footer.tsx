import Link from 'next/link';
import { Code2 } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';

const VISUALIZER_LINKS = [
  { href: '/visualizer/arrays', label: 'Array Visualizer' },
  { href: '/visualizer/linked-list', label: 'Linked List Visualizer' },
  { href: '/visualizer/stack', label: 'Stack Visualizer' },
  { href: '/visualizer/queue', label: 'Queue Visualizer' },
  { href: '/visualizer/trees', label: 'BST & Tree Visualizer' },
  { href: '/visualizer/sorting', label: 'Sorting Visualizer' },
  { href: '/visualizer/searching', label: 'Searching Visualizer' },
  { href: '/visualizer/recursion', label: 'Recursion Visualizer' },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 text-slate-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight">RunCode</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free, fast online compiler and interactive algorithm visualizer for 11 programming
              languages. No sign-up required.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Online Compilers
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {LANGUAGES.map((lang) => (
                <li key={lang.id}>
                  <Link
                    href={`/${lang.slug}`}
                    className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {lang.name} Compiler
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Visualizers
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {VISUALIZER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/compiler"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Open Main Editor
                </Link>
              </li>
              <li>
                <Link
                  href="/visualizer"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Visualizer Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Privacy &amp; Ad Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} RunCode. Built for fast, distraction-free coding.</p>
          <p>SQL executes locally via SQLite 3 (WASM). Guest code is stored only in your browser.</p>
        </div>
      </div>
    </footer>
  );
}

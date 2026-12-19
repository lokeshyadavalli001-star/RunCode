import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Binary, GitBranch, Layers, List, Search, SortAsc, SquareStack, Rows3 } from 'lucide-react';
import { AdSlot } from '@/components/ads/AdSlot';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Interactive Data Structure & Algorithm Visualizer | RunCode',
  description:
    'Visualize arrays, linked lists, stacks, queues, binary search trees, sorting, binary search, and recursion call stacks step by step in your browser.',
  alternates: { canonical: absoluteUrl('/visualizer') },
};

const TOPICS = [
  { href: '/visualizer/sorting', title: 'Sorting Visualizer', icon: SortAsc, desc: 'Step through Bubble, Selection, and Insertion Sort on custom arrays with live comparisons & swaps.' },
  { href: '/visualizer/searching', title: 'Searching Visualizer', icon: Search, desc: 'Watch Binary Search (low/mid/high pointers) and Linear Search scan your target element.' },
  { href: '/visualizer/arrays', title: 'Array & String Visualizer', icon: Rows3, desc: 'Insert, delete, reverse, and load characters into contiguous indexed memory cells.' },
  { href: '/visualizer/linked-list', title: 'Linked List Visualizer', icon: List, desc: 'Insert or remove nodes at HEAD and TAIL and follow next-pointer references to NULL.' },
  { href: '/visualizer/stack', title: 'Stack (LIFO) Visualizer', icon: SquareStack, desc: 'Push and pop elements interactively with live TOP pointer tracking.' },
  { href: '/visualizer/queue', title: 'Queue (FIFO) Visualizer', icon: Layers, desc: 'Enqueue at REAR and dequeue from FRONT to build FIFO intuition.' },
  { href: '/visualizer/trees', title: 'Binary Search Tree Visualizer', icon: GitBranch, desc: 'Insert values, trace search paths, and view sorted in-order traversal.' },
  { href: '/visualizer/recursion', title: 'Recursion Visualizer', icon: Binary, desc: 'Watch factorial(n) push stack frames and unwind return values step by step.' },
];

export default function VisualizerHubPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Data Structure &amp; Algorithm Visualizer
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Build deep intuition for how algorithms and memory structures work. Every visualizer on
          RunCode is deterministic and driven directly by the inputs you provide — never canned
          unrelated animations.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map(({ href, title, icon: Icon, desc }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-blue-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {desc}
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
              Launch visualizer
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <AdSlot placement="top-banner" className="mt-10" />
    </div>
  );
}

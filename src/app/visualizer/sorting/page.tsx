import type { Metadata } from 'next';
import { SortingVisualizer } from '@/components/visualizer/SortingVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Sorting Visualizer — Bubble, Selection & Insertion Sort | RunCode',
  description: 'Step through Bubble Sort, Selection Sort, and Insertion Sort on custom arrays with Play/Pause and speed controls.',
  alternates: { canonical: absoluteUrl('/visualizer/sorting') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Sorting Visualizer"
      slug="sorting"
      description="Enter custom numbers and step through Bubble Sort, Selection Sort, or Insertion Sort with live comparisons, swaps, and variable state."
    >
      <SortingVisualizer />
    </VisualizerShell>
  );
}

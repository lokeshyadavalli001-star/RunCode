import type { Metadata } from 'next';
import { SearchingVisualizer } from '@/components/visualizer/SearchingVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Binary & Linear Search Visualizer | RunCode',
  description: 'Visualize Binary Search and Linear Search step by step with low, mid, and high pointer tracking.',
  alternates: { canonical: absoluteUrl('/visualizer/searching') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Searching Visualizer"
      slug="searching"
      description="Compare O(log n) Binary Search against O(n) Linear Search step by step on any target value."
    >
      <SearchingVisualizer />
    </VisualizerShell>
  );
}

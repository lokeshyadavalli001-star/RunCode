import type { Metadata } from 'next';
import { ArrayVisualizer } from '@/components/visualizer/ArrayVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Array & String Visualizer — Interactive Indexed Memory | RunCode',
  description: 'Insert, delete, and reverse elements in an interactive array and string character visualizer.',
  alternates: { canonical: absoluteUrl('/visualizer/arrays') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Array & String Visualizer"
      slug="arrays"
      description="Explore contiguous indexed memory. Insert or delete elements at any index, reverse in-place, or load string characters."
    >
      <ArrayVisualizer />
    </VisualizerShell>
  );
}

import type { Metadata } from 'next';
import { TreeVisualizer } from '@/components/visualizer/TreeVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Binary Search Tree (BST) Visualizer | RunCode',
  description: 'Insert nodes, trace BST search paths, and inspect sorted in-order traversal interactively.',
  alternates: { canonical: absoluteUrl('/visualizer/trees') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Binary Search Tree Visualizer"
      slug="trees"
      description="Insert integers, search for values along left/right branches, and inspect the live sorted in-order traversal."
    >
      <TreeVisualizer />
    </VisualizerShell>
  );
}

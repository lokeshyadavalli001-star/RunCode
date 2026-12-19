import type { Metadata } from 'next';
import { LinkedListVisualizer } from '@/components/visualizer/LinkedListVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Linked List Visualizer — Interactive Node & Pointer Tool | RunCode',
  description: 'Visualize singly linked list head/tail insertion and deletion with live next-pointer links.',
  alternates: { canonical: absoluteUrl('/visualizer/linked-list') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Linked List Visualizer"
      slug="linked-list"
      description="Insert and delete nodes at the HEAD or TAIL and watch pointer references update down the chain to NULL."
    >
      <LinkedListVisualizer />
    </VisualizerShell>
  );
}

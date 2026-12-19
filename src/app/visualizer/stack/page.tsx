import type { Metadata } from 'next';
import { StackQueueVisualizer } from '@/components/visualizer/StackQueueVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Stack Visualizer (LIFO) — Push & Pop Interactive Tool | RunCode',
  description: 'Interactive LIFO stack visualizer supporting push, pop, clear, and live TOP pointer tracking.',
  alternates: { canonical: absoluteUrl('/visualizer/stack') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Stack Visualizer (LIFO)"
      slug="stack"
      description="Push and pop values interactively to see Last-In, First-Out behavior with the live TOP pointer."
    >
      <StackQueueVisualizer mode="stack" />
    </VisualizerShell>
  );
}

import type { Metadata } from 'next';
import { StackQueueVisualizer } from '@/components/visualizer/StackQueueVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Queue Visualizer (FIFO) — Enqueue & Dequeue Tool | RunCode',
  description: 'Interactive FIFO queue visualizer supporting enqueue, dequeue, and live FRONT/REAR pointers.',
  alternates: { canonical: absoluteUrl('/visualizer/queue') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Queue Visualizer (FIFO)"
      slug="queue"
      description="Enqueue values at REAR and dequeue from FRONT to see First-In, First-Out queue mechanics."
    >
      <StackQueueVisualizer mode="queue" />
    </VisualizerShell>
  );
}

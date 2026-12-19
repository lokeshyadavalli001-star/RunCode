import type { Metadata } from 'next';
import { RecursionVisualizer } from '@/components/visualizer/RecursionVisualizer';
import { VisualizerShell } from '@/components/visualizer/VisualizerShell';
import { absoluteUrl } from '@/lib/seo/config';

export const metadata: Metadata = {
  title: 'Recursion Call Stack Visualizer — Factorial Stepper | RunCode',
  description: 'Watch recursive function frames push onto the call stack, hit the base case, and unwind return values.',
  alternates: { canonical: absoluteUrl('/visualizer/recursion') },
};

export default function Page() {
  return (
    <VisualizerShell
      title="Recursion Visualizer"
      slug="recursion"
      description="Watch factorial(n) push stack frames down to the base case and unwind return values step by step."
    >
      <RecursionVisualizer />
    </VisualizerShell>
  );
}

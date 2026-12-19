'use client';

import { useEffect, useMemo, useState } from 'react';
import { generateFactorialSteps } from '@/lib/visualizer/algorithms';
import { VisualizerControls } from './VisualizerControls';

export function RecursionVisualizer() {
  const [n, setN] = useState(5);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(800);

  const steps = useMemo(() => generateFactorialSteps(n), [n]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [n]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStepIndex((i) => i + 1), speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speedMs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <label htmlFor="rec-n" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Compute <code className="font-mono">factorial(n)</code> where n ={' '}
          <span className="text-blue-600 dark:text-blue-400">{n}</span>
        </label>
        <input
          id="rec-n"
          type="range"
          min={1}
          max={7}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="w-40 accent-blue-600"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
          <div className="mb-2 font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Recursive Function
          </div>
          <pre>{`function fact(k) {
  if (k <= 1) return 1;        // base case
  return k * fact(k - 1);      // recursive step
}`}</pre>
        </div>

        <div className="flex min-h-[260px] flex-col-reverse justify-start gap-2 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
          {step.stack.length === 0 ? (
            <p className="my-auto text-center text-sm text-slate-400">Call stack is empty.</p>
          ) : (
            step.stack.map((frame, idx) => {
              const isTop = idx === step.stack.length - 1;
              return (
                <div
                  key={frame.id}
                  className={`rc-anim-pop flex items-center justify-between rounded-lg border-2 px-4 py-2.5 font-mono text-sm transition-all duration-300 ${
                    isTop
                      ? 'border-blue-500 bg-blue-500/15 font-bold text-blue-700 shadow-md shadow-blue-500/20 dark:text-blue-300'
                      : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{frame.label}</span>
                  <span className="text-xs">
                    {frame.returnValue !== undefined ? `returns ${frame.returnValue}` : 'waiting...'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <VisualizerControls
        stepIndex={stepIndex}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        speedMs={speedMs}
        explanation={step.explanation}
        vars={step.vars}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onPrev={() => {
          setIsPlaying(false);
          setStepIndex((i) => Math.max(0, i - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setStepIndex((i) => Math.min(steps.length - 1, i + 1));
        }}
        onRestart={() => {
          setIsPlaying(false);
          setStepIndex(0);
        }}
        onSpeedChange={setSpeedMs}
      />
    </div>
  );
}

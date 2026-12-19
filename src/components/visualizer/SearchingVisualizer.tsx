'use client';

import { useEffect, useMemo, useState } from 'react';
import { generateSearchSteps, type SearchAlgorithm } from '@/lib/visualizer/algorithms';
import { VisualizerControls } from './VisualizerControls';

function parseArray(raw: string): number[] {
  const nums = raw
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .slice(0, 14);
  return nums.length >= 1 ? nums : [5, 12, 18, 25, 33, 47, 56, 72];
}

export function SearchingVisualizer() {
  const [rawInput, setRawInput] = useState('5, 12, 18, 25, 33, 47, 56, 72, 84');
  const [target, setTarget] = useState('47');
  const [algorithm, setAlgorithm] = useState<SearchAlgorithm>('binary');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  const numbers = useMemo(() => parseArray(rawInput), [rawInput]);
  const targetNum = Number.isFinite(Number(target)) ? Number(target) : 0;
  const steps = useMemo(
    () => generateSearchSteps(numbers, targetNum, algorithm),
    [numbers, targetNum, algorithm],
  );
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [numbers, targetNum, algorithm]);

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
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="search-arr" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Array values
          </label>
          <input
            id="search-arr"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div className="w-28">
          <label htmlFor="search-target" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Target
          </label>
          <input
            id="search-target"
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="search-algo" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Algorithm
          </label>
          <select
            id="search-algo"
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as SearchAlgorithm)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="binary">Binary Search (O(log n))</option>
            <option value="linear">Linear Search (O(n))</option>
          </select>
        </div>
      </div>

      <div className="flex min-h-[160px] flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        {step.array.map((val, idx) => {
          const isFound = step.foundIndex === idx;
          const isActive = step.active === idx;
          const isEliminated = step.eliminated.includes(idx);
          const isLow = step.low === idx;
          const isHigh = step.high === idx;

          const boxClass = isFound
            ? 'rc-anim-found border-emerald-500 bg-emerald-500/20 text-emerald-700 shadow-lg shadow-emerald-500/25 dark:text-emerald-300'
            : isActive
              ? 'rc-anim-pulse border-amber-400 bg-amber-400/20 text-amber-800 scale-105 dark:text-amber-200'
              : isEliminated
                ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-35 scale-95 dark:border-slate-800 dark:bg-slate-900'
                : 'border-blue-500/40 bg-blue-500/10 text-slate-900 dark:text-white';

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="h-4 text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                {isActive && algorithm === 'binary' ? 'MID' : isLow ? 'L' : isHigh ? 'H' : ''}
              </div>
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-300 ${boxClass}`}
              >
                {val}
              </div>
              <span className="font-mono text-[11px] text-slate-400">[{idx}]</span>
            </div>
          );
        })}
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

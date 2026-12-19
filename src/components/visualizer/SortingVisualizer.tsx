'use client';

import { useEffect, useMemo, useState } from 'react';
import { generateSortSteps, type SortAlgorithm } from '@/lib/visualizer/algorithms';
import { VisualizerControls } from './VisualizerControls';

const DEFAULT_INPUT = '38, 12, 45, 7, 29, 18, 52, 14';

function parseNumbers(raw: string): number[] {
  const nums = raw
    .split(/[\s,]+/)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 200)
    .slice(0, 14);
  return nums.length >= 2 ? nums : [38, 12, 45, 7, 29, 18];
}

export function SortingVisualizer() {
  const [rawInput, setRawInput] = useState(DEFAULT_INPUT);
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('bubble');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);

  const numbers = useMemo(() => parseNumbers(rawInput), [rawInput]);
  const steps = useMemo(() => generateSortSteps(numbers, algorithm), [numbers, algorithm]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];
  const maxVal = Math.max(...step.array, 1);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [numbers, algorithm]);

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
        <div className="min-w-[220px] flex-1">
          <label htmlFor="sort-array" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Array values (comma-separated, 0–200)
          </label>
          <input
            id="sort-array"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="sort-algo" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Algorithm
          </label>
          <select
            id="sort-algo"
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as SortAlgorithm)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => {
            const rnd = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
            setRawInput(rnd.join(', '));
          }}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Randomize
        </button>
      </div>

      {/* Bar chart stage */}
      <div className="flex h-72 items-end justify-center gap-2 rounded-xl border border-slate-200 bg-white p-6 sm:gap-3 dark:border-slate-800 dark:bg-slate-900/60">
        {step.array.map((val, idx) => {
          const isSwapped = step.swapped.includes(idx);
          const isComparing = step.comparing.includes(idx);
          const isSorted = step.sorted.includes(idx);
          const color = isSwapped
            ? 'bg-rose-500'
            : isComparing
              ? 'bg-amber-400'
              : isSorted
                ? 'bg-emerald-500'
                : 'bg-blue-500';
          const heightPct = Math.max(12, Math.round((val / maxVal) * 100));
          return (
            <div key={idx} className="flex h-full flex-1 max-w-16 flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                {val}
              </span>
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full rounded-t-md transition-all duration-300 ease-out ${color} ${
                  isSwapped
                    ? 'scale-x-105 -translate-y-1 shadow-lg shadow-rose-500/30'
                    : isComparing
                      ? '-translate-y-0.5 shadow-md shadow-amber-400/30'
                      : ''
                }`}
              />
              <span className="font-mono text-[10px] text-slate-400">{idx}</span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-blue-500" /> Unsorted</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-amber-400" /> Comparing</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-rose-500" /> Swapped / Shifted</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-emerald-500" /> Sorted</span>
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

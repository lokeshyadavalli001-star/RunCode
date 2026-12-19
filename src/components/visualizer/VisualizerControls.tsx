'use client';

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

interface VisualizerControlsProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  explanation: string;
  vars?: Record<string, string | number>;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRestart: () => void;
  onSpeedChange: (ms: number) => void;
}

export function VisualizerControls({
  stepIndex,
  totalSteps,
  isPlaying,
  speedMs,
  explanation,
  vars,
  onTogglePlay,
  onPrev,
  onNext,
  onRestart,
  onSpeedChange,
}: VisualizerControlsProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart visualization"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onPrev}
            disabled={stepIndex <= 0}
            aria-label="Previous step"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={stepIndex >= totalSteps - 1}
            aria-label="Next step"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <label htmlFor="viz-speed">Speed</label>
            <input
              id="viz-speed"
              type="range"
              min={150}
              max={1500}
              step={50}
              value={1650 - speedMs}
              onChange={(e) => onSpeedChange(1650 - Number(e.target.value))}
              className="w-24 accent-blue-600"
            />
          </div>
          <span className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
            Step {Math.min(stepIndex + 1, totalSteps)} / {totalSteps}
          </span>
        </div>
      </div>

      {/* Explanation + Variable / Memory State */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 md:col-span-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Current Operation
          </div>
          <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">
            {explanation}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Variables &amp; State
          </div>
          {vars && Object.keys(vars).length > 0 ? (
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs">
              {Object.entries(vars).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-1">
                  <dt className="text-slate-500 dark:text-slate-400">{k}:</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">{String(v)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-xs text-slate-400">No active variables</p>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import type { TraceResult } from '@/lib/tracer/types';

interface CodeTracePanelProps {
  trace: TraceResult | null;
  isTracing: boolean;
  onActiveLineChange: (line: number | null) => void;
  onClose: () => void;
}

export function CodeTracePanel({
  trace,
  isTracing,
  onActiveLineChange,
  onClose,
}: CodeTracePanelProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  const steps = trace?.steps ?? [];
  const currentStep = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))];
  const prevStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const progressPct = steps.length > 0 ? Math.round(((stepIndex + 1) / steps.length) * 100) : 0;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (currentStep && currentStep.line > 0) {
      onActiveLineChange(currentStep.line);
    } else {
      onActiveLineChange(null);
    }
  }, [currentStep, onActiveLineChange]);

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
    <div className="flex h-full min-h-[240px] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Visualize
          </span>
          {trace?.modeLabel && (
            <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
              {trace.modeLabel}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            onActiveLineChange(null);
            onClose();
          }}
          aria-label="Close visualizer panel"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          Close
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-auto p-3">
        {isTracing && (
          <div className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Generating step-by-step execution trace...
          </div>
        )}

        {!isTracing && trace?.error && (
          <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-800 dark:text-rose-200">
            {trace.error}
          </div>
        )}

        {!isTracing && trace?.notice && (
          <div className="flex items-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 p-2.5 text-[11px] leading-relaxed text-blue-800 dark:text-blue-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{trace.notice}</span>
          </div>
        )}

        {!isTracing && steps.length > 0 && currentStep && (
          <>
            {/* Playback controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  aria-label="Restart trace"
                  className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((i) => Math.max(0, i - 1));
                  }}
                  disabled={stepIndex <= 0}
                  aria-label="Previous step"
                  className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((i) => Math.min(steps.length - 1, i + 1));
                  }}
                  disabled={stepIndex >= steps.length - 1}
                  aria-label="Next step"
                  className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <input
                  type="range"
                  aria-label="Trace playback speed"
                  min={150}
                  max={1500}
                  step={50}
                  value={1650 - speedMs}
                  onChange={(e) => setSpeedMs(1650 - Number(e.target.value))}
                  className="w-16 accent-indigo-600"
                />
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                  {stepIndex + 1}/{steps.length}
                </span>
              </div>
            </div>

            {/* Smooth step progress bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-300 ease-out"
              />
            </div>

            {/* Active step explanation */}
            <div
              key={`step-card-${stepIndex}`}
              className="rc-anim-step rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-3 shadow-sm"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500 rc-anim-pulse" aria-hidden="true" />
                  Line {currentStep.line}
                </span>
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] uppercase">
                  {currentStep.event}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-800 dark:text-slate-100">
                {currentStep.explanation}
              </p>
            </div>

            {/* Variables / Locals with change-flash animation */}
            <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span>Variables / Tracked State</span>
                <span className="font-normal normal-case text-amber-600 dark:text-amber-400">
                  highlights on change
                </span>
              </div>
              {Object.keys(currentStep.locals).length === 0 ? (
                <p className="text-xs text-slate-400">No variables recorded at this step.</p>
              ) : (
                <dl className="space-y-1 font-mono text-xs">
                  {Object.entries(currentStep.locals).map(([k, v]) => {
                    const changed = prevStep ? prevStep.locals[k] !== v : true;
                    return (
                      <div
                        key={changed ? `${k}-${stepIndex}-${v}` : k}
                        className={`flex justify-between gap-2 border-b border-slate-100 px-1.5 py-1 last:border-b-0 dark:border-slate-800 ${
                          changed ? 'rc-anim-var-flash' : ''
                        }`}
                      >
                        <dt className="font-semibold text-blue-600 dark:text-blue-400">{k}</dt>
                        <dd className="break-all text-right text-slate-800 dark:text-slate-200">{v}</dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>

            {/* Call Stack */}
            {currentStep.stack.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Call Stack / Active Scope
                </div>
                <div className="flex flex-col-reverse gap-1.5">
                  {currentStep.stack.map((frame, idx) => {
                    const isTop = idx === currentStep.stack.length - 1;
                    return (
                      <div
                        key={`${frame.name}-${idx}`}
                        className={`rc-anim-pop flex items-center justify-between rounded-md border px-2.5 py-1.5 font-mono text-xs ${
                          isTop
                            ? 'border-indigo-500/40 bg-indigo-500/10 font-semibold text-indigo-700 dark:text-indigo-200'
                            : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span>{frame.name}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          line {frame.line}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Incremental Output */}
            {currentStep.stdout && (
              <div
                key={`out-${currentStep.stdout.length}`}
                className="rc-anim-step rounded-lg border border-emerald-500/20 bg-slate-50 p-3 dark:bg-slate-950"
              >
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Output So Far (stdout)
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-xs text-slate-900 dark:text-slate-100">
                  {currentStep.stdout}
                </pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

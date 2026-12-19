'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  SkipBack,
  Sparkles,
} from 'lucide-react';
import { buildSmartExplanation } from '@/lib/tracer/explain';
import { getSamplesForLanguage, type VisualizerSample } from '@/lib/tracer/samples';
import type { TraceResult } from '@/lib/tracer/types';
import type { SupportedLanguage } from '@/types/compiler';
import { MemoryGraphCanvas } from './MemoryGraphCanvas';

interface VisualizerOverlayProps {
  open: boolean;
  language: SupportedLanguage;
  code: string;
  trace: TraceResult | null;
  isTracing: boolean;
  onSelectSample: (sample: VisualizerSample) => void;
  onClose: () => void;
}

/**
 * Full-screen Programiz-inspired 3-pane Code Visualizer:
 * - Left: Highlighted Code + Plain-English "before -> after" Explanation
 * - Top-Right: Live Output (stdout)
 * - Bottom-Right: Interactive Memory Graph Canvas (with readable Zoom & SVG Arrows)
 */
export function VisualizerOverlay({
  open,
  language,
  code,
  trace,
  isTracing,
  onSelectSample,
  onClose,
}: VisualizerOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const steps = trace?.steps ?? [];
  const currentStep = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))] ?? null;
  const prevStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const smartExplanation = currentStep ? buildSmartExplanation(currentStep, prevStep) : '';
  const samples = getSamplesForLanguage(language);
  const progressPct = steps.length > 0 ? Math.round(((stepIndex + 1) / steps.length) * 100) : 0;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (!open || !isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStepIndex((i) => i + 1), speedMs);
    return () => clearTimeout(timer);
  }, [open, isPlaying, stepIndex, steps.length, speedMs]);

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [currentStep?.line]);

  // Keyboard shortcuts: Left/Right step, Space play/pause, Escape close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setStepIndex((i) => Math.min(Math.max(0, steps.length - 1), i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setStepIndex((i) => Math.max(0, i - 1));
      }
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, steps.length]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RunCode Fullscreen Code Visualizer"
      className="fixed inset-0 z-50 flex flex-col bg-slate-100 dark:bg-slate-950"
    >
      {/* Clean single top bar (zero stacked upsell clutter!) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Editor
          </button>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Code Visualizer</div>
            {trace?.modeLabel && (
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400">
                {trace.modeLabel}
              </div>
            )}
          </div>
        </div>

        {/* Centered Programiz-style controls + Step Scrubber */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            aria-label="Restart"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={stepIndex <= 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIndex >= steps.length - 1) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
            disabled={steps.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {isPlaying ? 'Pause' : 'Run all'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.min(Math.max(0, steps.length - 1), i + 1));
            }}
            disabled={stepIndex >= steps.length - 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right: Speed + Samples dropdown */}
        <div className="flex items-center gap-3">
          <label className="hidden items-center gap-1.5 text-[11px] text-slate-500 sm:flex dark:text-slate-400">
            Speed
            <input
              type="range"
              min={150}
              max={1500}
              step={50}
              value={1650 - speedMs}
              onChange={(e) => setSpeedMs(1650 - Number(e.target.value))}
              className="w-20 accent-blue-600"
            />
          </label>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <select
              aria-label="Load a visualizer sample"
              defaultValue=""
              onChange={(e) => {
                const picked = samples.find((s) => s.id === e.target.value);
                if (picked) onSelectSample(picked);
                e.currentTarget.value = '';
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="" disabled>
                Samples ▾
              </option>
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Step Scrubber Progress Bar */}
      {steps.length > 0 && (
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-1.5 dark:border-slate-800 dark:bg-slate-900/70">
          <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Step {stepIndex + 1} / {steps.length}
          </span>
          <input
            type="range"
            aria-label="Scrub through execution steps"
            min={0}
            max={Math.max(0, steps.length - 1)}
            value={stepIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
            className="h-1.5 flex-1 cursor-pointer accent-indigo-600"
          />
          <span className="font-mono text-[11px] text-slate-500">{progressPct}%</span>
        </div>
      )}

      {/* Main 3-Pane Workspace */}
      {isTracing ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          <p className="text-sm font-medium">Building flow of code...</p>
        </div>
      ) : trace?.error ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-lg rounded-xl border border-rose-500/30 bg-white p-6 text-center shadow-sm dark:bg-slate-900">
            <h2 className="text-base font-bold text-rose-600 dark:text-rose-400">
              Could not visualize this run
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{trace.error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Back to Editor
            </button>
          </div>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-12">
          {/* LEFT PANE: Highlighted Code + Explanation */}
          <div className="flex min-h-[260px] flex-col gap-3 overflow-hidden lg:col-span-5">
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                Code Execution
              </div>
              <div className="flex-1 overflow-auto py-2 font-mono text-xs leading-6">
                {lines.map((text, idx) => {
                  const lineNo = idx + 1;
                  const isActive = currentStep?.line === lineNo;
                  return (
                    <div
                      key={lineNo}
                      ref={isActive ? activeLineRef : undefined}
                      className={`flex gap-3 px-3 transition-colors duration-200 ${
                        isActive
                          ? 'border-l-4 border-indigo-500 bg-indigo-500/20 font-semibold text-slate-950 dark:text-white'
                          : 'border-l-4 border-transparent text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="w-6 shrink-0 select-none text-right text-slate-400">
                        {lineNo}
                      </span>
                      <span className="whitespace-pre">{text || ' '}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Explanation Card directly below Code (just like Programiz!) */}
            <div
              key={`exp-${stepIndex}`}
              className="rc-anim-step rounded-xl border border-indigo-500/25 bg-white p-4 shadow-sm dark:bg-slate-900"
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span>Explanation</span>
                {currentStep && <span>Line {currentStep.line}</span>}
              </div>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-100">
                {smartExplanation || 'Ready to step through your code.'}
              </p>
              {trace?.notice && (
                <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {trace.notice}
                </p>
              )}
            </div>
          </div>

          {/* RIGHT PANE: Output (top) + Visual Memory Graph Canvas (bottom) */}
          <div className="flex min-h-[320px] flex-col gap-3 overflow-hidden lg:col-span-7">
            <div className="flex h-36 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                Output
              </div>
              <pre
                key={`stdout-${currentStep?.stdout?.length ?? 0}`}
                className="rc-anim-step flex-1 overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300"
              >
                {currentStep?.stdout || 'Output will appear here as print statements run...'}
              </pre>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <MemoryGraphCanvas
                step={currentStep}
                prevStep={prevStep}
                stepIndex={stepIndex}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

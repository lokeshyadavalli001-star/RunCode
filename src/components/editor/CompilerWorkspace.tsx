'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { editor as MonacoEditorType } from 'monaco-editor';
import {
  Check,
  Copy,
  Database,
  Download,
  Eye,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Square,
  Wand2,
} from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { LANGUAGES, getLanguageConfig, isSupportedLanguage } from '@/lib/languages';
import { executeSqlQuery, explainSqlQuery, resetSqlDatabase } from '@/lib/sql/sql-engine';
import { buildCodeFlowTrace } from '@/lib/tracer/flow-tracer';
import { traceJavaScriptInWorker } from '@/lib/tracer/js-tracer';
import type { VisualizerSample } from '@/lib/tracer/samples';
import type { TraceResult } from '@/lib/tracer/types';
import {
  clearCode,
  decodeSharedPayload,
  encodeSharedPayload,
  loadCode,
  loadStdin,
  saveCode,
  saveStdin,
} from '@/lib/storage/persistence';
import type { ExecutionResult, SupportedLanguage } from '@/types/compiler';
import { CodeTracePanel } from './CodeTracePanel';
import { MonacoEditorWrapper } from './MonacoEditorWrapper';
import { OutputPanel } from './OutputPanel';
import { VisualizerOverlay } from './VisualizerOverlay';

interface CompilerWorkspaceProps {
  initialLanguage?: SupportedLanguage;
  lockLanguage?: boolean;
  compact?: boolean;
}

export function CompilerWorkspace({
  initialLanguage = 'python',
  lockLanguage = false,
  compact = false,
}: CompilerWorkspaceProps) {
  const { theme } = useTheme();
  const [language, setLanguage] = useState<SupportedLanguage>(initialLanguage);
  const langConfig = getLanguageConfig(language) ?? LANGUAGES[0];

  const [code, setCode] = useState<string>(langConfig.defaultCode);
  const [stdin, setStdin] = useState<string>(langConfig.sampleStdin);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'output'>('editor');
  const [ioTab, setIoTab] = useState<'output' | 'input' | 'visualize'>('output');
  const [traceResult, setTraceResult] = useState<TraceResult | null>(null);
  const [isTracing, setIsTracing] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [splitPercent, setSplitPercent] = useState(58);
  const [dbResetNotice, setDbResetNotice] = useState(false);

  const editorRef = useRef<MonacoEditorType.IStandaloneCodeEditor | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  // Hydrate shared link hash or localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#code=')) {
      const encoded = window.location.hash.slice('#code='.length);
      const payload = decodeSharedPayload(encoded);
      if (payload && isSupportedLanguage(payload.language)) {
        const targetLang = lockLanguage ? initialLanguage : payload.language;
        setLanguage(targetLang);
        setCode(payload.code);
        if (payload.stdin !== undefined) setStdin(payload.stdin);
        return;
      }
    }

    const saved = loadCode(initialLanguage);
    const savedIn = loadStdin(initialLanguage);
    const cfg = getLanguageConfig(initialLanguage);
    if (cfg) {
      setCode(saved !== null ? saved : cfg.defaultCode);
      setStdin(savedIn !== null ? savedIn : cfg.sampleStdin);
    }
  }, [initialLanguage, lockLanguage]);

  // Persist code & stdin locally whenever edited
  useEffect(() => {
    saveCode(language, code);
  }, [language, code]);

  useEffect(() => {
    saveStdin(language, stdin);
  }, [language, stdin]);

  // Drag handle for resizable desktop split
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(78, Math.max(30, pct)));
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    const cfg = getLanguageConfig(nextLang);
    if (!cfg) return;
    setLanguage(nextLang);
    const saved = loadCode(nextLang);
    const savedIn = loadStdin(nextLang);
    setCode(saved !== null ? saved : cfg.defaultCode);
    setStdin(savedIn !== null ? savedIn : cfg.sampleStdin);
    setResult(null);
    setTraceResult(null);
    setActiveLine(null);
    setIoTab('output');
  };

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setMobileTab('output');
    setIoTab('output');
    setResult(null);

    if (langConfig.executionMode === 'browser_sql') {
      const sqlResult = await executeSqlQuery(code);
      setResult(sqlResult);
      setIsRunning(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, stdin }),
        signal: controller.signal,
      });

      const data = (await response.json()) as ExecutionResult;
      setResult(data);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setResult({
          status: 'error',
          stdout: '',
          stderr: '',
          message: 'Execution stopped by user.',
        });
      } else {
        setResult({
          status: 'error',
          stdout: '',
          stderr: '',
          message: 'Network error while sending code. Please try again.',
        });
      }
    } finally {
      abortRef.current = null;
      setIsRunning(false);
    }
  }, [code, isRunning, langConfig.executionMode, language, stdin]);

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const runTraceFor = useCallback(
    async (targetLang: SupportedLanguage, targetCode: string, targetStdin: string) => {
      setIsTracing(true);
      setOverlayOpen(true);
      setTraceResult(null);
      setActiveLine(null);

      try {
        if (targetLang === 'javascript') {
          const res = await traceJavaScriptInWorker(targetCode);
          setTraceResult(res);
        } else if (targetLang === 'sql') {
          const res = await explainSqlQuery(targetCode);
          setTraceResult(res);
        } else if (targetLang === 'python') {
          const response = await fetch('/api/trace', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language: 'python', code: targetCode, stdin: targetStdin }),
          });
          const data = (await response.json()) as TraceResult;
          setTraceResult(data);
        } else {
          const res = buildCodeFlowTrace(targetLang, targetCode, result?.stdout ?? '');
          setTraceResult(res);
        }
      } catch {
        setTraceResult({
          mode: 'static_flow',
          modeLabel: 'Code Visualizer',
          language: targetLang,
          steps: [],
          truncated: false,
          error: 'Could not generate trace. Check your code and try again.',
        });
      } finally {
        setIsTracing(false);
      }
    },
    [result?.stdout],
  );

  const handleVisualize = useCallback(async () => {
    if (isTracing) return;
    await runTraceFor(language, code, stdin);
  }, [code, isTracing, language, runTraceFor, stdin]);

  const handleSelectSample = useCallback(
    async (sample: VisualizerSample) => {
      setLanguage(sample.language);
      setCode(sample.code);
      const nextStdin = sample.stdin ?? '';
      setStdin(nextStdin);
      setResult(null);
      await runTraceFor(sample.language, sample.code, nextStdin);
    },
    [runTraceFor],
  );

  const handleReset = () => {
    clearCode(language);
    setCode(langConfig.defaultCode);
    setStdin(langConfig.sampleStdin);
    setResult(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = langConfig.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const encoded = encodeSharedPayload({ language, code, stdin });
    const shareUrl = `${window.location.origin}${window.location.pathname}#code=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      window.location.hash = `code=${encoded}`;
    }
  };

  const handleFormat = () => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  };

  const handleResetSql = async () => {
    await resetSqlDatabase();
    setDbResetNotice(true);
    setResult({
      status: 'accepted',
      stdout: 'SQLite database reset to default sample tables (students, employees, orders).',
      stderr: '',
    });
    setTimeout(() => setDbResetNotice(false), 2000);
  };

  const heightClass = compact ? 'h-[480px]' : 'h-[calc(100vh-12rem)] min-h-[540px] max-h-[820px]';

  return (
    <section
      aria-label={`${langConfig.name} code compiler`}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center gap-2">
          {lockLanguage ? (
            <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              {langConfig.filename}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                {langConfig.runtimeLabel}
              </span>
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <label htmlFor="language-select" className="sr-only">
                Select programming language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name} ({lang.runtimeLabel})
                  </option>
                ))}
              </select>
            </div>
          )}

          {isRunning ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-700"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Run
            </button>
          )}

          <button
            type="button"
            onClick={handleVisualize}
            disabled={isTracing}
            title="Step through your code line by line"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Visualize
          </button>

          {langConfig.executionMode === 'browser_sql' && (
            <button
              type="button"
              onClick={handleResetSql}
              title="Reset sample SQLite tables"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Database className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              {dbResetNotice ? 'DB Reset!' : 'Reset DB'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(11, s - 1))}
            aria-label="Decrease font size"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {fontSize}
          </span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(22, s + 1))}
            aria-label="Increase font size"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={handleFormat}
            title="Format code"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Format</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title={`Download ${langConfig.filename}`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            title="Copy shareable link (stored in URL hash)"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {shared ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{shared ? 'Link Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset code to starter template"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Mobile view switcher */}
      <div className="flex border-b border-slate-200 bg-slate-50 lg:hidden dark:border-slate-800 dark:bg-slate-950/40">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 py-2 text-xs font-semibold uppercase tracking-wider ${
            mobileTab === 'editor'
              ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('output')}
          className={`flex-1 py-2 text-xs font-semibold uppercase tracking-wider ${
            mobileTab === 'output'
              ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Output / Input
        </button>
      </div>

      {/* Main split workspace */}
      <div ref={containerRef} className={`flex flex-col lg:flex-row ${heightClass}`}>
        {/* Editor Pane */}
        <div
          className={`flex h-full min-w-0 flex-col lg:flex ${
            mobileTab === 'editor' ? 'flex' : 'hidden'
          }`}
          style={{ width: undefined, flexBasis: `${splitPercent}%` }}
        >
          <div className="h-full min-h-[260px] flex-1">
            <MonacoEditorWrapper
              language={langConfig.monacoLanguage}
              value={code}
              theme={theme}
              fontSize={fontSize}
              activeLine={activeLine}
              onChange={setCode}
              onRunShortcut={handleRun}
              onMount={(ed) => {
                editorRef.current = ed;
              }}
            />
          </div>
        </div>

        {/* Resizable divider (desktop only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and output panels"
          onMouseDown={() => {
            draggingRef.current = true;
          }}
          className="hidden w-1.5 cursor-col-resize bg-slate-200 transition-colors hover:bg-blue-500 lg:block dark:bg-slate-800 dark:hover:bg-blue-500"
        />

        {/* Output + Stdin Pane */}
        <div
          className={`flex h-full min-w-0 flex-1 flex-col border-t border-slate-200 lg:flex lg:border-t-0 dark:border-slate-800 ${
            mobileTab === 'output' ? 'flex' : 'hidden'
          }`}
        >
          <div className="flex border-b border-slate-200 bg-slate-50/70 px-2 dark:border-slate-800 dark:bg-slate-950/40">
            <button
              type="button"
              onClick={() => setIoTab('output')}
              className={`px-3 py-2 text-xs font-semibold ${
                ioTab === 'output'
                  ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Output
            </button>
            {langConfig.supportsStdin && (
              <button
                type="button"
                onClick={() => setIoTab('input')}
                className={`px-3 py-2 text-xs font-semibold ${
                  ioTab === 'input'
                    ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Input (stdin)
              </button>
            )}
            <button
              type="button"
              onClick={() => setIoTab('visualize')}
              className={`px-3 py-2 text-xs font-semibold ${
                ioTab === 'visualize'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Visualize
            </button>
          </div>

          {ioTab === 'visualize' ? (
            <CodeTracePanel
              trace={traceResult}
              isTracing={isTracing}
              onActiveLineChange={setActiveLine}
              onClose={() => {
                setActiveLine(null);
                setIoTab('output');
              }}
            />
          ) : langConfig.supportsStdin && ioTab === 'input' ? (
            <div className="flex flex-1 flex-col p-3">
              <label
                htmlFor="stdin-input"
                className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Provide standard input passed to your program before execution:
              </label>
              <textarea
                id="stdin-input"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter program input lines here..."
                className="flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          ) : (
            <OutputPanel
              result={result}
              isRunning={isRunning}
              onClear={() => setResult(null)}
            />
          )}
        </div>
      </div>

      {/* Subtle status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
        <span>
          {langConfig.executionMode === 'browser_sql'
            ? 'Local SQLite 3 (WASM) — runs privately in your browser'
            : `Runtime: ${langConfig.runtimeLabel} • Auto-saved locally`}
        </span>
        <span>Shortcut: Ctrl+Enter / Cmd+Enter to run</span>
      </div>

      {/* Fullscreen Programiz-inspired 3-pane Visualizer Mode */}
      <VisualizerOverlay
        open={overlayOpen}
        language={language}
        code={code}
        trace={traceResult}
        isTracing={isTracing}
        onSelectSample={handleSelectSample}
        onClose={() => {
          setOverlayOpen(false);
          setActiveLine(null);
        }}
      />
    </section>
  );
}

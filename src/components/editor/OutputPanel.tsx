'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { ExecutionResult } from '@/types/compiler';

interface OutputPanelProps {
  result: ExecutionResult | null;
  isRunning: boolean;
  onClear: () => void;
}

function StatusBadge({ status }: { status: ExecutionResult['status'] }) {
  switch (status) {
    case 'accepted':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Success
        </span>
      );
    case 'compile_error':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          Compile Error
        </span>
      );
    case 'runtime_error':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Runtime Error
        </span>
      );
    case 'timeout':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-medium text-orange-700 dark:text-orange-400">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Timeout
        </span>
      );
    case 'rate_limited':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          Rate Limited
        </span>
      );
    case 'unconfigured':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-400">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          API Key Needed
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Error
        </span>
      );
  }
}

export function OutputPanel({ result, isRunning, onClear }: OutputPanelProps) {
  return (
    <div className="flex h-full min-h-[200px] flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Output
          </span>
          {isRunning && (
            <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Running...
            </span>
          )}
          {!isRunning && result && <StatusBadge status={result.status} />}
          {!isRunning && result?.executionTimeMs !== undefined && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {result.executionTimeMs} ms
            </span>
          )}
          {!isRunning && result?.memoryKb !== undefined && result.memoryKb > 0 && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {result.memoryKb >= 1024
                ? `${(result.memoryKb / 1024).toFixed(1)} MB`
                : `${result.memoryKb} KB`}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          title="Clear output"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      <div className="flex-1 overflow-auto p-3 font-mono text-sm">
        {isRunning && (
          <p className="text-slate-500 dark:text-slate-400">Executing your program...</p>
        )}

        {!isRunning && !result && (
          <p className="text-slate-400 dark:text-slate-500">
            Click <strong className="font-semibold text-slate-600 dark:text-slate-300">Run</strong>{' '}
            (or press <kbd className="rounded border border-slate-300 px-1 py-0.5 text-xs dark:border-slate-700">Ctrl</kbd>+
            <kbd className="rounded border border-slate-300 px-1 py-0.5 text-xs dark:border-slate-700">Enter</kbd>)
            to execute your code.
          </p>
        )}

        {!isRunning && result && (
          <div className="space-y-3">
            {result.message && (
              <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-3 font-sans text-xs leading-relaxed text-blue-800 dark:text-blue-200">
                {result.message}
              </div>
            )}

            {result.compileOutput && (
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Compiler Output
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-lg bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                  {result.compileOutput}
                </pre>
              </div>
            )}

            {result.stdout && (
              <pre className="whitespace-pre-wrap break-words text-slate-900 dark:text-slate-100">
                {result.stdout}
              </pre>
            )}

            {result.stderr && (
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Errors / stderr
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-lg bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200">
                  {result.stderr}
                </pre>
              </div>
            )}

            {result.sqlTables && result.sqlTables.length > 0 && (
              <div className="space-y-4 font-sans">
                {result.sqlTables.map((table, idx) => (
                  <div
                    key={idx}
                    className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                        <tr>
                          {table.columns.map((col, cIdx) => (
                            <th key={cIdx} className="whitespace-nowrap px-3 py-2 font-semibold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {table.values.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="bg-white hover:bg-slate-50 dark:bg-slate-900/50 dark:hover:bg-slate-800/40"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="whitespace-nowrap px-3 py-2 font-mono text-slate-700 dark:text-slate-300"
                              >
                                {cell === null ? (
                                  <span className="italic text-slate-400">NULL</span>
                                ) : cell instanceof Uint8Array ? (
                                  `<BLOB ${cell.length}B>`
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      {table.values.length} row{table.values.length === 1 ? '' : 's'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {result.truncated && (
              <p className="font-sans text-xs text-amber-600 dark:text-amber-400">
                Output was truncated because it exceeded the display limit.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

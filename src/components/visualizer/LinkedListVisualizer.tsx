'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

export function LinkedListVisualizer() {
  const [nodes, setNodes] = useState<string[]>(['10', '20', '30', '40']);
  const [input, setInput] = useState('50');
  const [highlight, setHighlight] = useState<number | null>(null);
  const [log, setLog] = useState('Singly linked list initialized. HEAD points to the first node.');

  const append = () => {
    const val = input.trim();
    if (!val || nodes.length >= 9) return;
    const next = [...nodes, val];
    setNodes(next);
    setHighlight(next.length - 1);
    setLog(`Appended node (${val}) at tail. Previous tail's next pointer now references ${val}.`);
  };

  const prepend = () => {
    const val = input.trim();
    if (!val || nodes.length >= 9) return;
    setNodes([val, ...nodes]);
    setHighlight(0);
    setLog(`Inserted node (${val}) at HEAD. Its next pointer references the former head.`);
  };

  const removeHead = () => {
    if (nodes.length === 0) return;
    const removed = nodes[0];
    setNodes(nodes.slice(1));
    setHighlight(null);
    setLog(`Removed HEAD node (${removed}). HEAD moved to the next node.`);
  };

  const removeTail = () => {
    if (nodes.length === 0) return;
    const removed = nodes[nodes.length - 1];
    setNodes(nodes.slice(0, -1));
    setHighlight(null);
    setLog(`Removed tail node (${removed}). New tail points to NULL.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <label htmlFor="ll-val" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Node Value
          </label>
          <input
            id="ll-val"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button type="button" onClick={prepend} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Insert Head
        </button>
        <button type="button" onClick={append} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Insert Tail
        </button>
        <button type="button" onClick={removeHead} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
          Delete Head
        </button>
        <button type="button" onClick={removeTail} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
          Delete Tail
        </button>
      </div>

      <div className="flex min-h-[170px] flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        {nodes.length === 0 ? (
          <span className="font-mono text-sm text-slate-400">HEAD → NULL (Empty List)</span>
        ) : (
          nodes.map((val, idx) => (
            <div key={`${val}-${idx}`} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <span className="h-4 text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                  {idx === 0 ? 'HEAD' : idx === nodes.length - 1 ? 'TAIL' : ''}
                </span>
                <div
                  className={`rc-anim-pop flex overflow-hidden rounded-lg border-2 transition-all duration-300 ${
                    highlight === idx
                      ? 'border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-500/20'
                      : 'border-blue-500/40 bg-blue-500/10'
                  }`}
                >
                  <span className="px-4 py-3 font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {val}
                  </span>
                  <span className="flex items-center border-l border-slate-300/60 px-2 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    next
                  </span>
                </div>
              </div>
              <ArrowRight className="mt-4 h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
          ))
        )}
        {nodes.length > 0 && (
          <span className="mt-4 rounded-md border border-dashed border-slate-300 px-3 py-2 font-mono text-xs text-slate-500 dark:border-slate-700">
            NULL
          </span>
        )}
      </div>

      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm font-medium text-slate-800 dark:text-slate-100">
        {log}
      </div>
    </div>
  );
}

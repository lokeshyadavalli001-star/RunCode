'use client';

import { useState } from 'react';

export function ArrayVisualizer() {
  const [items, setItems] = useState<string[]>(['10', '20', '30', '40', '50']);
  const [valueInput, setValueInput] = useState('60');
  const [indexInput, setIndexInput] = useState('2');
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);
  const [log, setLog] = useState('Array initialized with 5 elements (contiguous indices 0..4).');

  const handleInsert = () => {
    const val = valueInput.trim();
    if (!val || items.length >= 12) return;
    const idx = Math.max(0, Math.min(items.length, Number(indexInput) || items.length));
    const next = [...items];
    next.splice(idx, 0, val);
    setItems(next);
    setHighlightIdx(idx);
    setLog(`Inserted "${val}" at index ${idx}. Elements to the right shifted by +1.`);
  };

  const handleDelete = () => {
    if (items.length === 0) return;
    const idx = Math.max(0, Math.min(items.length - 1, Number(indexInput) || 0));
    const removed = items[idx];
    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    setHighlightIdx(null);
    setLog(`Deleted "${removed}" from index ${idx}. Remaining elements shifted left.`);
  };

  const handleReverse = () => {
    setItems([...items].reverse());
    setHighlightIdx(null);
    setLog('Reversed array in-place using two-pointer swaps.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <label htmlFor="arr-val" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Value / Char
          </label>
          <input
            id="arr-val"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="arr-idx" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Index
          </label>
          <input
            id="arr-idx"
            type="number"
            min={0}
            value={indexInput}
            onChange={(e) => setIndexInput(e.target.value)}
            className="w-20 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button type="button" onClick={handleInsert} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Insert
        </button>
        <button type="button" onClick={handleDelete} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
          Delete
        </button>
        <button type="button" onClick={handleReverse} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
          Reverse
        </button>
        <button
          type="button"
          onClick={() => {
            setItems(['R', 'U', 'N', 'C', 'O', 'D', 'E']);
            setHighlightIdx(null);
            setLog('Loaded string characters "RUNCODE" as a character array.');
          }}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Load String
        </button>
      </div>

      <div className="flex min-h-[160px] flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        {items.length === 0 ? (
          <p className="text-sm text-slate-400">Array is empty. Insert a value above.</p>
        ) : (
          items.map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex flex-col items-center gap-1.5">
              <div
                className={`rc-anim-pop flex h-14 min-w-14 items-center justify-center rounded-xl border-2 px-3 font-mono text-base font-bold transition-all duration-300 ${
                  highlightIdx === idx
                    ? 'scale-105 border-emerald-500 bg-emerald-500/20 text-emerald-700 shadow-md shadow-emerald-500/20 dark:text-emerald-300'
                    : 'border-blue-500/40 bg-blue-500/10 text-slate-900 dark:text-white'
                }`}
              >
                {item}
              </div>
              <span className="font-mono text-[11px] text-slate-400">[{idx}]</span>
            </div>
          ))
        )}
      </div>

      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm font-medium text-slate-800 dark:text-slate-100">
        {log}
      </div>
    </div>
  );
}

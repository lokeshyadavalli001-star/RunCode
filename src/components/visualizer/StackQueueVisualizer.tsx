'use client';

import { useState } from 'react';

export function StackQueueVisualizer({ mode }: { mode: 'stack' | 'queue' }) {
  const [items, setItems] = useState<string[]>(['A', 'B', 'C']);
  const [input, setInput] = useState('D');
  const [log, setLog] = useState(
    mode === 'stack'
      ? 'Stack (LIFO): Last In, First Out. Top is at the right/top.'
      : 'Queue (FIFO): First In, First Out. Enqueue at rear, dequeue from front.',
  );

  const pushOrEnqueue = () => {
    const val = input.trim();
    if (!val || items.length >= 10) return;
    setItems([...items, val]);
    setLog(
      mode === 'stack'
        ? `Pushed "${val}" onto TOP of the stack (size = ${items.length + 1}).`
        : `Enqueued "${val}" at REAR of the queue (size = ${items.length + 1}).`,
    );
  };

  const popOrDequeue = () => {
    if (items.length === 0) {
      setLog(mode === 'stack' ? 'Stack underflow — stack is empty.' : 'Queue underflow — queue is empty.');
      return;
    }
    if (mode === 'stack') {
      const removed = items[items.length - 1];
      setItems(items.slice(0, -1));
      setLog(`Popped "${removed}" from TOP of the stack.`);
    } else {
      const removed = items[0];
      setItems(items.slice(1));
      setLog(`Dequeued "${removed}" from FRONT of the queue.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <label htmlFor="sq-val" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Value
          </label>
          <input
            id="sq-val"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button type="button" onClick={pushOrEnqueue} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          {mode === 'stack' ? 'Push' : 'Enqueue'}
        </button>
        <button type="button" onClick={popOrDequeue} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
          {mode === 'stack' ? 'Pop' : 'Dequeue'}
        </button>
        <button
          type="button"
          onClick={() => {
            setItems([]);
            setLog(mode === 'stack' ? 'Stack cleared.' : 'Queue cleared.');
          }}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Clear
        </button>
      </div>

      {mode === 'stack' ? (
        <div className="flex min-h-[260px] flex-col-reverse items-center justify-start gap-2 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          {items.length === 0 ? (
            <p className="my-auto text-sm text-slate-400">Stack is empty.</p>
          ) : (
            items.map((item, idx) => {
              const isTop = idx === items.length - 1;
              return (
                <div
                  key={`${item}-${idx}`}
                  className={`rc-anim-pop flex w-44 items-center justify-between rounded-lg border-2 px-4 py-2.5 font-mono text-sm font-bold transition-all duration-300 ${
                    isTop
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 shadow-md shadow-emerald-500/20 dark:text-emerald-300'
                      : 'border-blue-500/40 bg-blue-500/10 text-slate-900 dark:text-white'
                  }`}
                >
                  <span>{item}</span>
                  {isTop && <span className="text-[10px] font-bold uppercase">← TOP</span>}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="flex min-h-[170px] flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">Queue is empty.</p>
          ) : (
            items.map((item, idx) => {
              const isFront = idx === 0;
              const isRear = idx === items.length - 1;
              return (
                <div key={`${item}-${idx}`} className="flex flex-col items-center gap-1">
                  <span className="h-4 text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                    {isFront && isRear ? 'FRONT / REAR' : isFront ? 'FRONT' : isRear ? 'REAR' : ''}
                  </span>
                  <div
                    className={`rc-anim-pop flex h-14 min-w-14 items-center justify-center rounded-xl border-2 px-3 font-mono text-base font-bold transition-all duration-300 ${
                      isFront
                        ? 'border-rose-500 bg-rose-500/15 text-rose-700 shadow-md shadow-rose-500/20 dark:text-rose-300'
                        : isRear
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 shadow-md shadow-emerald-500/20 dark:text-emerald-300'
                          : 'border-blue-500/40 bg-blue-500/10 text-slate-900 dark:text-white'
                    }`}
                  >
                    {item}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm font-medium text-slate-800 dark:text-slate-100">
        {log}
      </div>
    </div>
  );
}

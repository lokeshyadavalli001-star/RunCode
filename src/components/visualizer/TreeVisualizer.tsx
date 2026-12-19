'use client';

import { useState } from 'react';

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

function insertBst(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  if (val > root.val) return { ...root, right: insertBst(root.right, val) };
  return root;
}

function buildBst(values: number[]): BstNode | null {
  return values.reduce<BstNode | null>((acc, v) => insertBst(acc, v), null);
}

function inorder(node: BstNode | null, out: number[] = []): number[] {
  if (!node) return out;
  inorder(node.left, out);
  out.push(node.val);
  inorder(node.right, out);
  return out;
}

function TreeNodeView({
  node,
  highlighted,
}: {
  node: BstNode | null;
  highlighted: number | null;
}) {
  if (!node) return null;
  return (
    <div className="flex flex-col items-center">
      <div
        className={`rc-anim-pop flex h-11 w-11 items-center justify-center rounded-full border-2 font-mono text-sm font-bold transition-all duration-300 ${
          highlighted === node.val
            ? 'rc-anim-found border-emerald-500 bg-emerald-500/20 text-emerald-700 shadow-lg shadow-emerald-500/25 dark:text-emerald-300'
            : 'border-blue-500/60 bg-blue-500/10 text-slate-900 dark:text-white'
        }`}
      >
        {node.val}
      </div>
      {(node.left || node.right) && (
        <div className="mt-4 flex gap-6 border-t border-slate-300/60 pt-3 dark:border-slate-700">
          <div className="min-w-[44px]">
            <TreeNodeView node={node.left} highlighted={highlighted} />
          </div>
          <div className="min-w-[44px]">
            <TreeNodeView node={node.right} highlighted={highlighted} />
          </div>
        </div>
      )}
    </div>
  );
}

export function TreeVisualizer() {
  const [values, setValues] = useState<number[]>([50, 30, 70, 20, 40, 60, 80]);
  const [input, setInput] = useState('35');
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [log, setLog] = useState('Binary Search Tree (BST): left child < parent < right child.');

  const root = buildBst(values);

  const handleInsert = () => {
    const num = Number(input);
    if (!Number.isFinite(num) || values.length >= 15) return;
    if (values.includes(num)) {
      setHighlighted(num);
      setLog(`Value ${num} already exists in the BST.`);
      return;
    }
    setValues([...values, num]);
    setHighlighted(num);
    setLog(`Inserted ${num} following BST ordering property.`);
  };

  const handleSearch = () => {
    const num = Number(input);
    if (!Number.isFinite(num)) return;
    let cur = root;
    const path: number[] = [];
    while (cur) {
      path.push(cur.val);
      if (num === cur.val) {
        setHighlighted(num);
        setLog(`Found ${num}! Path visited: ${path.join(' → ')}.`);
        return;
      }
      cur = num < cur.val ? cur.left : cur.right;
    }
    setHighlighted(null);
    setLog(`${num} not found. Path visited: ${path.join(' → ')} → NULL.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <label htmlFor="bst-val" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Node Value
          </label>
          <input
            id="bst-val"
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button type="button" onClick={handleInsert} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Insert Node
        </button>
        <button type="button" onClick={handleSearch} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
          Search
        </button>
        <button
          type="button"
          onClick={() => {
            setValues([50, 30, 70, 20, 40, 60, 80]);
            setHighlighted(null);
            setLog('BST reset to default balanced sample.');
          }}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Reset Tree
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex min-w-[420px] justify-center">
          <TreeNodeView node={root} highlighted={highlighted} />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm font-medium text-slate-800 dark:text-slate-100">
          {log}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          <div className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            In-Order Traversal (Sorted)
          </div>
          [{inorder(root).join(', ')}]
        </div>
      </div>
    </div>
  );
}

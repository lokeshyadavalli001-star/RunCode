'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GripHorizontal, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { HeapObject, TraceStep } from '@/lib/tracer/types';

interface MemoryGraphCanvasProps {
  step: TraceStep | null;
  prevStep: TraceStep | null;
  stepIndex: number;
}

interface ArrowEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  dashed: boolean;
}

interface Offset {
  x: number;
  y: number;
}

function kindBadgeStyle(kind: HeapObject['kind']): string {
  switch (kind) {
    case 'class':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300';
    case 'instance':
      return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300';
    case 'list':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
    case 'dict':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
    default:
      return 'bg-slate-500/15 text-slate-600 dark:text-slate-300';
  }
}

/**
 * Interactive, draggable Programiz-style OOP Memory Graph Canvas.
 * - Drag any card by its header (or drag background to pan).
 * - Arrows stay persistently locked to live DOM positions via ResizeObserver
 *   + safe mount/unmount ref callbacks (never cleared prematurely).
 */
export function MemoryGraphCanvas({ step, prevStep, stepIndex }: MemoryGraphCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [arrows, setArrows] = useState<ArrowEdge[]>([]);
  const [cardOffsets, setCardOffsets] = useState<Record<string, Offset>>({});
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sourceRefs = useRef<Map<string, HTMLElement>>(new Map());
  const targetRefs = useRef<Map<string, HTMLElement>>(new Map());

  const dragStartRef = useRef<{
    cardId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const panStartRef = useRef<{
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);

  const hasStructuredHeap = Boolean(step?.objects && step.objects.length > 0);
  const entries = step ? Object.entries(step.locals) : [];
  const classObjects = (step?.objects ?? []).filter((o) => o.kind === 'class');
  const instanceObjects = (step?.objects ?? []).filter((o) => o.kind !== 'class');

  const setSourceRef = useCallback((key: string, el: HTMLElement | null) => {
    if (el) sourceRefs.current.set(key, el);
    else sourceRefs.current.delete(key);
  }, []);

  const setTargetRef = useCallback((key: string, el: HTMLElement | null) => {
    if (el) targetRefs.current.set(key, el);
    else targetRefs.current.delete(key);
  }, []);

  const computeArrows = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !step) {
      setArrows([]);
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const invZoom = zoom > 0 ? 1 / zoom : 1;
    const edges: ArrowEdge[] = [];

    // Variable -> Heap Object arrows
    if (step.localRefs) {
      for (const [varName, refId] of Object.entries(step.localRefs)) {
        const src = sourceRefs.current.get(`var:${varName}`);
        const dst = targetRefs.current.get(refId);
        if (!src || !dst) continue;
        const sr = src.getBoundingClientRect();
        const dr = dst.getBoundingClientRect();
        edges.push({
          id: `var:${varName}->${refId}`,
          x1: (sr.right - stageRect.left) * invZoom,
          y1: (sr.top + sr.height / 2 - stageRect.top) * invZoom,
          x2: (dr.left - stageRect.left) * invZoom,
          y2: (dr.top + 18 - stageRect.top) * invZoom,
          color: '#3b82f6',
          dashed: Boolean(prevStep?.localRefs?.[varName] !== refId),
        });
      }
    }

    // Heap Object field -> Heap Object arrows
    for (const obj of step.objects ?? []) {
      for (const field of obj.fields) {
        if (!field.refId) continue;
        const src = sourceRefs.current.get(`obj:${obj.id}:${field.key}`);
        const dst = targetRefs.current.get(field.refId);
        if (!src || !dst) continue;
        const sr = src.getBoundingClientRect();
        const dr = dst.getBoundingClientRect();
        const dstCenterX = dr.left + dr.width / 2;
        const srcCenterX = sr.left + sr.width / 2;
        const targetIsLeft = dstCenterX < srcCenterX - 40;
        const isSameColumn = Math.abs(dr.left - sr.left) < 100;

        edges.push({
          id: `obj:${obj.id}.${field.key}->${field.refId}`,
          x1: ((targetIsLeft ? sr.left : sr.right) - stageRect.left) * invZoom,
          y1: (sr.top + sr.height / 2 - stageRect.top) * invZoom,
          x2: ((isSameColumn || targetIsLeft ? dr.right : dr.left) - stageRect.left) * invZoom,
          y2: (dr.top + 22 - stageRect.top) * invZoom,
          color: '#818cf8',
          dashed: false,
        });
      }
    }

    setArrows(edges);
  }, [step, prevStep, zoom]);

  // Recompute arrows on layout changes, drag, zoom, step change, and after pop-in settles
  useLayoutEffect(() => {
    const raf = requestAnimationFrame(computeArrows);
    const settleTimer = setTimeout(computeArrows, 360);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
    };
  }, [computeArrows, cardOffsets, stepIndex]);

  // Keep arrows locked on window/container resize
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => computeArrows());
    ro.observe(stage);
    window.addEventListener('resize', computeArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeArrows);
    };
  }, [computeArrows]);

  // Global pointer handlers for card drag + canvas pan
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (dragStartRef.current) {
        const d = dragStartRef.current;
        const dx = (e.clientX - d.startX) / zoom;
        const dy = (e.clientY - d.startY) / zoom;
        setCardOffsets((prev) => ({
          ...prev,
          [d.cardId]: { x: d.origX + dx, y: d.origY + dy },
        }));
      } else if (panStartRef.current && scrollRef.current) {
        const p = panStartRef.current;
        scrollRef.current.scrollLeft = p.scrollLeft - (e.clientX - p.startX);
        scrollRef.current.scrollTop = p.scrollTop - (e.clientY - p.startY);
      }
    };

    const onPointerUp = () => {
      if (dragStartRef.current) {
        dragStartRef.current = null;
        setDraggingCardId(null);
      }
      if (panStartRef.current) {
        panStartRef.current = null;
        setIsPanning(false);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [zoom]);

  const startCardDrag = (cardId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    const orig = cardOffsets[cardId] ?? { x: 0, y: 0 };
    dragStartRef.current = {
      cardId,
      startX: e.clientX,
      startY: e.clientY,
      origX: orig.x,
      origY: orig.y,
    };
    setDraggingCardId(cardId);
  };

  const startCanvasPan = (e: React.PointerEvent) => {
    if (!scrollRef.current) return;
    if (e.target !== scrollRef.current && e.target !== stageRef.current) return;
    panStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: scrollRef.current.scrollLeft,
      scrollTop: scrollRef.current.scrollTop,
    };
    setIsPanning(true);
  };

  const cardTransform = (cardId: string): React.CSSProperties => {
    const off = cardOffsets[cardId];
    return off ? { transform: `translate3d(${off.x}px, ${off.y}px, 0)` } : {};
  };

  const hasDraggedCards = Object.keys(cardOffsets).length > 0;

  if (!step) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-400">
        No memory snapshot yet.
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-950/50">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Memory {hasStructuredHeap ? '• Live Object Graph' : '• Variables & State'}
          </span>
          <span className="hidden text-[10px] text-slate-400 sm:inline">
            Drag cards or canvas
          </span>
        </div>

        <div className="flex items-center gap-1">
          {hasDraggedCards && (
            <button
              type="button"
              onClick={() => setCardOffsets({})}
              title="Reset card positions"
              className="mr-1 inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Layout
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
            aria-label="Zoom out memory graph"
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            aria-label="Zoom in memory graph"
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom to 100%"
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable + pannable dotted canvas */}
      <div
        ref={scrollRef}
        onPointerDown={startCanvasPan}
        className={`flex-1 select-none overflow-auto p-6 ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.24) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {entries.length === 0 && !hasStructuredHeap && step.stack.length === 0 ? (
          <div className="flex h-full min-h-[160px] items-center justify-center text-xs text-slate-400">
            Classes, variables, and objects will appear here as your code executes.
          </div>
        ) : (
          <div
            ref={stageRef}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
            className="relative flex min-h-[300px] min-w-max items-start gap-12 pb-16 pr-20 transition-transform duration-150"
          >
            {/* Persistent SVG Arrow Overlay */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            >
              <defs>
                <marker
                  id="rc-arrow-blue"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#3b82f6" />
                </marker>
                <marker
                  id="rc-arrow-indigo"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#818cf8" />
                </marker>
              </defs>
              {arrows.map((edge) => {
                const dx = Math.abs(edge.x2 - edge.x1);
                const curve = Math.max(36, dx * 0.42);
                const isSameSide = Math.abs(edge.x2 - edge.x1) < 28;
                const d = isSameSide
                  ? `M ${edge.x1} ${edge.y1} C ${edge.x1 + 52} ${edge.y1}, ${edge.x2 + 52} ${edge.y2}, ${edge.x2} ${edge.y2}`
                  : edge.x2 < edge.x1
                    ? `M ${edge.x1} ${edge.y1} C ${edge.x1 - curve} ${edge.y1}, ${edge.x2 + curve} ${edge.y2}, ${edge.x2} ${edge.y2}`
                    : `M ${edge.x1} ${edge.y1} C ${edge.x1 + curve} ${edge.y1}, ${edge.x2 - curve} ${edge.y2}, ${edge.x2} ${edge.y2}`;
                return (
                  <g key={edge.id}>
                    <circle cx={edge.x1} cy={edge.y1} r="3.5" fill={edge.color} />
                    <path
                      d={d}
                      fill="none"
                      stroke={edge.color}
                      strokeWidth="2"
                      strokeDasharray={edge.dashed ? '5 3' : undefined}
                      markerEnd={
                        edge.color === '#3b82f6' ? 'url(#rc-arrow-blue)' : 'url(#rc-arrow-indigo)'
                      }
                      opacity={0.95}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Column 1: Call Stack + Variables Frame */}
            <div className="relative z-10 w-[235px] shrink-0 space-y-3">
              {step.stack.length > 0 && (
                <div
                  style={cardTransform('card:stack')}
                  className={`overflow-hidden rounded-xl border border-indigo-500/30 bg-white shadow-sm dark:bg-slate-900 ${
                    draggingCardId === 'card:stack' ? 'z-30 shadow-xl ring-2 ring-indigo-500/40' : ''
                  }`}
                >
                  <div
                    onPointerDown={(e) => startCardDrag('card:stack', e)}
                    className="flex cursor-grab items-center justify-between border-b border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-bold text-indigo-700 active:cursor-grabbing dark:text-indigo-300"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <GripHorizontal className="h-3.5 w-3.5 opacity-60" />
                      Call Stack
                    </span>
                    <span className="font-mono text-[10px]">
                      {step.stack.length} frame{step.stack.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex flex-col-reverse gap-1 p-2">
                    {step.stack.map((frame, idx) => (
                      <div
                        key={`${frame.name}-${idx}`}
                        className={`flex items-center justify-between rounded border px-2 py-1 font-mono text-[11px] ${
                          idx === step.stack.length - 1
                            ? 'border-indigo-500/50 bg-indigo-500/10 font-bold text-indigo-700 dark:text-indigo-200'
                            : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <span>{frame.name}</span>
                        <span className="text-[10px] opacity-70">L{frame.line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={cardTransform('card:variables')}
                className={`overflow-hidden rounded-xl border border-slate-300/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${
                  draggingCardId === 'card:variables' ? 'z-30 shadow-xl ring-2 ring-blue-500/40' : ''
                }`}
              >
                <div
                  onPointerDown={(e) => startCardDrag('card:variables', e)}
                  className="flex cursor-grab items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GripHorizontal className="h-3.5 w-3.5 opacity-60" />
                    Variables
                  </span>
                  <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-700 dark:text-blue-300">
                    Frame
                  </span>
                </div>
                <div className="divide-y divide-slate-100 p-1.5 dark:divide-slate-800">
                  {entries.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-slate-400">No locals yet</p>
                  ) : (
                    entries.map(([key, val]) => {
                      const changed = prevStep ? prevStep.locals[key] !== val : true;
                      const refId = step.localRefs?.[key];
                      return (
                        <div
                          key={key}
                          ref={(el) => setSourceRef(`var:${key}`, refId ? el : null)}
                          className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 font-mono text-xs ${
                            changed ? 'rc-anim-var-flash' : ''
                          }`}
                        >
                          <span className="font-bold text-blue-600 dark:text-blue-400">{key}</span>
                          {refId ? (
                            <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                              ref
                            </span>
                          ) : (
                            <span className="max-w-[125px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                              {val}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Column 2: Class Definitions */}
            {classObjects.length > 0 && (
              <div className="relative z-10 w-[230px] shrink-0 space-y-3">
                {classObjects.map((obj) => (
                  <div
                    key={obj.id}
                    style={cardTransform(obj.id)}
                    ref={(el) => setTargetRef(obj.id, el)}
                    className={`overflow-hidden rounded-xl border border-sky-500/40 bg-white shadow-sm dark:bg-slate-900 ${
                      draggingCardId === obj.id ? 'z-30 shadow-xl ring-2 ring-sky-500/40' : ''
                    }`}
                  >
                    <div
                      onPointerDown={(e) => startCardDrag(obj.id, e)}
                      className="flex cursor-grab items-center justify-between border-b border-sky-500/20 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-sky-800 active:cursor-grabbing dark:text-sky-200"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <GripHorizontal className="h-3.5 w-3.5 opacity-60" />
                        {obj.title}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] ${kindBadgeStyle(obj.kind)}`}>
                        Class
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 p-1.5 font-mono text-[11px] dark:divide-slate-800">
                      {obj.fields.map((f) => (
                        <div key={f.key} className="flex items-center justify-between gap-2 px-2 py-1">
                          <span className="truncate text-slate-700 dark:text-slate-200">{f.key}</span>
                          <span className="shrink-0 rounded bg-slate-100 px-1 py-0.5 text-[9px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {f.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Column 3: Heap Instances, Linked List Nodes, Lists & Dicts */}
            {instanceObjects.length > 0 && (
              <div className="relative z-10 flex max-w-[660px] flex-wrap items-start gap-6">
                {instanceObjects.map((obj) => {
                  const wasPresent = prevStep?.objects?.some((o) => o.id === obj.id);
                  const prevObj = prevStep?.objects?.find((o) => o.id === obj.id);
                  const changed =
                    !wasPresent ||
                    JSON.stringify(prevObj?.fields) !== JSON.stringify(obj.fields);

                  return (
                    <div
                      key={obj.id}
                      style={cardTransform(obj.id)}
                      ref={(el) => setTargetRef(obj.id, el)}
                      className={`w-[205px] overflow-hidden rounded-xl border bg-white shadow-md dark:bg-slate-900 ${
                        draggingCardId === obj.id
                          ? 'z-30 shadow-xl ring-2 ring-indigo-500/50'
                          : changed
                            ? 'border-amber-400/80 shadow-amber-400/20'
                            : 'border-indigo-500/40 dark:border-indigo-500/30'
                      }`}
                    >
                      <div
                        onPointerDown={(e) => startCardDrag(obj.id, e)}
                        className="flex cursor-grab items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-800 active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <span className="inline-flex items-center gap-1.5 font-mono text-indigo-600 dark:text-indigo-300">
                          <GripHorizontal className="h-3.5 w-3.5 opacity-60" />
                          {obj.title}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] ${kindBadgeStyle(obj.kind)}`}>
                          {obj.kind}
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100 p-1.5 font-mono text-xs dark:divide-slate-800">
                        {obj.fields.length === 0 ? (
                          <p className="px-2 py-1.5 text-[11px] text-slate-400">empty</p>
                        ) : (
                          obj.fields.map((f) => {
                            const fieldChanged =
                              !prevObj ||
                              prevObj.fields.find((pf) => pf.key === f.key)?.value !== f.value ||
                              prevObj.fields.find((pf) => pf.key === f.key)?.refId !== f.refId;
                            return (
                              <div
                                key={f.key}
                                ref={(el) => setSourceRef(`obj:${obj.id}:${f.key}`, f.refId ? el : null)}
                                className={`flex items-center justify-between gap-2 rounded px-2 py-1 ${
                                  fieldChanged ? 'rc-anim-var-flash' : ''
                                }`}
                              >
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                  {f.key}
                                </span>
                                {f.refId ? (
                                  <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                                    → ptr
                                  </span>
                                ) : (
                                  <span className="max-w-[100px] truncate text-right text-slate-800 dark:text-slate-100">
                                    {f.value}
                                  </span>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

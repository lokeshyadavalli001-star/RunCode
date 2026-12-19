import type { TraceResult, TraceStep } from './types';

const MAX_STEPS = 200;
const WORKER_TIMEOUT_MS = 3_000;

/**
 * Instruments simple JavaScript statements with step-recording probes so user code
 * executes live inside an isolated Web Worker (never blocking or accessing the page DOM).
 */
export function instrumentJavaScript(code: string): string {
  const lines = code.split(/\r?\n/);
  // Collect declared identifier names so we can safely inspect local scope
  const varNames = new Set<string>();
  const declRe = /\b(?:let|const|var)\s+([a-zA-Z_$][\w$]*)/g;
  const paramRe = /function\s+[a-zA-Z_$][\w$]*\s*\(([^)]*)\)/g;

  let m: RegExpExecArray | null;
  while ((m = declRe.exec(code)) !== null) {
    varNames.add(m[1]);
  }
  while ((m = paramRe.exec(code)) !== null) {
    for (const part of m[1].split(',')) {
      const id = part.trim().split('=')[0].trim();
      if (/^[a-zA-Z_$][\w$]*$/.test(id)) varNames.add(id);
    }
  }

  const namesList = Array.from(varNames).slice(0, 15);
  const captureExpr =
    namesList.length > 0
      ? `{${namesList.map((n) => `${JSON.stringify(n)}: (() => { try { return typeof ${n} === 'undefined' ? undefined : ${n}; } catch { return undefined; } })()`).join(', ')}}`
      : '{}';

  const instrumented = lines.map((raw, idx) => {
    const lineNo = idx + 1;
    const trimmed = raw.trim();
    if (
      !trimmed ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed === '}' ||
      trimmed === '{' ||
      trimmed.startsWith('}') ||
      trimmed.startsWith('else') ||
      trimmed.startsWith('catch') ||
      trimmed.startsWith('finally') ||
      trimmed.startsWith('case ') ||
      trimmed.startsWith('default:')
    ) {
      return raw;
    }

    // Only inject probe before safe statement starters
    const safePrefix =
      trimmed.startsWith('let ') ||
      trimmed.startsWith('const ') ||
      trimmed.startsWith('var ') ||
      trimmed.startsWith('for ') ||
      trimmed.startsWith('for(') ||
      trimmed.startsWith('while ') ||
      trimmed.startsWith('while(') ||
      trimmed.startsWith('if ') ||
      trimmed.startsWith('if(') ||
      trimmed.startsWith('return') ||
      trimmed.startsWith('console.') ||
      /^[a-zA-Z_$][\w$]*\s*(?:=|\+=|-=|\*=|\/=|\+\+|--|\()/.test(trimmed);

    if (!safePrefix) return raw;
    return `__rc_step(${lineNo}, ${JSON.stringify(trimmed.slice(0, 80))}, ${captureExpr}); ${raw}`;
  });

  return instrumented.join('\n');
}

function buildWorkerSource(instrumentedCode: string): string {
  return `
"use strict";
const __rc_steps = [];
let __rc_truncated = false;
let __rc_stdout = "";

function __rc_format(val, depth) {
  if (depth === undefined) depth = 0;
  if (depth > 2) return "...";
  if (val === null) return "null";
  if (val === undefined) return "undefined";
  if (typeof val === "string") return val.length > 60 ? JSON.stringify(val.slice(0, 60) + "...") : JSON.stringify(val);
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "function") return "[Function " + (val.name || "anon") + "]";
  if (Array.isArray(val)) {
    const items = val.slice(0, 10).map((x) => __rc_format(x, depth + 1));
    return "[" + items.join(", ") + (val.length > 10 ? ", ..." : "") + "]";
  }
  try {
    const keys = Object.keys(val).slice(0, 8);
    return "{" + keys.map((k) => k + ": " + __rc_format(val[k], depth + 1)).join(", ") + (Object.keys(val).length > 8 ? ", ..." : "") + "}";
  } catch {
    return "[Object]";
  }
}

function __rc_step(line, snippet, scope) {
  if (__rc_steps.length >= ${MAX_STEPS}) {
    __rc_truncated = true;
    throw new Error("__RC_LIMIT__");
  }
  const locals = {};
  if (scope && typeof scope === "object") {
    for (const k of Object.keys(scope)) {
      if (scope[k] !== undefined) locals[k] = __rc_format(scope[k]);
    }
  }
  __rc_steps.push({
    step: __rc_steps.length + 1,
    line: line,
    event: "line",
    explanation: "Executed line " + line + ": " + snippet,
    locals: locals,
    stack: [{ name: "<main>", line: line }],
    stdout: __rc_stdout.slice(-1000)
  });
}

const console = {
  log: (...args) => {
    __rc_stdout += args.map((a) => (typeof a === "string" ? a : __rc_format(a))).join(" ") + "\\n";
  },
  error: (...args) => {
    __rc_stdout += "[err] " + args.map((a) => (typeof a === "string" ? a : __rc_format(a))).join(" ") + "\\n";
  },
  warn: (...args) => {
    __rc_stdout += "[warn] " + args.map((a) => (typeof a === "string" ? a : __rc_format(a))).join(" ") + "\\n";
  }
};

let __rc_error = null;
try {
${instrumentedCode}
  if (__rc_steps.length > 0) {
    __rc_steps.push({
      step: __rc_steps.length + 1,
      line: __rc_steps[__rc_steps.length - 1].line,
      event: "return",
      explanation: "Program finished executing.",
      locals: __rc_steps[__rc_steps.length - 1].locals,
      stack: [],
      stdout: __rc_stdout.slice(-1000)
    });
  }
} catch (err) {
  if (!(err && err.message === "__RC_LIMIT__")) {
    __rc_error = err && err.message ? String(err.message) : String(err);
    __rc_steps.push({
      step: __rc_steps.length + 1,
      line: __rc_steps.length > 0 ? __rc_steps[__rc_steps.length - 1].line : 1,
      event: "exception",
      explanation: "Runtime error: " + __rc_error,
      locals: __rc_steps.length > 0 ? __rc_steps[__rc_steps.length - 1].locals : {},
      stack: [],
      stdout: __rc_stdout.slice(-1000)
    });
  }
}

self.postMessage({ steps: __rc_steps, truncated: __rc_truncated, error: __rc_error });
`;
}

export async function traceJavaScriptInWorker(code: string): Promise<TraceResult> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return {
      mode: 'live_js',
      modeLabel: 'Live JavaScript Trace (Browser Worker)',
      language: 'javascript',
      steps: [],
      truncated: false,
      error: 'Web Worker is unavailable in this environment.',
    };
  }

  const instrumented = instrumentJavaScript(code);
  const source = buildWorkerSource(instrumented);
  const blob = new Blob([source], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);

  return new Promise<TraceResult>((resolve) => {
    const worker = new Worker(url);
    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        mode: 'live_js',
        modeLabel: 'Live JavaScript Trace (Browser Worker)',
        language: 'javascript',
        steps: [],
        truncated: true,
        error: 'Execution timed out (3s limit). Check for infinite loops.',
      });
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (e: MessageEvent<{ steps: TraceStep[]; truncated: boolean; error: string | null }>) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        mode: 'live_js',
        modeLabel: 'Live JavaScript Trace (Sandboxed Browser Worker)',
        language: 'javascript',
        steps: e.data.steps ?? [],
        truncated: Boolean(e.data.truncated),
        error: e.data.error ?? undefined,
        notice: e.data.truncated
          ? `Trace stopped after ${MAX_STEPS} steps to keep the browser responsive.`
          : undefined,
      });
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        mode: 'live_js',
        modeLabel: 'Live JavaScript Trace (Sandboxed Browser Worker)',
        language: 'javascript',
        steps: [],
        truncated: false,
        error: err.message || 'Syntax or runtime error while tracing JavaScript.',
      });
    };
  });
}

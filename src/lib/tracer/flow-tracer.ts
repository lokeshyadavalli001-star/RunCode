import type { SupportedLanguage } from '@/types/compiler';
import type { TraceFrame, TraceResult, TraceStep } from './types';

function classifyLine(
  trimmed: string,
): { event: TraceStep['event']; explanation: string; pushedScope?: string; poppedScope?: boolean } | null {
  if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('#')) {
    return null;
  }

  if (trimmed === '}' || trimmed === '};') {
    return {
      event: 'return',
      explanation: 'Exit current code block / scope.',
      poppedScope: true,
    };
  }

  if (/^(int\s+main|void\s+main|public\s+static\s+void\s+main|static\s+void\s+Main|func\s+main|fn\s+main)\b/.test(trimmed)) {
    return {
      event: 'call',
      explanation: 'Program entry point begins execution.',
      pushedScope: 'main()',
    };
  }

  const fnMatch = trimmed.match(
    /^(?:public|private|static|export|async|def|func|fn|function)\s+(?:[A-Za-z0-9_<>,[\]\s]+\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
  );
  if (fnMatch && !trimmed.includes(';')) {
    return {
      event: 'call',
      explanation: `Define / enter function ${fnMatch[1]}().`,
      pushedScope: `${fnMatch[1]}()`,
    };
  }

  if (/^(for|while|do)\b/.test(trimmed)) {
    return {
      event: 'flow',
      explanation: `Loop control statement: evaluate condition (${trimmed.slice(0, 60)}).`,
    };
  }

  if (/^(if|else\s+if|elif|switch|match)\b/.test(trimmed)) {
    return {
      event: 'flow',
      explanation: `Branch condition check: ${trimmed.slice(0, 60)}.`,
    };
  }

  if (/^(return)\b/.test(trimmed)) {
    return {
      event: 'return',
      explanation: `Return control / value: ${trimmed.slice(0, 60)}.`,
    };
  }

  if (/(printf|std::cout|System\.out|Console\.Write|fmt\.Print|println!|console\.log|echo\s)/.test(trimmed)) {
    return {
      event: 'line',
      explanation: `Output statement writes data to stdout: ${trimmed.slice(0, 60)}.`,
    };
  }

  if (/(scanf|std::cin|Scanner|Console\.Read|readFileSync)/.test(trimmed)) {
    return {
      event: 'line',
      explanation: `Input statement reads from stdin: ${trimmed.slice(0, 60)}.`,
    };
  }

  if (/^(int|float|double|char|bool|string|std::string|std::vector|var|let|const|auto|\$[a-zA-Z_]|interface|type|class|struct)\b/.test(trimmed)) {
    return {
      event: 'line',
      explanation: `Declaration / initialization: ${trimmed.slice(0, 60)}.`,
    };
  }

  return {
    event: 'line',
    explanation: `Execute statement: ${trimmed.slice(0, 60)}.`,
  };
}

/**
 * Generates an honest line-by-line structural walkthrough parsed directly from
 * the user's source code for compiled languages without a persistent GDB/LLDB VPS.
 */
export function buildCodeFlowTrace(
  language: SupportedLanguage,
  code: string,
  runtimeStdout = '',
): TraceResult {
  const lines = code.split(/\r?\n/);
  const steps: TraceStep[] = [];
  const stack: TraceFrame[] = [];
  const trackedVars: Record<string, string> = {};

  for (let idx = 0; idx < lines.length && steps.length < 150; idx++) {
    const trimmed = lines[idx].trim();
    const info = classifyLine(trimmed);
    if (!info) continue;

    // Extract simple variable declarations for display
    const assignMatch = trimmed.match(
      /^(?:(?:int|float|double|char|bool|string|std::string|var|let|const|auto)\s+)?(\$?[A-Za-z_][A-Za-z0-9_]*)\s*(?::=|=)\s*([^;]+);?$/,
    );
    if (assignMatch && !trimmed.startsWith('if') && !trimmed.startsWith('for') && !trimmed.startsWith('while')) {
      const name = assignMatch[1];
      const rhs = assignMatch[2].trim().slice(0, 32);
      if (Object.keys(trackedVars).length < 10) {
        trackedVars[name] = rhs;
      }
    }

    if (info.pushedScope) {
      stack.push({ name: info.pushedScope, line: idx + 1 });
    }

    steps.push({
      step: steps.length + 1,
      line: idx + 1,
      event: info.event,
      explanation: info.explanation,
      locals: { ...trackedVars },
      stack: stack.map((f) => ({ ...f })),
      stdout: runtimeStdout,
    });

    if (info.poppedScope && stack.length > 0) {
      stack.pop();
    }
  }

  return {
    mode: 'static_flow',
    modeLabel: `${language.toUpperCase()} Code Flow Walkthrough (Parsed from your code)`,
    language,
    steps,
    truncated: lines.length >= 150,
    notice:
      'Step-by-step control flow parsed directly from your code. For live memory/variable inspection on compiled languages (C/C++/Java/Go/Rust/C#), click Run for exact runtime output — full line-by-line live variable tracing is currently enabled for Python and JavaScript.',
  };
}

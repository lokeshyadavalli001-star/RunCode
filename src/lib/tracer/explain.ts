import type { TraceStep } from './types';

/**
 * Produces a Programiz-style plain-English "before -> after" explanation
 * by comparing variable snapshots between the previous and current trace step.
 */
export function buildSmartExplanation(
  current: TraceStep,
  prev: TraceStep | null,
): string {
  if (!prev) {
    const keys = Object.keys(current.locals);
    if (keys.length === 0) return current.explanation;
    return `${current.explanation} Initialized ${keys.map((k) => `${k} = ${current.locals[k]}`).join(', ')}.`;
  }

  const changes: string[] = [];
  for (const [k, v] of Object.entries(current.locals)) {
    if (!(k in prev.locals)) {
      changes.push(`Creates variable ${k} and stores ${v}`);
    } else if (prev.locals[k] !== v) {
      changes.push(`Changes ${k} from ${prev.locals[k]} to ${v}`);
    }
  }

  if (changes.length > 0) {
    return `${changes.slice(0, 2).join('. ')}.`;
  }

  if (current.stdout.length > prev.stdout.length) {
    const printed = current.stdout.slice(prev.stdout.length).trim();
    if (printed) return `Prints "${printed.slice(0, 60)}" to output.`;
  }

  if (current.event === 'call' || current.event === 'return' || current.event === 'exception') {
    return current.explanation;
  }

  return current.explanation;
}

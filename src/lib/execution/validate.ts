import { isSupportedLanguage } from '@/lib/languages';
import type { ExecutionRequest, SupportedLanguage } from '@/types/compiler';

const DEFAULT_MAX_CODE_BYTES = 65_536;
const DEFAULT_MAX_STDIN_BYTES = 32_768;
const DEFAULT_TIMEOUT_MS = 10_000;

export function getMaxCodeBytes(): number {
  const n = Number(process.env.MAX_CODE_BYTES);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100_000) : DEFAULT_MAX_CODE_BYTES;
}

export function getMaxStdinBytes(): number {
  const n = Number(process.env.MAX_STDIN_BYTES);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : DEFAULT_MAX_STDIN_BYTES;
}

export function getExecutionTimeoutMs(): number {
  const n = Number(process.env.EXECUTION_TIMEOUT_MS);
  return Number.isFinite(n) && n >= 1000 && n <= 30_000 ? n : DEFAULT_TIMEOUT_MS;
}

export type ValidationResult =
  | { ok: true; data: ExecutionRequest }
  | { ok: false; status: number; error: string };

export function validateExecutionPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const language = record.language;
  const code = record.code;
  const stdin = record.stdin;

  if (typeof language !== 'string' || !isSupportedLanguage(language)) {
    return { ok: false, status: 400, error: 'Unsupported or missing programming language.' };
  }

  if (language === 'sql') {
    return {
      ok: false,
      status: 400,
      error: 'SQL executes locally in your browser via SQLite WASM.',
    };
  }

  if (typeof code !== 'string' || code.trim().length === 0) {
    return { ok: false, status: 400, error: 'Source code cannot be empty.' };
  }

  const encoder = new TextEncoder();
  const maxCode = getMaxCodeBytes();
  if (encoder.encode(code).byteLength > maxCode) {
    return {
      ok: false,
      status: 413,
      error: `Source code exceeds the ${Math.round(maxCode / 1024)} KB limit.`,
    };
  }

  let normalizedStdin = '';
  if (stdin !== undefined && stdin !== null) {
    if (typeof stdin !== 'string') {
      return { ok: false, status: 400, error: 'Standard input (stdin) must be a string.' };
    }
    const maxStdin = getMaxStdinBytes();
    if (encoder.encode(stdin).byteLength > maxStdin) {
      return {
        ok: false,
        status: 413,
        error: `Input (stdin) exceeds the ${Math.round(maxStdin / 1024)} KB limit.`,
      };
    }
    normalizedStdin = stdin;
  }

  return {
    ok: true,
    data: {
      language: language as SupportedLanguage,
      code,
      stdin: normalizedStdin,
      timeoutMs: getExecutionTimeoutMs(),
    },
  };
}

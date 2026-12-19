import { getLanguageConfig } from '@/lib/languages';
import type { ExecutionRequest, ExecutionResult } from '@/types/compiler';
import type { ExecutionProvider } from './types';

interface OnlineCompilerResponse {
  output?: string;
  error?: string;
  status?: string;
  exit_code?: number | null;
  signal?: string | null;
  truncated?: boolean;
  time?: string;
  memory?: string;
}

const DEFAULT_BASE_URL = 'https://api.onlinecompiler.io/api/run-code-sync/';

export class OnlineCompilerProvider implements ExecutionProvider {
  readonly name = 'onlinecompiler';

  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    const apiKey = process.env.ONLINECOMPILER_API_KEY?.trim();
    const baseUrl = process.env.ONLINECOMPILER_BASE_URL?.trim() || DEFAULT_BASE_URL;

    if (!apiKey) {
      return {
        status: 'unconfigured',
        stdout: '',
        stderr: '',
        message:
          'Server execution API key is not configured yet. Add ONLINECOMPILER_API_KEY to your server environment variables to run this language. (Note: SQL runs locally in your browser without an API key.)',
      };
    }

    const langConfig = getLanguageConfig(request.language);
    if (!langConfig || !langConfig.onlineCompilerId) {
      return {
        status: 'error',
        stdout: '',
        stderr: 'No remote compiler configured for this language.',
      };
    }

    const timeoutMs = request.timeoutMs ?? 10_000;
    const timeLimitSec = Math.max(1, Math.min(30, Math.ceil(timeoutMs / 1000)));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs + 2_000);

    try {
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          Authorization: apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          compiler: langConfig.onlineCompilerId,
          code: request.code,
          input: request.stdin ?? '',
          time_limit: timeLimitSec,
          memory_limit: 256,
        }),
        signal: controller.signal,
      });

      if (response.status === 429) {
        return {
          status: 'rate_limited',
          stdout: '',
          stderr: '',
          message: 'The execution service is currently busy. Please wait a few seconds and try again.',
        };
      }

      if (!response.ok) {
        return {
          status: 'error',
          stdout: '',
          stderr: '',
          message: `Execution service returned an error (HTTP ${response.status}). Please try again shortly.`,
        };
      }

      const data = (await response.json()) as OnlineCompilerResponse;
      const stdout = typeof data.output === 'string' ? data.output : '';
      const errorText = typeof data.error === 'string' ? data.error : '';
      const exitCode = typeof data.exit_code === 'number' ? data.exit_code : null;
      const executionTimeMs = data.time ? Math.round(Number(data.time) * 1000) : undefined;
      const memoryKb = data.memory ? Number(data.memory) : undefined;
      const statusStr = (data.status || '').toLowerCase();

      if (statusStr.includes('timeout') || data.signal === 'SIGKILL' || data.signal === 'SIGTERM') {
        return {
          status: 'timeout',
          stdout,
          stderr: errorText || 'Execution timed out.',
          exitCode,
          executionTimeMs: Number.isFinite(executionTimeMs) ? executionTimeMs : undefined,
          memoryKb: Number.isFinite(memoryKb) ? memoryKb : undefined,
          truncated: Boolean(data.truncated),
          message: 'Program exceeded the maximum execution time limit.',
        };
      }

      if (statusStr.includes('compile')) {
        return {
          status: 'compile_error',
          stdout,
          stderr: '',
          compileOutput: errorText || 'Compilation failed.',
          exitCode,
          executionTimeMs: Number.isFinite(executionTimeMs) ? executionTimeMs : undefined,
          memoryKb: Number.isFinite(memoryKb) ? memoryKb : undefined,
        };
      }

      if (exitCode !== null && exitCode !== 0) {
        return {
          status: 'runtime_error',
          stdout,
          stderr: errorText || `Process exited with code ${exitCode}.`,
          exitCode,
          executionTimeMs: Number.isFinite(executionTimeMs) ? executionTimeMs : undefined,
          memoryKb: Number.isFinite(memoryKb) ? memoryKb : undefined,
          truncated: Boolean(data.truncated),
        };
      }

      if (statusStr && statusStr !== 'success' && statusStr !== 'ok' && errorText) {
        return {
          status: 'runtime_error',
          stdout,
          stderr: errorText,
          exitCode,
          executionTimeMs: Number.isFinite(executionTimeMs) ? executionTimeMs : undefined,
          memoryKb: Number.isFinite(memoryKb) ? memoryKb : undefined,
        };
      }

      return {
        status: 'accepted',
        stdout,
        stderr: errorText,
        exitCode: exitCode ?? 0,
        executionTimeMs: Number.isFinite(executionTimeMs) ? executionTimeMs : undefined,
        memoryKb: Number.isFinite(memoryKb) ? memoryKb : undefined,
        truncated: Boolean(data.truncated),
      };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          status: 'timeout',
          stdout: '',
          stderr: 'Request timed out waiting for execution server.',
          message: 'Program exceeded the execution timeout.',
        };
      }
      return {
        status: 'error',
        stdout: '',
        stderr: '',
        message: 'Could not reach the execution service. Check your connection and try again.',
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export function getExecutionProvider(): ExecutionProvider {
  return new OnlineCompilerProvider();
}

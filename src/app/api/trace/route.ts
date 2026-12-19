import { NextResponse } from 'next/server';
import { getExecutionProvider } from '@/lib/execution/onlinecompiler';
import { checkRateLimit } from '@/lib/execution/rate-limiter';
import { validateExecutionPayload } from '@/lib/execution/validate';
import { buildPythonTraceWrapper, parsePythonTraceOutput } from '@/lib/tracer/python-tracer';

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json(
          {
            mode: 'live_python',
            modeLabel: 'Live Python Trace (sys.settrace)',
            language: 'python',
            steps: [],
            truncated: false,
            error: 'Cross-origin trace requests are not allowed.',
          },
          { status: 403 },
        );
      }
    } catch {
      return NextResponse.json(
        {
          mode: 'live_python',
          modeLabel: 'Live Python Trace (sys.settrace)',
          language: 'python',
          steps: [],
          truncated: false,
          error: 'Invalid request origin.',
        },
        { status: 403 },
      );
    }
  }

  const limit = checkRateLimit(getClientIp(request));
  if (!limit.allowed) {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace (sys.settrace)',
        language: 'python',
        steps: [],
        truncated: false,
        error: `Rate limit reached. Please wait ${limit.retryAfterSeconds}s before visualizing again.`,
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace (sys.settrace)',
        language: 'python',
        steps: [],
        truncated: false,
        error: 'Invalid JSON request body.',
      },
      { status: 400 },
    );
  }

  const validation = validateExecutionPayload(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace (sys.settrace)',
        language: 'python',
        steps: [],
        truncated: false,
        error: validation.error,
      },
      { status: validation.status },
    );
  }

  if (validation.data.language !== 'python') {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace',
        language: validation.data.language,
        steps: [],
        truncated: false,
        error: 'Server-side live tracing endpoint currently supports Python only.',
      },
      { status: 400 },
    );
  }

  const wrappedCode = buildPythonTraceWrapper(validation.data.code);
  const provider = getExecutionProvider();
  const execResult = await provider.execute({
    language: 'python',
    code: wrappedCode,
    stdin: validation.data.stdin,
    timeoutMs: validation.data.timeoutMs,
  });

  if (execResult.status === 'unconfigured') {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace (sys.settrace)',
        language: 'python',
        steps: [],
        truncated: false,
        error: execResult.message || 'Server API key is not configured yet.',
      },
      { status: 200 },
    );
  }

  if (execResult.status === 'rate_limited' || execResult.status === 'timeout') {
    return NextResponse.json(
      {
        mode: 'live_python',
        modeLabel: 'Live Python Trace (sys.settrace)',
        language: 'python',
        steps: [],
        truncated: false,
        error: execResult.message || execResult.stderr || 'Execution trace unavailable.',
      },
      { status: execResult.status === 'rate_limited' ? 429 : 200 },
    );
  }

  const parsed = parsePythonTraceOutput(execResult.stdout);
  return NextResponse.json(parsed, { headers: { 'Cache-Control': 'no-store' } });
}

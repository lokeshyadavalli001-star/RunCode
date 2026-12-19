import { NextResponse } from 'next/server';
import { getExecutionProvider } from '@/lib/execution/onlinecompiler';
import { checkRateLimit } from '@/lib/execution/rate-limiter';
import { validateExecutionPayload } from '@/lib/execution/validate';

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export async function POST(request: Request) {
  // Basic same-origin guard against casual cross-site API abuse
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return NextResponse.json(
          { status: 'error', stdout: '', stderr: '', message: 'Cross-origin execution requests are not allowed.' },
          { status: 403 },
        );
      }
    } catch {
      return NextResponse.json(
        { status: 'error', stdout: '', stderr: '', message: 'Invalid request origin.' },
        { status: 403 },
      );
    }
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        status: 'rate_limited',
        stdout: '',
        stderr: '',
        message: `Rate limit reached. Please wait ${limit.retryAfterSeconds}s before running again.`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(limit.retryAfterSeconds),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { status: 'error', stdout: '', stderr: '', message: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  const validation = validateExecutionPayload(rawBody);
  if (!validation.ok) {
    return NextResponse.json(
      { status: 'error', stdout: '', stderr: '', message: validation.error },
      { status: validation.status },
    );
  }

  const provider = getExecutionProvider();
  const result = await provider.execute(validation.data);

  return NextResponse.json(result, {
    status: result.status === 'rate_limited' ? 429 : 200,
    headers: {
      'Cache-Control': 'no-store',
      'X-RateLimit-Remaining': String(limit.remaining),
    },
  });
}

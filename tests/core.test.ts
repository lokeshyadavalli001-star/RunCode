import { describe, expect, it, beforeEach } from 'vitest';
import { LANGUAGES, getLanguageConfig, isSupportedLanguage } from '@/lib/languages';
import { validateExecutionPayload } from '@/lib/execution/validate';
import { checkRateLimit, resetRateLimitsForTest } from '@/lib/execution/rate-limiter';
import { decodeSharedPayload, encodeSharedPayload } from '@/lib/storage/persistence';
import {
  generateFactorialSteps,
  generateSearchSteps,
  generateSortSteps,
} from '@/lib/visualizer/algorithms';

describe('Language Registry', () => {
  it('contains all 11 required languages with unique slugs', () => {
    expect(LANGUAGES).toHaveLength(11);
    const slugs = new Set(LANGUAGES.map((l) => l.slug));
    expect(slugs.size).toBe(11);
  });

  it('routes SQL to browser_sql and all other 10 to server execution', () => {
    const sql = getLanguageConfig('sql');
    expect(sql?.executionMode).toBe('browser_sql');
    expect(sql?.onlineCompilerId).toBeNull();

    const serverLangs = LANGUAGES.filter((l) => l.id !== 'sql');
    expect(serverLangs).toHaveLength(10);
    for (const lang of serverLangs) {
      expect(lang.executionMode).toBe('server');
      expect(lang.onlineCompilerId).toBeTruthy();
      expect(isSupportedLanguage(lang.id)).toBe(true);
    }
  });
});

describe('Execution Payload Validator', () => {
  it('accepts a valid execution request', () => {
    const res = validateExecutionPayload({
      language: 'python',
      code: 'print("hi")',
      stdin: 'world',
    });
    expect(res.ok).toBe(true);
  });

  it('rejects empty code', () => {
    const res = validateExecutionPayload({ language: 'c', code: '   ' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it('rejects unsupported languages', () => {
    const res = validateExecutionPayload({ language: 'brainfuck', code: '+++' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it('rejects SQL from the server execution endpoint', () => {
    const res = validateExecutionPayload({ language: 'sql', code: 'SELECT 1;' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it('rejects oversized source code with 413', () => {
    const res = validateExecutionPayload({
      language: 'javascript',
      code: 'a'.repeat(70_000),
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(413);
  });
});

describe('Rate Limiter', () => {
  beforeEach(() => resetRateLimitsForTest());

  it('allows requests up to limit and blocks subsequent ones', () => {
    const t0 = 1_000_000;
    expect(checkRateLimit('1.2.3.4', 2, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit('1.2.3.4', 2, 60_000, t0 + 100).allowed).toBe(true);
    const blocked = checkRateLimit('1.2.3.4', 2, 60_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // After window passes, allowed again
    expect(checkRateLimit('1.2.3.4', 2, 60_000, t0 + 61_000).allowed).toBe(true);
  });
});

describe('Shareable URL Hash Encoding', () => {
  it('round-trips code and stdin accurately', () => {
    const encoded = encodeSharedPayload({
      language: 'cpp',
      code: '#include <iostream>\nint main(){ std::cout << 42; }',
      stdin: '10 20',
    });
    const decoded = decodeSharedPayload(encoded);
    expect(decoded?.language).toBe('cpp');
    expect(decoded?.code).toContain('std::cout << 42');
    expect(decoded?.stdin).toBe('10 20');
  });

  it('returns null for invalid payloads', () => {
    expect(decodeSharedPayload('not-valid-compressed-data')).toBeNull();
    expect(decodeSharedPayload('')).toBeNull();
  });
});

describe('Visualizer Trace Generators', () => {
  it('sorts correctly for bubble, selection, and insertion sort', () => {
    const sample = [9, 3, 7, 1, 5];
    const expected = [1, 3, 5, 7, 9];
    for (const algo of ['bubble', 'selection', 'insertion'] as const) {
      const steps = generateSortSteps(sample, algo);
      expect(steps.length).toBeGreaterThan(1);
      expect(steps[steps.length - 1].array).toEqual(expected);
    }
  });

  it('finds existing targets and reports missing targets in binary and linear search', () => {
    const sample = [10, 20, 30, 40, 50];
    const foundBin = generateSearchSteps(sample, 40, 'binary');
    expect(foundBin[foundBin.length - 1].foundIndex).toBe(3);

    const missingLin = generateSearchSteps(sample, 99, 'linear');
    expect(missingLin[missingLin.length - 1].foundIndex).toBeNull();
  });

  it('computes factorial call stack accurately', () => {
    const steps5 = generateFactorialSteps(5);
    expect(steps5[steps5.length - 1].vars.result).toBe(120);
    expect(steps5[steps5.length - 1].stack).toHaveLength(0);

    const steps0 = generateFactorialSteps(0);
    expect(steps0[steps0.length - 1].vars.result).toBe(1);
  });
});

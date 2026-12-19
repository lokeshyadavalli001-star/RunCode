import { describe, expect, it } from 'vitest';
import {
  TRACE_END_MARKER,
  TRACE_START_MARKER,
  buildPythonTraceWrapper,
  parsePythonTraceOutput,
} from '@/lib/tracer/python-tracer';
import { instrumentJavaScript } from '@/lib/tracer/js-tracer';
import { buildCodeFlowTrace } from '@/lib/tracer/flow-tracer';

describe('Python Trace Wrapper & Parser', () => {
  it('encodes user code safely inside base64 wrapper', () => {
    const code = 'x = 10\nprint("hi", x)';
    const wrapped = buildPythonTraceWrapper(code, 100);
    expect(wrapped).toContain('sys.settrace');
    expect(wrapped).toContain(TRACE_START_MARKER);
    expect(wrapped).toContain(TRACE_END_MARKER);
    expect(wrapped).not.toContain('print("hi", x)');
  });

  it('parses delimited trace JSON output accurately', () => {
    const sample = `noise\n${TRACE_START_MARKER}\n${JSON.stringify({
      steps: [
        { step: 1, line: 1, event: 'line', explanation: 'Executing line 1', locals: { x: '10' }, stack: [{ name: '<module>', line: 1 }], stdout: '' },
      ],
      truncated: false,
      error: null,
    })}\n${TRACE_END_MARKER}\n`;
    const parsed = parsePythonTraceOutput(sample);
    expect(parsed.mode).toBe('live_python');
    expect(parsed.steps).toHaveLength(1);
    expect(parsed.steps[0].locals.x).toBe('10');
    expect(parsed.error).toBeUndefined();
  });

  it('handles missing markers gracefully', () => {
    const parsed = parsePythonTraceOutput('SyntaxError: invalid syntax');
    expect(parsed.steps).toHaveLength(0);
    expect(parsed.error).toBeTruthy();
  });
});

describe('JavaScript Instrumentor', () => {
  it('injects __rc_step probes on executable lines and captures declared variables', () => {
    const code = 'let a = 5;\nlet b = a + 3;\nconsole.log(b);';
    const instrumented = instrumentJavaScript(code);
    expect(instrumented).toContain('__rc_step(1,');
    expect(instrumented).toContain('__rc_step(2,');
    expect(instrumented).toContain('__rc_step(3,');
    expect(instrumented).toContain('"a":');
    expect(instrumented).toContain('"b":');
  });
});

describe('Multi-Language Code Flow Tracer', () => {
  it('builds line-by-line structural trace for compiled languages', () => {
    const cpp = `#include <iostream>\nint main() {\n  int x = 42;\n  std::cout << x;\n  return 0;\n}`;
    const trace = buildCodeFlowTrace('cpp', cpp, '42');
    expect(trace.mode).toBe('static_flow');
    expect(trace.steps.length).toBeGreaterThanOrEqual(4);
    expect(trace.steps.some((s) => s.stack.some((f) => f.name === 'main()'))).toBe(true);
    expect(trace.steps[trace.steps.length - 1].stdout).toBe('42');
  });
});

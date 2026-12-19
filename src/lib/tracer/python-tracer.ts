import type { TraceResult, TraceStep } from './types';

export const TRACE_START_MARKER = '__RC_TRACE_START__';
export const TRACE_END_MARKER = '__RC_TRACE_END__';

/**
 * Wraps arbitrary Python source code with a safe sys.settrace() collector
 * that captures line numbers, call stack frames, locals, incremental stdout,
 * AND a true Programiz-style heap object graph (user classes, methods,
 * instances, attributes, and object-to-object reference IDs).
 */
export function buildPythonTraceWrapper(userCode: string, maxSteps = 180): string {
  const encoded = Buffer.from(userCode, 'utf8').toString('base64');
  return `import base64, io, inspect, json, sys, contextlib

_RC_MAX = ${Math.max(10, Math.min(250, maxSteps))}
_RC_CODE = base64.b64decode("${encoded}").decode("utf-8")
_RC_FILENAME = "<user_code>"
_RC_STEPS = []
_RC_TRUNC = False
_RC_BUF = io.StringIO()
_RC_OBJ_IDS = {}
_RC_NEXT_ID = 1

def _rc_get_id(obj):
    global _RC_NEXT_ID
    oid = id(obj)
    if oid not in _RC_OBJ_IDS:
        _RC_OBJ_IDS[oid] = f"obj_{_RC_NEXT_ID}"
        _RC_NEXT_ID += 1
    return _RC_OBJ_IDS[oid]

def _rc_is_user_class(obj):
    return inspect.isclass(obj) and getattr(obj, "__module__", "") != "builtins"

def _rc_is_user_instance(obj):
    if obj is None or isinstance(obj, (bool, int, float, str, bytes, list, dict, tuple, set)):
        return False
    if inspect.isclass(obj) or callable(obj) or type(obj).__name__ == "module":
        return False
    return hasattr(obj, "__dict__") and getattr(type(obj), "__module__", "") != "builtins"

def _rc_safe(val, depth=0):
    if depth > 2:
        return "..."
    if val is None or isinstance(val, (bool, int, float)):
        return repr(val)
    if isinstance(val, str):
        s = repr(val)
        return s[:60] + "..." if len(s) > 60 else s
    if isinstance(val, (list, tuple)):
        items = [_rc_safe(x, depth + 1) for x in list(val)[:8]]
        suffix = ", ..." if len(val) > 8 else ""
        op, cl = ("[", "]") if isinstance(val, list) else ("(", ")")
        return op + ", ".join(items) + suffix + cl
    if isinstance(val, dict):
        items = [f"{_rc_safe(k, depth+1)}: {_rc_safe(v, depth+1)}" for k, v in list(val.items())[:6]]
        suffix = ", ..." if len(val) > 6 else ""
        return "{" + ", ".join(items) + suffix + "}"
    if _rc_is_user_instance(val):
        return f"{type(val).__name__} obj"
    if _rc_is_user_class(val):
        return f"class {val.__name__}"
    try:
        s = repr(val)
        return s[:50] + "..." if len(s) > 50 else s
    except Exception:
        return "<object>"

def _rc_collect_heap(roots):
    objects = []
    visited = set()
    queue = list(roots)

    while queue and len(objects) < 20:
        obj = queue.pop(0)
        if obj is None:
            continue
        oid = id(obj)
        if oid in visited:
            continue

        if _rc_is_user_class(obj):
            visited.add(oid)
            ref = _rc_get_id(obj)
            fields = []
            for k, v in obj.__dict__.items():
                if k.startswith("__") and k != "__init__":
                    continue
                if callable(v):
                    try:
                        sig = str(inspect.signature(v))
                    except Exception:
                        sig = "()"
                    fields.append({"key": f"{k}{sig}", "value": "Method"})
            objects.append({
                "id": ref,
                "kind": "class",
                "title": obj.__name__,
                "fields": fields[:8]
            })
        elif _rc_is_user_instance(obj):
            visited.add(oid)
            ref = _rc_get_id(obj)
            fields = []
            for k, v in list(obj.__dict__.items())[:8]:
                if _rc_is_user_instance(v) or isinstance(v, (list, dict)):
                    child_ref = _rc_get_id(v)
                    fields.append({"key": str(k), "value": _rc_safe(v), "refId": child_ref})
                    queue.append(v)
                else:
                    fields.append({"key": str(k), "value": _rc_safe(v)})
            objects.append({
                "id": ref,
                "kind": "instance",
                "title": type(obj).__name__,
                "fields": fields
            })
        elif isinstance(obj, list):
            visited.add(oid)
            ref = _rc_get_id(obj)
            fields = []
            for i, v in enumerate(obj[:8]):
                if _rc_is_user_instance(v) or isinstance(v, (list, dict)):
                    child_ref = _rc_get_id(v)
                    fields.append({"key": f"[{i}]", "value": _rc_safe(v), "refId": child_ref})
                    queue.append(v)
                else:
                    fields.append({"key": f"[{i}]", "value": _rc_safe(v)})
            objects.append({
                "id": ref,
                "kind": "list",
                "title": f"list ({len(obj)})",
                "fields": fields
            })
        elif isinstance(obj, dict):
            visited.add(oid)
            ref = _rc_get_id(obj)
            fields = []
            for k, v in list(obj.items())[:8]:
                if _rc_is_user_instance(v) or isinstance(v, (list, dict)):
                    child_ref = _rc_get_id(v)
                    fields.append({"key": str(k), "value": _rc_safe(v), "refId": child_ref})
                    queue.append(v)
                else:
                    fields.append({"key": str(k), "value": _rc_safe(v)})
            objects.append({
                "id": ref,
                "kind": "dict",
                "title": f"dict ({len(obj)})",
                "fields": fields
            })

    return objects

def _rc_locals(frame):
    out = {}
    refs = {}
    roots = []
    # Also include user-defined classes from globals so Class cards appear cleanly
    for k, v in list(frame.f_globals.items()):
        if not k.startswith("_") and _rc_is_user_class(v):
            roots.append(v)
    for k, v in list(frame.f_locals.items()):
        if k.startswith("_rc_") or k.startswith("__"):
            continue
        if type(v).__name__ == "module":
            continue
        if callable(v) and not _rc_is_user_class(v):
            continue
        out[str(k)] = _rc_safe(v)
        if _rc_is_user_instance(v) or _rc_is_user_class(v) or isinstance(v, (list, dict)):
            refs[str(k)] = _rc_get_id(v)
            roots.append(v)
        if len(out) >= 12:
            break
    return out, refs, _rc_collect_heap(roots)

def _rc_stack(frame):
    frames = []
    cur = frame
    while cur is not None and len(frames) < 10:
        if cur.f_code.co_filename == _RC_FILENAME:
            name = cur.f_code.co_name
            frames.append({
                "name": "<module>" if name == "<module>" else name,
                "line": cur.f_lineno
            })
        cur = cur.f_back
    frames.reverse()
    return frames

def _rc_tracer(frame, event, arg):
    global _RC_TRUNC
    if frame.f_code.co_filename != _RC_FILENAME:
        return _rc_tracer
    if event not in ("call", "line", "return", "exception"):
        return _rc_tracer
    if len(_RC_STEPS) >= _RC_MAX:
        _RC_TRUNC = True
        return None
    msg = f"Executing line {frame.f_lineno}"
    if event == "call":
        msg = f"Calling {frame.f_code.co_name}() at line {frame.f_lineno}"
    elif event == "return":
        msg = f"Returning {_rc_safe(arg)} from {frame.f_code.co_name}()"
    elif event == "exception":
        exc_type = arg[0].__name__ if arg and arg[0] else "Exception"
        msg = f"Exception raised: {exc_type}"
    locs, refs, objs = _rc_locals(frame)
    _RC_STEPS.append({
        "step": len(_RC_STEPS) + 1,
        "line": int(frame.f_lineno),
        "event": event,
        "explanation": msg,
        "locals": locs,
        "localRefs": refs,
        "objects": objs,
        "stack": _rc_stack(frame),
        "stdout": _RC_BUF.getvalue()[-1000:]
    })
    return _rc_tracer

_RC_ERR = None
try:
    _RC_COMPILED = compile(_RC_CODE, _RC_FILENAME, "exec")
    _RC_NS = {"__name__": "__main__"}
    with contextlib.redirect_stdout(_RC_BUF):
        sys.settrace(_rc_tracer)
        try:
            exec(_RC_COMPILED, _RC_NS)
        finally:
            sys.settrace(None)
except Exception as _e:
    _RC_ERR = f"{type(_e).__name__}: {_e}"

print("${TRACE_START_MARKER}")
print(json.dumps({"steps": _RC_STEPS, "truncated": _RC_TRUNC, "error": _RC_ERR}))
print("${TRACE_END_MARKER}")
`;
}

export function parsePythonTraceOutput(rawOutput: string): TraceResult {
  const startIdx = rawOutput.indexOf(TRACE_START_MARKER);
  const endIdx = rawOutput.indexOf(TRACE_END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return {
      mode: 'live_python',
      modeLabel: 'Live Python Trace (sys.settrace)',
      language: 'python',
      steps: [],
      truncated: false,
      error: 'Could not parse execution trace output from the sandbox.',
    };
  }

  const jsonStr = rawOutput.slice(startIdx + TRACE_START_MARKER.length, endIdx).trim();
  try {
    const parsed = JSON.parse(jsonStr) as {
      steps?: TraceStep[];
      truncated?: boolean;
      error?: string | null;
    };
    const steps = Array.isArray(parsed.steps) ? parsed.steps : [];
    return {
      mode: 'live_python',
      modeLabel: 'Live Python Trace (sys.settrace)',
      language: 'python',
      steps,
      truncated: Boolean(parsed.truncated),
      error: parsed.error ?? undefined,
      notice: parsed.truncated
        ? 'Trace stopped after 180 steps to keep execution fast and responsive.'
        : undefined,
    };
  } catch {
    return {
      mode: 'live_python',
      modeLabel: 'Live Python Trace (sys.settrace)',
      language: 'python',
      steps: [],
      truncated: false,
      error: 'Invalid JSON returned by Python tracer.',
    };
  }
}

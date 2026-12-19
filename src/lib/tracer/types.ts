export type TraceMode =
  | 'live_python'
  | 'live_js'
  | 'sql_explain'
  | 'static_flow';

export interface TraceFrame {
  name: string;
  line: number;
  locals?: Record<string, string>;
}

export interface HeapField {
  key: string;
  value: string;
  refId?: string;
}

export interface HeapObject {
  id: string;
  kind: 'class' | 'instance' | 'list' | 'dict' | 'tuple';
  title: string;
  fields: HeapField[];
}

export interface TraceStep {
  step: number;
  line: number;
  event: 'start' | 'line' | 'call' | 'return' | 'exception' | 'query_step' | 'flow';
  explanation: string;
  locals: Record<string, string>;
  localRefs?: Record<string, string>; // varName -> HeapObject.id
  objects?: HeapObject[];
  stack: TraceFrame[];
  stdout: string;
}

export interface TraceResult {
  mode: TraceMode;
  modeLabel: string;
  language: string;
  steps: TraceStep[];
  truncated: boolean;
  error?: string;
  notice?: string;
}

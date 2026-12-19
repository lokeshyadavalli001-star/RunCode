export type SupportedLanguage =
  | 'c'
  | 'cpp'
  | 'python'
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'go'
  | 'rust'
  | 'csharp'
  | 'php'
  | 'sql';

export type ExecutionStatus =
  | 'idle'
  | 'running'
  | 'accepted'
  | 'compile_error'
  | 'runtime_error'
  | 'timeout'
  | 'rate_limited'
  | 'unconfigured'
  | 'error';

export interface SqlTableResult {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export interface ExecutionResult {
  status: ExecutionStatus;
  stdout: string;
  stderr: string;
  compileOutput?: string;
  exitCode?: number | null;
  executionTimeMs?: number;
  memoryKb?: number;
  truncated?: boolean;
  message?: string;
  sqlTables?: SqlTableResult[];
}

export interface ExecutionRequest {
  language: SupportedLanguage;
  code: string;
  stdin?: string;
  timeoutMs?: number;
}

export interface SyntaxItem {
  label: string;
  code: string;
  note: string;
}

export interface CommonErrorItem {
  error: string;
  cause: string;
  fix: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LanguageConfig {
  id: SupportedLanguage;
  name: string;
  shortName: string;
  slug: string; // e.g. 'online-python-compiler'
  monacoLanguage: string;
  extension: string;
  filename: string;
  runtimeLabel: string;
  onlineCompilerId: string | null; // null = runs in-browser (SQL)
  executionMode: 'server' | 'browser_sql';
  supportsStdin: boolean;
  accentColor: string;
  badgeBg: string;
  tagline: string;
  defaultCode: string;
  sampleStdin: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  useCases: string[];
  syntaxGuide: SyntaxItem[];
  commonErrors: CommonErrorItem[];
  faqs: FaqItem[];
  relatedLanguages: SupportedLanguage[];
  relatedVisualizers: string[];
}

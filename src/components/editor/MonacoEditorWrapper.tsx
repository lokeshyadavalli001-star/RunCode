'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import type { editor as MonacoEditorType } from 'monaco-editor';
import type { OnMount } from '@monaco-editor/react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[300px] items-center justify-center bg-slate-950/90 text-sm text-slate-400">
      Loading code editor...
    </div>
  ),
});

interface MonacoEditorWrapperProps {
  language: string;
  value: string;
  theme: 'light' | 'dark';
  fontSize: number;
  activeLine?: number | null;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
  onMount?: OnMount;
}

export function MonacoEditorWrapper({
  language,
  value,
  theme,
  fontSize,
  activeLine = null,
  onChange,
  onRunShortcut,
  onMount,
}: MonacoEditorWrapperProps) {
  const editorRef = useRef<MonacoEditorType.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null);
  const decorationsRef = useRef<MonacoEditorType.IEditorDecorationsCollection | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    decorationsRef.current = editor.createDecorationsCollection([]);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunShortcut?.();
    });
    onMount?.(editor, monaco);
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const collection = decorationsRef.current;
    if (!editor || !monaco || !collection) return;

    if (!activeLine || activeLine < 1) {
      collection.set([]);
      return;
    }

    const model = editor.getModel();
    const maxLine = model ? model.getLineCount() : activeLine;
    const safeLine = Math.min(activeLine, Math.max(1, maxLine));

    collection.set([
      {
        range: new monaco.Range(safeLine, 1, safeLine, 1),
        options: {
          isWholeLine: true,
          className: 'rc-active-line',
        },
      },
    ]);
    editor.revealLineInCenterIfOutsideViewport(safeLine);
  }, [activeLine]);

  return (
    <MonacoEditor
      height="100%"
      language={language}
      value={value}
      theme={theme === 'dark' ? 'vs-dark' : 'vs'}
      onChange={(next) => onChange(next ?? '')}
      onMount={handleMount}
      options={{
        fontSize,
        fontFamily: 'var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace',
        minimap: { enabled: false },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        tabSize: 2,
        wordWrap: 'on',
        lineNumbers: 'on',
        folding: true,
        bracketPairColorization: { enabled: true },
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: 'line',
        smoothScrolling: true,
      }}
    />
  );
}

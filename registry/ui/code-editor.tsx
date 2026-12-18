'use client';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, foldGutter, foldKeymap, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { linter, lintGutter, lintKeymap, type Diagnostic } from '@codemirror/lint';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import { EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder as cmPlaceholder } from '@codemirror/view';
import { useEffect, useRef } from 'react';
import { findLanguage } from '@/lib/code-languages';
import { cn } from '@/lib/utils';
import { codeStyle, codeTheme } from './code-editor-theme';

/* PRIMITIVE. A code editor for config and scripts (YAML, JSON, SQL, shell…) on CodeMirror 6: line numbers,
   folding, brackets, search (Ctrl/⌘F), undo, and optional live checks. Not for prose: use Editor.
   <CodeEditor value={yaml} onChange={setYaml} language="yaml" check={checkConfig} onSave={save} /> */

/** A problem `check` found. Give `line` (1-based), or `from`/`to` offsets in the text. */
export interface CodeIssue {
  message: string;
  severity?: 'error' | 'warning' | 'info';
  line?: number;
  from?: number;
  to?: number;
}

export interface CodeEditorProps {
  value: string;
  onChange?(text: string): void;
  /** `yaml`, `json`, `sql`, `sh`, `ts`, `py`… Omit for plain text. */
  language?: string;
  /** Live checks, run 300 ms after typing stops. Issues show in the gutter and under the line on hover. */
  check?(text: string): CodeIssue[];
  /** Ctrl/⌘S. */
  onSave?(): void;
  readOnly?: boolean;
  placeholder?: string;
  /** Default true. */
  lineNumbers?: boolean;
  /** Accessible name of the text area. */
  'aria-label'?: string;
  className?: string;
}

function toDiagnostics(state: EditorState, issues: CodeIssue[]): Diagnostic[] {
  const end = state.doc.length;
  return issues.map((i) => {
    let from = Math.max(0, Math.min(end, i.from ?? 0));
    let to = Math.max(from, Math.min(end, i.to ?? from));
    if (i.line !== undefined) {
      const line = state.doc.line(Math.max(1, Math.min(state.doc.lines, i.line)));
      from = line.from;
      to = line.to;
    }
    return { from, to, severity: i.severity ?? 'error', message: i.message };
  });
}

export function CodeEditor({ value, onChange, language, check, onSave, readOnly = false, placeholder, lineNumbers: numbers = true, 'aria-label': label = 'Code', className }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const lang = useRef(new Compartment());
  const lock = useRef(new Compartment());
  const latest = useRef({ onChange, onSave, check });
  latest.current = { onChange, onSave, check };

  useEffect(() => {
    if (!host.current) return;
    const extensions: Extension[] = [
      numbers ? [lineNumbers(), highlightActiveLineGutter(), foldGutter()] : [],
      lintGutter(),
      history(),
      drawSelection(),
      highlightActiveLine(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      EditorState.tabSize.of(2),
      lang.current.of([]),
      lock.current.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
      syntaxHighlighting(codeStyle),
      codeTheme,
      linter((v) => toDiagnostics(v.state, latest.current.check?.(v.state.doc.toString()) ?? []), { delay: 300 }),
      search({ top: true }),
      highlightSelectionMatches(),
      keymap.of([
        { key: 'Mod-s', preventDefault: true, run: () => (latest.current.onSave?.(), true) },
        indentWithTab,
        ...closeBracketsKeymap,
        ...searchKeymap,
        ...historyKeymap,
        ...foldKeymap,
        ...lintKeymap,
        ...defaultKeymap,
      ]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) latest.current.onChange?.(u.state.doc.toString());
      }),
      EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
      placeholder ? cmPlaceholder(placeholder) : [],
    ];
    const v = new EditorView({ parent: host.current, state: EditorState.create({ doc: value, extensions }) });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // Created once; value, language and readOnly changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The parser loads on demand; plain text until it arrives.
  useEffect(() => {
    let live = true;
    const desc = findLanguage(language ?? '');
    if (!desc) {
      view.current?.dispatch({ effects: lang.current.reconfigure([]) });
      return;
    }
    void desc.load().then((support) => {
      if (live) view.current?.dispatch({ effects: lang.current.reconfigure(support) });
    });
    return () => {
      live = false;
    };
  }, [language]);

  useEffect(() => {
    view.current?.dispatch({ effects: lock.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) });
  }, [readOnly]);

  // A change from outside (a reset, a form beside the editor) replaces the text.
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  return (
    <div
      ref={host}
      className={cn(
        'sparse-code-editor min-w-0 overflow-hidden rounded-lg border border-input bg-code shadow-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25',
        readOnly && 'shadow-none',
        className,
      )}
    />
  );
}

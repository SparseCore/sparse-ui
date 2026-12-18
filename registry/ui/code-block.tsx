'use client';
import { classHighlighter, highlightCode } from '@lezer/highlight';
import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { copyText, findLanguage, languageLabel } from '@/lib/code-languages';
import { cn } from '@/lib/utils';
import './code-block.css';

/* PRIMITIVE. Read-only code with token colours and a copy button: commands, config, snippets.
   The language parser loads on first use; until then the plain text shows, so nothing jumps.
   <CodeBlock code={cmd} language="sh" />   <CodeBlock code={src} language="ts" title="vite.config.ts" lineNumbers /> */

type Line = ReactNode[];

/** `code` split into lines of coloured spans, or null until the language has loaded. */
export function useHighlighted(code: string, language: string | undefined): Line[] | null {
  const [out, setOut] = useState<{ key: string; lines: Line[] } | null>(null);
  const key = `${language ?? ''}\n${code}`;
  useEffect(() => {
    let live = true;
    const lang = findLanguage(language ?? '');
    if (!lang) return;
    void lang.load().then((support) => {
      if (!live) return;
      const lines: Line[] = [[]];
      let n = 0;
      highlightCode(
        code,
        support.language.parser.parse(code),
        classHighlighter,
        (text, cls) => lines[lines.length - 1]!.push(cls ? <span key={n++} className={cls}>{text}</span> : text),
        () => lines.push([]),
      );
      setOut({ key: `${language ?? ''}\n${code}`, lines });
    });
    return () => {
      live = false;
    };
  }, [code, language]);
  return out?.key === key ? out.lines : null;
}

export interface CodeBlockProps {
  code: string;
  /** `ts`, `tsx`, `sh`, `yaml`, `rust`, `sql`… Omit for plain text. */
  language?: string;
  /** Shown in the header instead of the language: a file name such as `vite.config.ts`. */
  title?: string;
  /** No header; the copy button shows on hover. For short snippets inside text. */
  compact?: boolean;
  lineNumbers?: boolean;
  /** 1-based lines to mark, such as the lines a step changes. */
  highlightLines?: number[];
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Accessible name of the copy button. */
  copyLabel?: string;
  className?: string;
}

export function CodeBlock({ code, language, title, compact, lineNumbers, highlightLines, wrap, copyLabel = 'Copy code', className }: CodeBlockProps) {
  const text = code.replace(/\n$/, '');
  const tokens = useHighlighted(text, language);
  const lines = tokens ?? text.split('\n').map((l) => [l]);
  const marked = new Set(highlightLines);
  const rows = lineNumbers || marked.size > 0;

  return (
    <div className={cn('sparse-code group/code relative min-w-0 overflow-hidden rounded-lg border border-border bg-code', className)}>
      {!compact && (
        <div className="flex h-8 items-center gap-2 border-b border-border/70 pl-3 pr-1.5 text-[11.5px] text-muted-foreground">
          <span className={cn('min-w-0 flex-1 truncate', title && 'font-mono')}>{title ?? languageLabel(language ?? '')}</span>
          <CopyButton text={text} label={copyLabel} withText />
        </div>
      )}
      <pre className={cn('overflow-x-auto py-2.5 font-mono text-[12.5px] leading-[1.6] text-foreground', !rows && 'px-3', compact && 'pr-10', wrap && 'whitespace-pre-wrap break-words')}>
        <code className={cn(rows && 'table w-full')}>
          {rows
            ? lines.map((l, i) => (
                <span key={i} className={cn('table-row', marked.has(i + 1) && 'bg-signal-soft')}>
                  {lineNumbers && <span className="table-cell w-px select-none pl-3 pr-3 text-right text-faint tabular-nums">{i + 1}</span>}
                  <span className={cn('table-cell pr-3', !lineNumbers && 'pl-3')}>{l.length ? l : ' '}</span>
                </span>
              ))
            : lines.map((l, i) => (
                <span key={i}>
                  {i > 0 && '\n'}
                  {l}
                </span>
              ))}
        </code>
      </pre>
      {compact && (
        <div className="absolute right-1.5 top-1.5 opacity-0 transition-opacity group-hover/code:opacity-100 focus-within:opacity-100">
          <CopyButton text={text} label={copyLabel} />
        </div>
      )}
    </div>
  );
}

/** Copies `text`; shows a check for a moment. */
export function CopyButton({ text, label = 'Copy', withText, className }: { text: string; label?: string; withText?: boolean; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        setState((await copyText(text)) ? 'done' : 'failed');
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState('idle'), 1400);
      }}
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[11.5px] text-muted-foreground outline-none hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/25 [&_svg]:size-3.5',
        !withText && 'w-6 justify-center bg-card px-0 shadow-xs',
        className,
      )}
    >
      {state === 'done' ? <Check className="text-green" /> : <Copy />}
      {withText && <span>{state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}</span>}
      <span className="sr-only" aria-live="polite">
        {state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : ''}
      </span>
    </button>
  );
}

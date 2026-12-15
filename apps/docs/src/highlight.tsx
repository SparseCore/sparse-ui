import { classHighlighter, highlightCode } from '@lezer/highlight';
import { useEffect, useState, type ReactNode } from 'react';
import { findLanguage } from '@/components/ui/editor-code';

/* Token colours for the gallery's code blocks, with the parsers the editor already ships
   (`@codemirror/language-data` loads each language on demand). Colours are in index.css (.tok-*). */

/** Highlighted spans for `code`, or null until the language has loaded (show plain text meanwhile). */
export function useHighlighted(code: string, language: string): ReactNode[] | null {
  const [out, setOut] = useState<{ code: string; nodes: ReactNode[] } | null>(null);
  useEffect(() => {
    let live = true;
    const lang = findLanguage(language);
    if (!lang) return;
    void lang.load().then((support) => {
      if (!live) return;
      const nodes: ReactNode[] = [];
      highlightCode(
        code,
        support.language.parser.parse(code),
        classHighlighter,
        (text, cls) => nodes.push(cls ? <span key={nodes.length} className={cls}>{text}</span> : text),
        () => nodes.push('\n'),
      );
      setOut({ code, nodes });
    });
    return () => {
      live = false;
    };
  }, [code, language]);
  return out?.code === code ? out.nodes : null;
}

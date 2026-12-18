// Languages for code: find a CodeMirror parser by name (`ts`, `rust`, `py`…), its display name, and
// copy to the clipboard. Shared by CodeBlock, CodeEditor and the Markdown editor's fenced blocks.
// `@codemirror/language-data` loads each parser on demand, so a language costs nothing until used.
import { LanguageDescription } from '@codemirror/language';
import { languages } from '@codemirror/language-data';

/** The language an info string names (`ts`, `rust`, `py`…), or null for plain text. */
export function findLanguage(info: string): LanguageDescription | null {
  const name = info.trim().split(/\s+/)[0] ?? '';
  if (!name) return null;
  return LanguageDescription.matchLanguageName(languages, name, true) ?? languages.find((l) => l.extensions.includes(name.toLowerCase())) ?? null;
}

/** What a header shows: the language's own name, else what the user typed. */
export function languageLabel(info: string): string {
  const word = info.trim().split(/\s+/)[0] ?? '';
  if (/^(svg|html)$/i.test(word)) return word.toUpperCase();
  return findLanguage(word)?.name ?? (word || 'Plain text');
}

/** The Clipboard API, else the older copy command (some webviews refuse the first). */
export async function copyText(text: string): Promise<boolean> {
  try {
    // It can wait forever while the window lacks focus: give it a second.
    await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(no, 1000))]);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

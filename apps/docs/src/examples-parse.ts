// Parser for apps/docs/src/examples/*.tsx (format in examples.ts). No Vite or React here, so
// scripts/check-examples.mjs can run it with Node too.

interface Chunk {
  text: string;
  /** Declared name of a helper (const, function, interface, type), if any. */
  name?: string;
  example?: { name: string; title: string; description?: string };
}

const EXAMPLE = /^\/\*\*\s*([^\n]*?)\s*(?:\*\/\s*|\n\s*\*\s*([\s\S]*?)\s*\*\/\s*)\nexport function (\w+)/;
const DECL = /^(?:export\s+)?(?:const|let|function|interface|type|class)\s+(\w+)/;
const IMPORT = /import\s+(type\s+)?(?:\{([^}]*)\}|(\w+))\s+from\s+'([^']+)';/g;

/** Split at a blank line followed by an unindented line, except inside template literals and comments
    (Markdown in a template string has such lines too). */
function topLevel(src: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let tpl = false; // inside a template literal (examples do not nest them)
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (!tpl && c === '/' && src[i + 1] === '/') {
      i = src.indexOf('\n', i) - 1;
      if (i < 0) break;
    } else if (!tpl && c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i + 2) + 1;
      if (i <= 0) break;
    } else if (!tpl && (c === "'" || c === '"')) {
      // Single-line strings: skip to the closing quote.
      let j = i + 1;
      while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      i = j;
    } else if (c === '\\') i++;
    else if (c === '`') tpl = !tpl;
    else if (!tpl && c === '\n' && src[i + 1] === '\n' && /\S/.test(src[i + 2] ?? '')) {
      parts.push(src.slice(start, i));
      start = i + 2;
    }
  }
  parts.push(src.slice(start));
  return parts;
}

/** The code with JSX text, string contents and comments removed, so a word in a label or a comment does
    not count as a use of the import or helper of that name. */
const codeOnly = (code: string) =>
  code
    .replace(/`(?:\\.|[^`\\])*`/g, (t) => (t.match(/\$\{[^}]*\}/g) ?? []).join(' '))
    .replace(/>([^<>{};=]*)</g, '><') // not across `useRef<T>(null); … <div`: code has ; or =
    .replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''")
    .replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');

// Not `obj.Name` (a property), but `...Name` (a spread) is a use.
const uses = (code: string, name: string) => new RegExp(`(?<![\\w$])(?<!(?<!\\.\\.)\\.)${name}(?!\\w)`).test(codeOnly(code));

/** Split one example file into its examples, each with the code a reader needs to copy it. */
export function parseExamples(raw: string): { name: string; title: string; description?: string; code: string }[] {
  const src = raw.replace(/\r/g, '');
  const chunks: Chunk[] = [];
  const imports: { type: boolean; names: string[]; def?: string; from: string }[] = [];
  for (const text of topLevel(src)) {
    const t = text.trim();
    if (t.startsWith('import ')) {
      for (const m of t.matchAll(IMPORT))
        imports.push({ type: !!m[1], names: (m[2] ?? '').split(',').map((s) => s.trim()).filter(Boolean), def: m[3], from: m[4] ?? '' });
      continue;
    }
    // The file's own header comment explains the file, not one example.
    if (t.startsWith('/*') && !t.startsWith('/**')) continue;
    const ex = t.match(EXAMPLE);
    if (ex) {
      chunks.push({ text: t.replace(/^\/\*\*[\s\S]*?\*\/\s*\n/, ''), example: { title: ex[1] ?? '', description: ex[2]?.replace(/\n\s*\*\s*/g, ' '), name: ex[3] ?? '' } });
      continue;
    }
    chunks.push({ text: t, name: t.replace(/^\/\*\*[\s\S]*?\*\/\s*\n/, '').match(DECL)?.[1] });
  }
  const helpers = chunks.filter((c) => !c.example && c.name);

  return chunks
    .filter((c) => c.example)
    .map((c) => {
      // Helpers the example uses, and the helpers those use, in file order.
      const used = new Set<Chunk>();
      let grew = true;
      while (grew) {
        grew = false;
        const scope = [c.text, ...[...used].map((u) => u.text)].join('\n');
        for (const h of helpers)
          if (!used.has(h) && uses(scope, h.name!)) {
            used.add(h);
            grew = true;
          }
      }
      const body = [...helpers.filter((h) => used.has(h)).map((h) => h.text), c.text].join('\n\n');
      const lines = imports.flatMap((i) => {
        const names = i.names.filter((n) => uses(body, n.replace(/^type\s+/, '').split(/\s+as\s+/).pop()!));
        if (i.def) return uses(body, i.def) ? [`import ${i.def} from '${i.from}';`] : [];
        return names.length ? [`import ${i.type ? 'type ' : ''}{ ${names.join(', ')} } from '${i.from}';`] : [];
      });
      return { ...c.example!, code: `${lines.join('\n')}\n\n${body}\n` };
    });
}

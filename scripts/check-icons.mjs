// Icons check: icons come from Lucide only. Fails on imports from other icon libraries and on text symbols used
// as icons (a string or JSX text that is only a symbol such as '☐', '▥' or '✓').
// Run: node scripts/check-icons.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dirs = ['registry/ui', 'registry/lib', 'apps/docs/src', 'apps/docs/src/examples'];
const OTHER_LIBS = /from '(react-icons[^']*|@radix-ui\/react-icons|@heroicons\/[^']*|@tabler\/icons[^']*|@phosphor-icons\/[^']*|@mui\/icons-material[^']*)'/;
// Symbols that are text, not icons: key names (⌘ ⇧ ⌥ ⌃ ↵ ⌫), comparison signs, arrows and the ellipses.
const ALLOWED = new Set([...'⌘⇧⌥⌃↵⌫≠≤≥→←↑↓…⋯·–—×']);
const SYMBOL = /[←-⯿\u{1F000}-\u{1FAFF}]/u;
// A quoted string or JSX text made only of symbols and spaces.
const LONE = /(['"`>])\s*([^\w\s'"`<>{}]{1,3})\s*(['"`<])/gu;

const problems = [];
for (const d of dirs) {
  for (const f of readdirSync(join(root, d)).filter((f) => /\.(tsx?|mjs)$/.test(f))) {
    const lines = readFileSync(join(root, d, f), 'utf8').split('\n');
    lines.forEach((line, i) => {
      const at = `${d}/${f}:${i + 1}`;
      const code = line.trim();
      if (code.startsWith('//') || code.startsWith('*') || code.startsWith('/*')) return;
      if (OTHER_LIBS.test(line)) problems.push(`${at}: icon library other than Lucide`);
      for (const m of line.matchAll(LONE)) {
        const chars = [...m[2]];
        if (chars.some((c) => SYMBOL.test(c) && !ALLOWED.has(c))) problems.push(`${at}: text symbol used as an icon: ${m[2]} (use a Lucide icon)`);
      }
    });
  }
}
if (problems.length) {
  console.error(`icons: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('icons: Lucide only, no text symbols used as icons');

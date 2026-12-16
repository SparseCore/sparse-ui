// Gallery examples check: every registry item has at least 3 titled examples, and the code the gallery shows
// for each example compiles on its own (written out as one file per example, then type-checked).
// Run: node scripts/check-examples.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseExamples } from '../apps/docs/src/examples-parse.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'apps/docs/src/examples');
const out = join(root, 'apps/docs/.examples-check');
const MIN = 3;
const problems = [];

const items = JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8')).items.map((i) => i.name);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let total = 0;
for (const item of items) {
  const file = join(dir, `${item}.tsx`);
  if (!existsSync(file)) {
    problems.push(`${item}: no examples/${item}.tsx`);
    continue;
  }
  const raw = readFileSync(file, 'utf8');
  const examples = parseExamples(raw);
  const exported = [...raw.matchAll(/^export function (\w+)/gm)].map((m) => m[1]);
  const parsed = new Set(examples.map((e) => e.name));
  for (const name of exported) if (!parsed.has(name)) problems.push(`${item}: ${name} has no /** Title */ comment right above it`);
  if (examples.length < MIN) problems.push(`${item}: ${examples.length} examples, want at least ${MIN}`);
  for (const e of examples) {
    if (!e.title) problems.push(`${item}: ${e.name} has an empty title`);
    writeFileSync(join(out, `${item}__${e.name}.tsx`), e.code);
    total++;
  }
}
for (const f of readdirSync(dir)) if (!items.includes(f.replace(/\.tsx$/, ''))) problems.push(`examples/${f}: no registry item of that name`);

// Each shown snippet must compile alone: a missing import or helper in the shown code fails here.
writeFileSync(
  join(out, 'tsconfig.json'),
  JSON.stringify({ extends: '../tsconfig.json', compilerOptions: { noUnusedLocals: true, noEmit: true }, include: ['*.tsx', '../src/vite-env.d.ts'] }, null, 2),
);
try {
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(out, 'tsconfig.json')], { stdio: 'pipe' });
} catch (err) {
  const text = String(err.stdout || err.message);
  for (const line of text.split('\n').filter((l) => /error TS/.test(l)).slice(0, 40)) problems.push(`snippet: ${line.replace(/^.*\.examples-check[\\/]/, '')}`);
}

if (problems.length) {
  console.error(`examples: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
console.log(`examples: ${items.length} items, ${total} examples, every shown snippet compiles`);

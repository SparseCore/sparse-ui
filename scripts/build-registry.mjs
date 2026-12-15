// Builds the registry: registry.json + registry/** → public/r/<name>.json (shadcn registry-item format,
// file contents inlined), public/r/registry.json (index), and llms.txt / llms-full.txt for AI agents.
//
//   node scripts/build-registry.mjs                 # dependencies between items as "@sparse/<name>"
//   SPARSE_UI_URL=https://host node scripts/...     # … or as "https://host/r/<name>.json"
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'r');
const base = process.env.SPARSE_UI_URL?.replace(/\/$/, '');
const manifest = JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8'));
const rules = readFileSync(join(root, 'docs', 'rules.md'), 'utf8');

const names = new Set(manifest.items.map((i) => i.name));
const ref = (name) => (base ? `${base}/r/${name}.json` : `@sparse/${name}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const index = [];
for (const item of manifest.items) {
  for (const dep of item.registryDependencies ?? []) {
    if (!names.has(dep)) throw new Error(`${item.name}: unknown registry dependency "${dep}"`);
  }
  const { category, ...rest } = item;
  const built = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...rest,
    categories: [category],
    registryDependencies: (item.registryDependencies ?? []).map(ref),
    files: item.files.map((f) => ({ ...f, content: readFileSync(join(root, f.path), 'utf8').replace(/\r\n/g, '\n') })),
  };
  if (!built.registryDependencies.length) delete built.registryDependencies;
  writeFileSync(join(out, `${item.name}.json`), JSON.stringify(built, null, 2) + '\n');
  index.push({ ...rest, categories: [category], files: item.files.map(({ path, type, target }) => ({ path, type, ...(target && { target }) })) });
}
writeFileSync(join(out, 'registry.json'), JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: manifest.name, homepage: manifest.homepage, items: index }, null, 2) + '\n');

// The CLI ships its own copy so it works offline and from npm.
const cliCopy = join(root, 'packages', 'cli', 'registry');
rmSync(cliCopy, { recursive: true, force: true });
cpSync(out, cliCopy, { recursive: true });
writeFileSync(join(cliCopy, 'rules.md'), rules);

// llms.txt: a short map. llms-full.txt: the rules and every component's usage, in one file.
const groups = [
  ['foundation', 'Foundation (installed by `init`)'],
  ['primitive', 'Primitives (use in every app)'],
  ['pattern', 'Patterns (only when the app needs that structure)'],
  ['motion', 'Motion (needs the `motion` package; calm, and off under reduced motion)'],
];
const line = (i) => `- ${i.name}: ${i.description}`;
const short = [
  '# sparse-ui',
  '',
  '> Copy-in React components in the SparseCore look: dense, calm, exact. Warm neutrals, colour only for meaning, Inter + Space Mono, Lucide icons, light and dark. Tailwind 4 + Radix. Installed with a CLI like shadcn.',
  '',
  'Install: `pnpm dlx sparse-ui init`, then `pnpm dlx sparse-ui add button dialog …`. Read the rules in llms-full.txt before writing UI.',
  '',
  ...groups.flatMap(([cat, title]) => [`## ${title}`, '', ...manifest.items.filter((i) => i.category === cat).map(line), '']),
].join('\n');
const full = [
  short,
  '---',
  '',
  rules.trim(),
  '',
  '---',
  '',
  '# Component reference',
  '',
  ...manifest.items.flatMap((i) => [`## ${i.title} (\`${i.name}\`)`, '', i.description, '', '```tsx', i.docs ?? '', '```', '']),
].join('\n');
for (const dir of [root, join(root, 'public')]) {
  writeFileSync(join(dir, 'llms.txt'), short);
  writeFileSync(join(dir, 'llms-full.txt'), full);
}

console.log(`registry: ${manifest.items.length} items → public/r, packages/cli/registry, llms.txt, llms-full.txt`);

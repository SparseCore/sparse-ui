#!/usr/bin/env node
// sparse-ui: copy SparseCore-styled React components into your app, like shadcn.
// Zero dependencies. Reads the registry bundled with this package, a local folder, or a URL.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const VERSION = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8')).version;
const CONFIG = 'sparse-ui.json';

/* ---------- args ---------- */

const argv = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--no-')) flags[a.slice(5)] = false;
  else if (a.startsWith('--')) {
    const [k, v] = a.slice(2).split('=');
    if (v !== undefined) flags[k] = v;
    else if (['cwd', 'registry', 'css'].includes(k)) flags[k] = argv[++i];
    else flags[k] = true;
  } else if (a === '-y') flags.yes = true;
  else if (a === '-h') flags.help = true;
  else positional.push(a);
}
const [command, ...names] = positional;
const cwd = resolve(flags.cwd ?? process.cwd());

// Plain text when piped (agents read this output) or when NO_COLOR is set.
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (open, close) => (s) => (color ? `\x1b[${open}m${s}\x1b[${close}m` : String(s));
const c = {
  dim: paint(2, 22),
  bold: paint(1, 22),
  orange: paint('38;5;208', 39),
  green: paint(32, 39),
  red: paint(31, 39),
};
const log = (...a) => console.log(...a);
const fail = (msg) => {
  console.error(c.red('✖ ') + msg);
  process.exit(1);
};

/* ---------- registry ---------- */

function registrySource() {
  const configured = flags.registry ?? process.env.SPARSE_UI_REGISTRY ?? readConfig(false)?.registry;
  if (configured) return /^https?:/.test(configured) ? configured.replace(/\/$/, '') : resolve(cwd, configured);
  for (const dir of [join(here, '..', 'registry'), join(here, '..', '..', '..', 'public', 'r')]) if (existsSync(join(dir, 'registry.json'))) return dir;
  fail('No registry found. Pass --registry <folder or URL>.');
}

const cache = new Map();
async function fetchItem(name) {
  const src = registrySource();
  const key = `${src}|${name}`;
  if (cache.has(key)) return cache.get(key);
  let data;
  if (/^https?:/.test(src)) {
    const res = await fetch(`${src}/${name}.json`);
    if (!res.ok) fail(`"${name}" is not in the registry (${res.status} from ${src}).`);
    data = await res.json();
  } else {
    const file = join(src, `${name}.json`);
    if (!existsSync(file)) fail(`"${name}" is not in the registry. Run ${c.bold('sparse-ui list')} to see what is.`);
    data = JSON.parse(readFileSync(file, 'utf8'));
  }
  cache.set(key, data);
  return data;
}

async function fetchIndex() {
  return fetchItem('registry');
}

/** "@sparse/button", "https://…/r/button.json", "button" → "button". */
const bare = (dep) => dep.replace(/^@sparse\//, '').replace(/^.*\/r\//, '').replace(/\.json$/, '');

async function resolveTree(requested) {
  const order = [];
  const seen = new Set();
  async function visit(name) {
    if (seen.has(name)) return;
    seen.add(name);
    const item = await fetchItem(name);
    for (const dep of item.registryDependencies ?? []) await visit(bare(dep));
    order.push(item);
  }
  for (const n of requested) await visit(n);
  return order;
}

/* ---------- config ---------- */

function readConfig(required = true) {
  const file = join(cwd, CONFIG);
  if (!existsSync(file)) {
    if (required) fail(`No ${CONFIG} here. Run ${c.bold('sparse-ui init')} first (or pass --cwd).`);
    return undefined;
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

function defaultConfig() {
  const src = existsSync(join(cwd, 'src')) ? 'src' : '.';
  const css = flags.css ?? ['src/index.css', 'src/app/globals.css', 'app/globals.css', 'src/styles.css', 'src/main.css'].find((p) => existsSync(join(cwd, p))) ?? `${src}/index.css`;
  return {
    $schema: 'https://sparse-ui.dev/schema.json',
    css,
    aliases: { ui: '@/components/ui', lib: '@/lib' },
    paths: { ui: `${src}/components/ui`, lib: `${src}/lib` },
  };
}

/* ---------- writing files ---------- */

function rewriteImports(content, config) {
  return content.replace(/(['"])@\/components\/ui\//g, `$1${config.aliases.ui}/`).replace(/(['"])@\/lib\//g, `$1${config.aliases.lib}/`);
}

function targetPath(file, config) {
  const name = file.path.split('/').pop();
  if (file.type === 'registry:ui') return join(cwd, config.paths.ui, name);
  if (file.type === 'registry:lib') return join(cwd, config.paths.lib, name);
  if (file.path.endsWith('sparse.css')) return join(cwd, dirname(config.css), 'sparse.css');
  return join(cwd, (file.target ?? file.path).replace(/^~\//, ''));
}

function writeItem(item, config, { overwrite, dryRun }) {
  const written = [];
  for (const file of item.files) {
    const dest = targetPath(file, config);
    const rel = relative(cwd, dest).replace(/\\/g, '/');
    const next = rewriteImports(file.content, config);
    if (existsSync(dest)) {
      if (readFileSync(dest, 'utf8') === next) {
        log(c.dim(`  = ${rel} (unchanged)`));
        continue;
      }
      if (!overwrite) {
        log(`  ${c.orange('!')} ${rel} exists and differs ${c.dim('(--overwrite to replace)')}`);
        continue;
      }
    }
    if (!dryRun) {
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, next);
    }
    log(`  ${c.green('+')} ${rel}`);
    written.push(rel);
  }
  return written;
}

/** Make the main stylesheet import sparse.css (which imports tailwindcss itself). */
function wireCss(config, dryRun) {
  const main = join(cwd, config.css);
  const line = '@import "./sparse.css";';
  const current = existsSync(main) ? readFileSync(main, 'utf8') : '';
  if (current.includes('sparse.css')) return;
  const next = /@import\s+["']tailwindcss["'];?/.test(current) ? current.replace(/@import\s+["']tailwindcss["'];?/, line) : `${line}\n${current}`;
  if (!dryRun) {
    mkdirSync(dirname(main), { recursive: true });
    writeFileSync(main, next);
  }
  log(`  ${c.green('~')} ${config.css} now imports ./sparse.css`);
}

/** Variables in the app's stylesheet with the same names as our tokens would silently override them. */
function warnTokenClashes(config, styleItem) {
  const main = join(cwd, config.css);
  if (!existsSync(main)) return;
  const tokens = new Set([...styleItem.files[0].content.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
  const own = readFileSync(main, 'utf8');
  const clashes = [...new Set([...own.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))].filter((v) => tokens.has(v));
  if (clashes.length) log(`  ${c.orange('!')} ${config.css} also sets ${clashes.join(', ')}, which override sparse-ui tokens. Remove them (a fresh template's starter CSS can go entirely).`);
}

/* ---------- dependencies ---------- */

function packageManager() {
  for (let dir = cwd; ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-lock.yaml')) || existsSync(join(dir, 'pnpm-workspace.yaml'))) return 'pnpm';
    if (existsSync(join(dir, 'bun.lockb')) || existsSync(join(dir, 'bun.lock'))) return 'bun';
    if (existsSync(join(dir, 'yarn.lock'))) return 'yarn';
    if (existsSync(join(dir, 'package-lock.json'))) return 'npm';
    if (dirname(dir) === dir) return 'pnpm';
  }
}

function installDeps(items, dryRun) {
  const pkgFile = join(cwd, 'package.json');
  const pkg = existsSync(pkgFile) ? JSON.parse(readFileSync(pkgFile, 'utf8')) : {};
  const have = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
  const name = (spec) => spec.replace(/(.)@.*$/, '$1');
  const missing = (list) => [...new Set(list)].filter((d) => !have.has(name(d)));
  const deps = missing(items.flatMap((i) => i.dependencies ?? []));
  const dev = missing(items.flatMap((i) => i.devDependencies ?? []));
  if (!deps.length && !dev.length) return;
  const pm = packageManager();
  const add = pm === 'npm' ? 'install' : 'add';
  for (const [list, extra] of [
    [deps, []],
    [dev, ['-D']],
  ]) {
    if (!list.length) continue;
    const cmd = [pm, add, ...extra, ...list].join(' ');
    if (dryRun || flags.install === false) {
      log(c.dim(`  skipped: ${cmd}`));
      continue;
    }
    log(c.dim(`  $ ${cmd}`));
    const r = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true });
    if (r.status !== 0) fail(`"${cmd}" failed. Run it yourself, then try again.`);
  }
}

/* ---------- commands ---------- */

async function init() {
  const dryRun = !!flags['dry-run'];
  if (!existsSync(join(cwd, 'package.json'))) fail(`No package.json in ${cwd}. Create the app first, e.g. ${c.bold('pnpm create vite@latest my-app --template react-ts')}.`);
  let config = readConfig(false);
  if (!config) {
    config = defaultConfig();
    if (!dryRun) writeFileSync(join(cwd, CONFIG), JSON.stringify(config, null, 2) + '\n');
    log(`  ${c.green('+')} ${CONFIG}`);
  }
  const items = await resolveTree(['style', 'utils', 'theme', ...names]);
  for (const item of items) writeItem(item, config, { overwrite: !!flags.overwrite, dryRun });
  wireCss(config, dryRun);
  warnTokenClashes(config, items.find((i) => i.name === 'style'));
  installDeps(items, dryRun);
  checkProject(config);
  log(`
${c.orange('■')} ${c.bold('sparse-ui is set up.')} Next:
  1. ${c.bold('sparse-ui add button input dialog toast tooltip')}   ${c.dim('(or --all)')}
  2. In main.tsx: applyTheme(storedTheme()) from '${config.aliases.lib}/theme', and wrap <App/> in
     <TooltipProvider><ToastProvider>…</ToastProvider></TooltipProvider>.
  3. Point your AI at the rules: ${c.bold('sparse-ui docs --rules')} ${c.dim('(or node_modules/sparse-ui/AGENTS.md)')}`);
}

/** Warn about the two things a fresh Vite app is usually missing. */
function checkProject(config) {
  const pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  if (!all['@tailwindcss/vite'] && !all['@tailwindcss/postcss'] && !all.next) {
    log(`  ${c.orange('!')} Tailwind 4 is not wired up. For Vite: ${c.bold('pnpm add -D @tailwindcss/vite')} and add tailwindcss() to vite.config plugins.`);
  }
  const alias = config.aliases.ui.split('/')[0];
  const tsconfigs = ['tsconfig.json', 'tsconfig.app.json'].map((f) => join(cwd, f)).filter(existsSync);
  const hasAlias = tsconfigs.some((f) => readFileSync(f, 'utf8').includes(`"${alias}/*"`));
  if (!hasAlias) log(`  ${c.orange('!')} No "${alias}/*" path alias found. Add "paths": { "${alias}/*": ["./src/*"] } to tsconfig and resolve.alias in vite.config.`);
}

async function add() {
  const config = readConfig();
  const dryRun = !!flags['dry-run'];
  let requested = names;
  if (flags.all) requested = (await fetchIndex()).items.map((i) => i.name);
  if (!requested.length) fail(`Name what to add, e.g. ${c.bold('sparse-ui add button dialog')}, or --all. ${c.bold('sparse-ui list')} shows the names.`);
  const items = await resolveTree(requested);
  for (const item of items) {
    log(c.bold(item.name));
    writeItem(item, config, { overwrite: !!flags.overwrite, dryRun });
    if (item.name === 'style') wireCss(config, dryRun);
  }
  installDeps(items, dryRun);
  log(`\n${c.green('✔')} Added ${items.length} item${items.length === 1 ? '' : 's'}. Usage: ${c.bold(`sparse-ui docs ${requested[0]}`)}`);
}

async function list() {
  const { items } = await fetchIndex();
  if (flags.json) return log(JSON.stringify(items.map(({ name, categories, description }) => ({ name, category: categories?.[0], description })), null, 2));
  for (const [cat, title] of [
    ['foundation', 'Foundation (init installs these)'],
    ['primitive', 'Primitives'],
    ['pattern', 'Patterns (only when the app needs that structure)'],
    ['motion', 'Motion (adds the motion package)'],
  ]) {
    log(`\n${c.bold(title)}`);
    for (const i of items.filter((x) => x.categories?.[0] === cat)) log(`  ${c.orange(i.name.padEnd(16))} ${c.dim(i.description)}`);
  }
}

async function docs() {
  if (flags.rules || !names.length) {
    const local = [join(here, '..', 'registry', 'rules.md'), join(here, '..', '..', '..', 'docs', 'rules.md')].find(existsSync);
    if (local) log(readFileSync(local, 'utf8'));
    if (!names.length) return log(c.dim(`\nComponent usage: sparse-ui docs <name> (or --all).`));
  }
  const requested = flags.all ? (await fetchIndex()).items.map((i) => i.name) : names;
  const config = readConfig(false);
  for (const n of requested) {
    const item = await fetchItem(n);
    const usage = config ? rewriteImports(item.docs ?? '', config) : (item.docs ?? '');
    log(`\n## ${item.title} (${item.name})\n\n${item.description}\n\n${usage}\n`);
    if (item.registryDependencies?.length) log(c.dim(`Needs: ${item.registryDependencies.map(bare).join(', ')}`));
  }
}

function help() {
  log(`${c.orange('■')} ${c.bold('sparse-ui')} ${c.dim(VERSION)} — SparseCore components, copied into your app.

  ${c.bold('init')} [names…]          Write ${CONFIG}, tokens (sparse.css), utils and theme; install deps
  ${c.bold('add')} <names…> | --all   Copy components (and what they need) into your app
  ${c.bold('list')} [--json]           Show every component
  ${c.bold('docs')} [names…] [--rules] [--all]   Print the design rules and usage, for you or your AI

  --cwd <dir>        Project folder (default: here)
  --registry <src>   Registry folder or URL (default: the one bundled with the CLI)
  --overwrite        Replace files that differ
  --dry-run          Show what would change
  --no-install       Do not run the package manager`);
}

const commands = { init, add, list, ls: list, docs, help };
if (flags.version) log(VERSION);
else if (!command || flags.help || !commands[command]) {
  if (command && !commands[command]) console.error(c.red(`Unknown command "${command}".\n`));
  help();
} else await commands[command]();

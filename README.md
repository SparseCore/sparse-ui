# sparse-ui

**Copy-in React components in the SparseCore look: dense, calm, exact.**
Warm neutrals, colour only for meaning, Space Grotesk (or Inter) with Space Mono for code, Lucide icons, light and dark.
Tailwind 4 and Radix underneath. Like [shadcn/ui](https://ui.shadcn.com), a CLI copies each component's
source into your app, so you own the code. Unlike most kits, it ships the design **rules** too, written for
the AI agents that will use it.

![The sparse-ui gallery showing the Database component in table layout](docs/screenshots/hero-database.png)

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/database-board-dark.png" alt="Database, board layout, dark theme"></td>
    <td width="50%"><img src="docs/screenshots/database-calendar.png" alt="Database, calendar layout"></td>
  </tr>
  <tr>
    <td><sub>Database — board layout, drag cards between lanes (dark)</sub></td>
    <td><sub>Database — calendar layout, drag rows to another day</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/peek-panel.png" alt="PeekPanel next to a data table"></td>
    <td><img src="docs/screenshots/editable-table-dark.png" alt="Table and EditableTable, dark theme"></td>
  </tr>
  <tr>
    <td><sub>PeekPanel — inspect a record without leaving the list</sub></td>
    <td><sub>Table / EditableTable with Markdown output (dark)</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/editor.png" alt="The Markdown editor with tasks, page links, a callout and columns"></td>
    <td><img src="docs/screenshots/tree-dark.png" alt="Tree with a right-click menu, dark theme"></td>
  </tr>
  <tr>
    <td><sub>Editor — Markdown with live preview, callouts, columns, page links</sub></td>
    <td><sub>Tree — drag to move or nest, with the row's menu on right-click (dark)</sub></td>
  </tr>
</table>

## What's in it

70 items, most of them one file you can read in a minute.

| Group | Items |
| --- | --- |
| **Foundation** (added by `init`) | `style` (oklch tokens for light and dark), `utils`, `theme`; `code-languages` (added by the code items) |
| **Primitives** | button, input, field, select, combobox, checkbox, radio-group, switch, toggle-group, slider, kbd, tooltip, pill, highlight, prop, avatar, empty, skeleton, progress, callout, section-label, breadcrumb, collapsible, dialog, sheet, menu, context-menu, popover, tabs, calendar, date-picker, toast, error-boundary, theme-switch, confirm, action-menu, table, tag-editor, icon-picker, sortable-list, drop-zone, virtual-rows, card, code-block, code-editor, diff-view, resizable, color-picker |
| **Patterns** (add only when the app needs that structure) | command-palette, sidebar, page-frame, hover-preview, stat, data-table, peek-panel, month-calendar, tree, pdf-viewer, faceted-filter, settings-row, **database**, **editor** |
| **Motion** (adds [`motion`](https://motion.dev); calm, off under reduced motion) | animated-number, motion-list, animated-height, animated-tabs |

**`database`** is the largest item: a Notion-like database with typed columns (text, number, select,
multi-select, status, date, checkbox, person, URL); table, board, list and calendar layouts; inline editing,
search, filters, sort, hidden columns, totals, column resize, frozen rows and columns, selection and paging.
It is controlled: you keep the data and get every change through callbacks, or spread `useDatabaseState()`
into it for local state.

```tsx
import { Database, useDatabaseState } from '@/components/ui/database';

const db = useDatabaseState({ schema, rows, view: { layout: 'board' } });
<Database {...db} title="Tasks" onOpen={(id) => openTask(id)} />;
```

**`editor`** is a Markdown editor on CodeMirror 6 and Markdoc: the marks hide away from the cursor, callouts
and columns draw in place, code is coloured with a copy button, SVG and HTML fences preview, images resize,
`/` opens a block menu, `[[` links pages, and a bar formats the selection. `MarkdownView` renders the same
Markdown read-only. Your app supplies pages, uploads and links through props.

```tsx
import { Editor } from '@/components/ui/editor';

<Editor value={page.body} onChange={save} searchPages={api.search} onOpenLink={(kind, id) => open(id)} />;
```

## Install into an app

You need React 19, Tailwind 4 and an `@/` import alias. For a new Vite app:

```bash
pnpm create vite@latest my-app --template react-ts
cd my-app
pnpm add -D tailwindcss @tailwindcss/vite @types/node
```

```ts
// vite.config.ts
plugins: [react(), tailwindcss()],
resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
// tsconfig.app.json → "compilerOptions": { "paths": { "@/*": ["./src/*"] } }
```

### With the sparse-ui CLI

The npm package is not published yet, so run the CLI from a clone. It has no dependencies.

```bash
git clone https://github.com/SparseCore/sparse-ui
node sparse-ui/packages/cli/bin/sparse-ui.mjs init --cwd my-app
node sparse-ui/packages/cli/bin/sparse-ui.mjs add database dialog toast --cwd my-app
```

Or link it once (`cd sparse-ui/packages/cli && pnpm link --global`) and run `sparse-ui …` inside your app.

| Command | What it does |
| --- | --- |
| `sparse-ui init` | Writes `sparse-ui.json`, `sparse.css` (tokens, imported from your main stylesheet), `lib/utils.ts`, `lib/theme.ts`; installs dependencies |
| `sparse-ui add <names…>` / `--all` | Copies components and the components they need; installs their npm dependencies with your package manager |
| `sparse-ui list [--json]` | Lists the components by group |
| `sparse-ui docs [names…] [--rules] [--all]` | Prints the design rules and usage snippets, with imports rewritten to your aliases |

Flags: `--cwd <dir>`, `--registry <folder or URL>`, `--overwrite`, `--dry-run`, `--no-install`.

### With the shadcn CLI

Every item is also a [shadcn registry item](https://ui.shadcn.com/docs/registry).

1. shadcn reads the `@/` alias from the **root** `tsconfig.json`, so add it there too (Vite's root file has none):

   ```json
   "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } }
   ```

2. Add the `@sparse` namespace to `components.json` (`pnpm dlx shadcn@latest init` writes this file):

   ```json
   {
     "registries": {
       "@sparse": "https://raw.githubusercontent.com/SparseCore/sparse-ui/main/public/r/{name}.json"
     }
   }
   ```

3. Add the tokens, the utils and the components you need:

   ```bash
   pnpm dlx shadcn@latest add @sparse/style @sparse/utils @sparse/database
   ```

4. Import the tokens. They go to `src/styles/sparse.css`, which already imports Tailwind, so it replaces
   `@import "tailwindcss"` in `src/index.css`:

   ```css
   @import "./styles/sparse.css";
   ```

### App root

```tsx
// main.tsx
createRoot(document.getElementById('root')!).render(
  <TooltipProvider>
    <ToastProvider>
      <ConfirmProvider>
        <App />
      </ConfirmProvider>
    </ToastProvider>
  </TooltipProvider>,
);
```

`ConfirmProvider` is used by `confirm`, `table` and `database`: every delete asks first.

## Point an AI at it

Give your agent one line:

> Build the UI with sparse-ui. Read `docs/rules.md` (or run `sparse-ui docs --rules`) and follow it exactly,
> then add only the components you need with `sparse-ui add <names>`. Keep the app's own layout.

| File | For |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Workflow, imports, app root and the hard rules, short |
| [`docs/rules.md`](docs/rules.md) | The full design rules: philosophy, when to use each pattern, type, size, colour, words, states, done checklist |
| [`llms.txt`](llms.txt) / [`llms-full.txt`](llms-full.txt) | An index, and the rules plus every component's usage in one file |

## Work on the kit

```bash
pnpm install
pnpm dev              # gallery at http://localhost:1441, renders registry/ directly
pnpm build:registry   # registry.json + registry/** → public/r/*.json, llms*.txt, the CLI's copy
pnpm typecheck
```

| Path | What it holds |
| --- | --- |
| `registry/` | The component sources, one file each, with shadcn-style `@/` imports |
| `registry.json` | The manifest: dependencies, group, description and usage for each item |
| `public/r/` | Built items in the shadcn registry-item format; host it to install from a URL |
| `packages/cli/` | The `sparse-ui` CLI (zero dependencies) |
| `apps/docs/` | The gallery |

To add a component: write `registry/ui/<name>.tsx`, add an item with `docs` to `registry.json`, add a demo in
`apps/docs/src/demos.tsx`, then run `pnpm build:registry && pnpm typecheck`.

## License

[PolyForm Noncommercial 1.0.0](LICENSE). You may use, change and share sparse-ui for any **noncommercial**
purpose: personal projects, study, research, hobby work, and use by charities, schools and public bodies.

**Commercial use needs a separate written license from SparseCore.** To ask for one,
[open an issue](https://github.com/SparseCore/sparse-ui/issues/new?title=Commercial%20license).

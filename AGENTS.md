# sparse-ui — guide for AI agents

You are building UI with **sparse-ui**: copy-in React components (Tailwind 4 + Radix) in the SparseCore look.
Like shadcn, the components are copied into the app and owned by it; there is no runtime package to import.

## Workflow

1. **Read the rules first**: `pnpm dlx sparse-ui docs --rules` (also `docs/rules.md`, or `llms-full.txt` for
   rules + every component in one file). Follow them exactly; they override your defaults.
2. **Write one line before coding**: `Layout kept: <canvas | editor | list | wizard | single window …>`.
   Restyle inside that layout. Do not add a sidebar, table, side preview or dashboard unless the rules'
   "Use when" for that pattern is true.
3. **Set up** (once per app): `pnpm dlx sparse-ui init`. It writes `sparse-ui.json`, `sparse.css` (tokens),
   `lib/utils.ts`, `lib/theme.ts`, wires the main stylesheet and installs dependencies with the app's package manager.
4. **Add only what you use**: `pnpm dlx sparse-ui list`, then `pnpm dlx sparse-ui add button dialog toast …`.
   Dependencies between components are installed automatically.
5. **Look up usage** instead of guessing props: `pnpm dlx sparse-ui docs <name>`.
6. **Check** with the done checklist at the end of the rules: screenshots at 1280×800 in light and dark.

## Imports (after `add`)

```tsx
import { Button } from '@/components/ui/button';
import { Dialog, DialogActions } from '@/components/ui/dialog';
import { Pill, TagPill } from '@/components/ui/pill';
import { cn, day, relative, modKey } from '@/lib/utils';
```

One file per component in `src/components/ui/<name>.tsx`. Aliases come from `sparse-ui.json`.

## App root

```tsx
// main.tsx
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToastProvider } from '@/components/ui/toast';
import { ConfirmProvider } from '@/components/ui/confirm';
import { applyTheme, storedTheme } from '@/lib/theme';
import './index.css';

applyTheme(storedTheme());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(storedTheme()));

createRoot(document.getElementById('root')!).render(
  <TooltipProvider><ToastProvider><ConfirmProvider><App /></ConfirmProvider></ToastProvider></TooltipProvider>,
);
```

Also put the no-flash theme script in `index.html` `<head>` (see `sparse-ui docs theme`), render one
`<CommandPalette>` and wrap screens in `<ErrorBoundary>`. `ConfirmProvider` is needed by `confirm`, `table` and
`database` (every delete asks first).

`editor` is several files (`editor*.ts`, `editor.css`, `markdown-view.tsx`) that import each other with `./`
paths; keep them together in the ui folder. `editor.tsx` imports `editor.css` itself.

## Hard rules (the short version)

- Token classes only (`bg-card`, `text-muted-foreground`, `text-faint`, `border-border`, `bg-signal`,
  `text-green` + `bg-green-soft` …). No raw hex, no zinc/slate greys, no gradients, glass or glow.
- 13px body (`text-[13px]`), titles in `font-heading text-[14px]` (interface font, weight 500; never name a font), `h-8` rows and inputs,
  `h-7` small buttons, `h-5` pills, `h-12` headers. Never bigger "for readability".
- One `variant="primary"` button per view. Colour only for status, groups, AI (purple) or the primary action.
- Lucide icons only, `size-4` / `size-3.5` / `size-3`.
- Motion only to show a change (100–300 ms, no bounce, no loops); the `motion` items need the `motion` package.
- No native date input, `<select>` or checkbox: use `DateField`/`DatePicker`, `Select`, `Checkbox`.
- Every empty list renders `<Empty>`; errors are `toast(text, 'error')` that say what to do next.
- Dates as `day(iso)` → "14 Mar 2031"; numbers `tabular-nums`; long text `truncate` + `title`.
- Sentence case, plain words, buttons named by their action, no `…` in labels; a pending submit uses `<Button loading>`.

## Editing components

The copied files belong to the app: change them when the app needs it, but keep the class values from
the rules. If you need a new primitive, build it from the same tokens and sizes (look at `button.tsx`,
`input.tsx` and `menu.tsx` for the pattern) rather than pulling in another component library.

## Working on the kit itself

Every registry item has `apps/docs/src/examples/<name>.tsx`: at least 3 examples, each an exported function
under a `/** Title` doc comment. The gallery shows each example's own source, so write them as code an app
would copy. `pnpm check` runs the typecheck, the icon check (Lucide only, no text symbols as icons) and the
examples check (coverage, and every shown snippet compiles on its own).

## Without the CLI

Each item is a JSON file in `public/r/<name>.json` (shadcn registry-item format, file contents inlined).
With the shadcn CLI: add `"registries": { "@sparse": "<host>/r/{name}.json" }` to `components.json`, then
`pnpm dlx shadcn@latest add @sparse/button`.

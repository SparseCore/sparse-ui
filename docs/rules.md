# sparse-ui design rules

sparse-ui gives an app the SparseCore **look and feel**, not a layout. The look is **dense, calm, exact**:
a well-kept Notion workspace with Linear's precision. Small type, hairline borders, warm paper neutrals,
colour only where it says something. Never generic, glossy or "AI made"; never too big, too bright or too round.

## Philosophy (decides every case the rules do not cover)

1. **Density with calm.** A lot fits on one screen, with no noise. Hairlines instead of boxes; whitespace only where it groups things.
2. **Colour carries meaning.** Neutrals do the layout. A hue appears only for status, a type or group, AI, or the single primary action.
3. **Show it, do not tell it.** Previews, pills and hover cards before paragraphs. Empty states show an icon and the next step.
4. **Keyboard first, mouse friendly.** Ctrl/⌘K palette, Esc closes the top layer, shortcuts shown as `<Kbd>`.
5. **Stable and exact.** Nothing jumps, wraps or overlaps. Numbers are `tabular-nums`. Dates are unambiguous.
6. **Local, quiet, trustworthy.** No marketing tone. Errors say what happened and what to do.

## The app keeps its own layout

A canvas stays a canvas, an editor stays an editor, a single window stays one window. Restyle what exists.
Add a **pattern** (`sidebar`, `page-frame`, `data-table`, `database`, `month-calendar`, `peek-panel`, `hover-preview`, `stat`, `tree`, `editor`) only when the
product needs that structure anyway:

| Pattern | Use when | Not for |
| --- | --- | --- |
| `sidebar` | Several top-level views or collections | Canvas, editor, tool window |
| `page-frame` | A screen needs a title and page actions | Full-bleed surfaces (use a floating toolbar) |
| `data-table` | Main content is many records with fields | Free-form or spatial content |
| `database` | Users define their own records and typed fields (Notion-like) | A fixed list with known fields (use `data-table`) |
| `month-calendar` | Records have dates and the month is the question | Time-of-day scheduling |
| `peek-panel` | Records are inspected without leaving the list | Apps with inline detail views |
| `hover-preview` | Record names appear in text and a glance helps | Everything else |
| `stat` | The first question is "how much / how many" | Tools that open straight into work |
| `tree` | Records nest (pages, folders) and users arrange them | Flat lists (use a list or `sortable-list`) |
| `editor` | Users write long text: notes, docs, descriptions | One-line fields, short comments (`Input` / `Textarea`); read-only text (`MarkdownView`) |
| `command-palette` | Almost every app (costs no layout space) | — |

## Choosing a control

| Need | Use | Not |
| --- | --- | --- |
| One of 2–5 options, all worth seeing | `RadioGroup` (or `ToggleGroup` for a view or mode switch) | `Select` |
| One of up to ~10 known options | `Select` | `Combobox` |
| One of many, or users add their own | `Combobox` (`multiple` for several, `onCreate` to add) | A long `Select` |
| Several tags on one record | `Combobox multiple` in forms, `TagEditor` inline | Checkbox lists |
| On / off that applies at once | `Switch` | A checkbox with a Save button |
| A number in a range where feel beats precision | `Slider` with the value shown next to it | `Slider` alone |
| Switch between panels of content | `Tabs` | `ToggleGroup` |
| A message that stays in the page | `Callout` | A toast |
| A result that passes | `toast` | A `Callout` |
| A long form or settings that block the page | `Sheet` | A tall `Dialog` |
| A record next to its list, not blocking | `PeekPanel` | `Sheet` |
| Loading longer than ~300 ms | `Skeleton` / `SkeletonRows` in the real layout | A spinner in an empty page |

## Drag and drop

Every drag has a second way that is not a drag: a keyboard path (`SortableList` grips take ↑ / ↓) or a menu
item ("Move to…" in the row's ⋯ and right-click menus). Show where the item lands with a 2px `bg-signal` line, or a
`bg-signal-soft` target for "inside". Files: `DropZone` where upload is the task, `FileDrop` over an area that
also takes files (a page, a list); both check `accept` and `maxSize` and say why a file was refused.

## Deleting

Every delete or remove asks first with `useConfirm()` (from `confirm`): title names the thing in quotes, body says
what happens, the red button repeats the verb ("Delete row"). Never `window.confirm`.

## Type

Root 14px. One interface font for text and titles: Space Grotesk by default, Inter when the app sets
`<html data-font="inter">` (`applyFont`, `FontSwitch`). Never name a font in a component: use `font-sans` for text and
`font-heading` for titles, both read `--font-ui`. Space Mono (`font-mono`) is for code, IDs and dates in tables.
Titles are weight 500 with -0.01em tracking (set on `.font-heading`); hierarchy comes from size and colour.
`cv11` + `ss01` are on globally for Inter; they do not change Space Grotesk. Never `font-bold`; `font-medium` (500) for emphasis, `font-semibold` (600) at most.
Six sizes only, no half pixels: 11, 12, 13, 14, 16, 20.

| Role | Class |
| --- | --- |
| Hero title, stat value | `font-heading text-[20px]` (+ `tabular-nums leading-none` for figures) |
| Panel / detail title | `font-heading text-[16px]` |
| Page / dialog title | `font-heading text-[14px]` |
| Body, rows, buttons, inputs, descriptions | `text-[13px]` |
| Table headers, pills, tooltips, field labels, section labels, counts, hints | `text-[12px]` (`text-faint` for meta) |
| IDs, codes, tiny badges | `font-mono text-[12px]` / `text-[11px]` |

## Size and shape

- Rows, inputs, default buttons `h-8`; list items and small buttons `h-7`; icon buttons `size-7` / `size-6`;
  pills `h-5`; section labels `h-6`; page and panel headers `h-12`; panel toolbars `h-9`.
- Gaps `gap-1`…`gap-3`. Icons: `size-4` in nav and buttons, `size-3.5` in headers, rows and dense controls,
  `size-3` in pills, `size-8 strokeWidth={1.5}` for empty states. **Lucide only.**
- Radius by size, and nested radius adds up (inner = outer − padding, never under 4px): `rounded` 4px keycaps and
  tags; `rounded-md` 6px for `h-7` and smaller controls and for segments inside a `p-0.5` switch; `rounded-lg` 8px
  for `h-8` controls (inputs, selects, `size="md"` buttons), segmented switches, row lists, and rows inside a `p-1`
  menu; `rounded-xl` 12px for cards (`<Card>`, `<Stat>`), menus, popovers, toasts and dialogs.
- Spacing on the 4px grid (2px nudges inside small controls). An odd value stays only when it exactly fits, such as
  a 31px bar inside a 32px header with a 1px border.
- `border-border` hairlines everywhere. Shadows: none on in-page cards, `shadow-xs` on controls, `shadow-md` only
  as the hover lift of a card with actions (`<Card lift>`), `shadow-lg`/`shadow-xl` (one soft float shadow) on
  floating layers.
- Notched card (`<Card notch={<NotchBadge …/>}>`): only when the badge says something about that card (done, a
  trend, an unread count, the owner) or is a button that acts on it. One or two per view, never every card in a
  grid. Solid badge for news (done, unread), soft for context, gray for a button; always give it a `label`.
- An empty list that would be a card uses `<Empty framed>`: a dashed card over a faint dot grid.

## Colour (token classes only, never raw hex)

- Surfaces: `bg-background` page, `bg-card` cards/inputs, `bg-popover` floating layers, `bg-sidebar` side and
  tool panels, `bg-muted` wells/code, `bg-hover` every hover and active row.
- Text: `text-foreground`, `text-muted-foreground` secondary, `text-faint` labels/counts/placeholders.
- `signal` (orange) is the brand: the one primary button per view, selection (`bg-signal-soft`), focus ring, switches, the logo square.
- Status: text `text-<hue>` on `bg-<hue>-soft`. green ok/done, amber warning/soon, red error/delete,
  blue info/links, purple AI, teal and pink for groups, `bg-gray-soft` neutral. Use `<Pill tone=…>`.
- Groups (types, projects) get a stable hue; user tags use `tagTone(name)`.
- Coloured buttons: `<Button tone=…>` uses the status meanings above: green approve/confirm, red delete/reject,
  blue send, amber a risky but allowed action, purple AI. The tone and the label say the same thing, so colour is
  never the only cue. Keep one solid (`variant="primary"`) per action group; a second outcome is `subtle` with its
  tone, like Reject next to Approve.

## Motion

Motion shows what changed; it never decorates. `tw-animate-css` for layers: `animate-in fade-in`, plus `zoom-in-95`
for floating layers and `slide-in-from-right-4` for side panels, with a 100 ms `animate-out` on close (the kit's
layers already have both). Fast (100–300 ms), no bounce, no loops. `prefers-reduced-motion` turns it off
(already in `sparse.css`; the motion items check it too).

The **motion** items need the `motion` package; add them only where the change is the point:

| Item | Use when | Not for |
| --- | --- | --- |
| `animated-number` | A total or count changes while the user watches (filters, live data); with `from={0}`, the 2–4 summary tiles at the top of an overview count up once | Any other number that only loads once |
| `motion-list` | Rows are added, removed or reordered by the user and they should see where things went | Virtualized or long lists (over ~200 rows) |
| `animated-height` | Content under other content opens, closes or switches, and the jump would lose the user's place | Layers (they float) |
| `animated-tabs` | The tab switch is the main control of the view | Every tab strip (plain `Tabs` is fine) |

`<Card lift>` raises a card 1px on hover (150 ms); that is the only hover motion on surfaces.

Never: entrance animations on page load, staggered reveals, parallax, shimmer, glow, gradients, marquees, or motion
that loops.

## Words

Plain, short, sentence case. No exclamation marks, no "Oops". Labels, titles, hints, captions, toasts and
one-sentence empty states end without a period; only text of several sentences keeps its periods. Buttons name the action ("Add files", "Lock now").
No `…` in labels, menu items or placeholders ("Rename", "Filter", not "Rename…"). Dates "14 Mar 2031" (`day()`), relative "3 min ago" (`relative()`).

## States

- Every list or panel that can be empty renders `<Empty icon title>` with the next step.
- Loading keeps the box size and says "Loading". A button that waits on the server keeps its label and gets
  `loading` (spinner, `aria-busy`, disabled); never swap the label for "Saving…".
- Errors: a toast that stays (`toast(text, 'error')`) and says what to do. Success toasts vanish.
- A broken screen shows `<ErrorBoundary>`, never a blank window.

## Layout stability

Popups, tabs, cards and panels never change size when data loads. Nothing overlaps, wraps a row, or is cut off
at 1280×800 and at 1024 wide: truncate with `truncate` + `title`. A side panel leaves the main surface ≥ 440px.

## Do not

- Add a sidebar, table, side preview or dashboard because a reference has one.
- Use native `<input type="date">`, bare `<select>` or `<input type="checkbox">`: use `DatePicker`/`DateField`, `Select`, `Checkbox`.
- Use shadcn defaults (zinc greys, 10px radius, 14–16px body, big padding), gradients, glass, glow, emoji icons,
  coloured section backgrounds, or more than one accent per element.
- Make it bigger "for readability". Density is the point; contrast is checked instead.
- Invent tokens. A truly new hue goes in both `:root` and `.dark` with a `-soft` pair (chroma 0.09–0.22, soft 15–28%), text contrast ≥ 4.5:1.

## Done checklist

Screenshot at 1280×800 in light and dark, then check: 13px body and 500-weight titles in the interface font; h-8 rows; one
primary button; every status is a pill with an icon; Lucide only; hairlines; no native pickers; nothing
overlaps or wraps; empty/loading/error states exist; Ctrl/⌘K and Esc work; focus rings visible; console clean.

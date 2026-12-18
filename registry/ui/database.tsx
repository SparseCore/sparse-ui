'use client';
import {
  ArrowDown, ArrowUp, Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Kanban, List, Maximize2, MoreHorizontal, Pin, PinOff, Plus, Search, Table2, Trash2, Type, X,
} from 'lucide-react';
import { ContextMenu, DropdownMenu } from 'radix-ui';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ActionContextMenu, ActionDropdown, menuItemClass, menuPanelClass, type MenuAction } from '@/components/ui/action-menu';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useConfirm } from '@/components/ui/confirm';
import { ColumnHeader, ResizeHandle, newColumnId } from '@/components/ui/database-column';
import { FilterButton, PropertiesButton, calc, calcsFor, frozenCell, frozenRow, useFreezeOffsets, visibleRows, type Calc, type Freeze, type Offsets } from '@/components/ui/database-tools';
import { PropEditor, PropValueView, type DbRow, type DbView, type PropDef, type PropValue, type RowPatch, type SelectOption } from '@/components/ui/database-values';
import { Empty } from '@/components/ui/empty';
import { NamedIcon } from '@/components/ui/icon-picker';
import { Input } from '@/components/ui/input';
import { MonthCalendar } from '@/components/ui/month-calendar';
import { Pill, toneClass } from '@/components/ui/pill';
import { Select } from '@/components/ui/select';
import { renderRows, useVirtualRows } from '@/components/ui/virtual-rows';
import { cn } from '@/lib/utils';

/* PATTERN. A Notion-like database: records with typed columns (text, number, select, multi-select,
   status, date, checkbox, person, URL), shown as a table (inline editing, totals, resize, freeze,
   select and delete), a board (drag between lanes), a list or a month calendar; with search,
   filters, sorting, hidden columns and pages of rows. Use when users define their own records and
   fields. For a fixed list of records with known fields, use `data-table`; for a grid of text, `table`.

   It is controlled: you own `schema`, `rows` and `view` and get every change through callbacks, so
   you can save them anywhere. For local state, spread `useDatabaseState(initial)` into it. */

export interface DatabaseProps {
  schema: PropDef[];
  rows: DbRow[];
  view: DbView;
  onSchemaChange(schema: PropDef[]): void;
  onViewChange(patch: Partial<DbView>): void;
  /** Row id → what changed. Many rows at once when a column's type or option changes. */
  onRowsChange(changes: Record<string, RowPatch>): void;
  /** Make a row with these values; return its id to open it (when `onOpen` is set). */
  onAddRow(props: Record<string, PropValue>): string | void | Promise<string | void>;
  /** Already confirmed with the user. */
  onDeleteRows(ids: string[]): void | Promise<void>;
  /** Open a row (its page, a side panel…). Adds "Open" buttons and opens new rows. */
  onOpen?(id: string): void;
  /** More actions for a row's "⋯" and right-click menus (Duplicate, Copy link…). */
  rowActions?(row: DbRow): MenuAction[];
  /** A heading above the toolbar, with the row count beside it. */
  title?: ReactNode;
  /** Buttons at the right of the toolbar, before New (Import…). */
  toolbar?: ReactNode;
  /** Layouts to offer. Default: all four. */
  layouts?: NonNullable<DbView['layout']>[];
  /** Max height of the table's scroll box. Default 70vh. */
  maxHeight?: string;
  className?: string;
}

const LAYOUTS = [
  ['table', Table2, 'Table'],
  ['board', Kanban, 'Board'],
  ['list', List, 'List'],
  ['calendar', Calendar, 'Calendar'],
] as const;

export function Database(props: DatabaseProps) {
  const { schema, rows, view, onViewChange: setView, onAddRow, onOpen, title, toolbar, layouts = ['table', 'board', 'list', 'calendar'], className } = props;
  const layout = view.layout && layouts.includes(view.layout) ? view.layout : layouts[0]!;
  const [search, setSearch] = useState('');
  const [pageIdx, setPageIdx] = useState(0);
  const pageSize = view.page_size ?? DEFAULT_SIZE;
  const shown = useMemo(() => visibleRows(schema, rows, view, search), [schema, rows, view, search]);
  const add = async (values: Record<string, PropValue> = {}) => {
    const id = await onAddRow(values);
    if (id && onOpen) onOpen(id);
  };

  // Table and list show one page of rows; search, filters and sort apply to all rows.
  const pages = pageSize > 0 ? Math.max(1, Math.ceil(shown.length / pageSize)) : 1;
  const current = Math.min(pageIdx, pages - 1);
  const shape = JSON.stringify([search, view.filters ?? [], view.sort ?? null, pageSize]);
  useEffect(() => setPageIdx(0), [shape]);
  const paged = pageSize > 0 ? shown.slice(current * pageSize, (current + 1) * pageSize) : shown;
  const pager = <Pager total={shown.length} all={rows.length} page={current} pages={pages} size={pageSize} onPage={setPageIdx} onSize={(n) => setView({ page_size: n })} />;
  const menu = useRowMenu(props);

  return (
    <div className={cn('min-w-0', className)}>
      {title && (
        <div className="mb-1 flex h-8 items-center gap-2">
          <div className="min-w-0 truncate font-heading text-[16px]">{title}</div>
          <span className="text-[12px] tabular-nums text-faint">{shown.length === rows.length ? rows.length : `${shown.length} of ${rows.length}`}</span>
        </div>
      )}
      <div className="mb-2 flex min-h-8 flex-wrap items-center gap-1">
        {layouts.length > 1 &&
          LAYOUTS.filter(([id]) => layouts.includes(id)).map(([id, Icon, label]) => (
            <Button key={id} variant={layout === id ? 'subtle' : 'ghost'} size="sm" aria-pressed={layout === id} onClick={() => setView({ layout: id })}>
              <Icon /> {label}
            </Button>
          ))}
        <div className="ml-auto flex flex-wrap items-center gap-1">
          {toolbar}
          <FilterButton schema={schema} view={view} setView={setView} />
          {layout === 'table' && <PropertiesButton schema={schema} view={view} setView={setView} />}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1.5 size-4 text-faint" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="h-7 w-36 pl-7" aria-label="Search rows" />
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={() => void add()}>
          <Plus /> New
        </Button>
      </div>
      {layout === 'table' && (
        <>
          <TableLayout {...props} shown={paged} all={shown} menu={menu} addRow={() => void add()} />
          {pager}
        </>
      )}
      {layout === 'board' && <BoardLayout {...props} shown={shown} menu={menu} add={add} />}
      {layout === 'calendar' && <CalendarLayout {...props} shown={shown} menu={menu} add={add} />}
      {layout === 'list' && (
        <>
          <div className="divide-y divide-border rounded-lg border border-border">
            {shown.length === 0 && (
              <Empty icon={List} title={rows.length ? 'No rows match' : 'No rows yet'}>
                {rows.length ? 'Change the search or the filters.' : 'Press New to add one.'}
              </Empty>
            )}
            {paged.map((r) => (
              <ActionContextMenu key={r.id} actions={menu(r)}>
                <button type="button" onClick={() => onOpen?.(r.id)} className="flex h-9 w-full items-center gap-2 px-3 text-left text-[13px] hover:bg-hover">
                  <NamedIcon icon={r.icon} />
                  <span className={cn('min-w-0 flex-1 truncate', !r.title && 'text-faint')}>{r.title || 'Untitled'}</span>
                  {schema
                    .filter((c) => c.kind !== 'text')
                    .slice(0, 3)
                    .map((c) => (
                      <span key={c.id} className="flex max-w-40 shrink-0 justify-end overflow-hidden text-[13px] text-muted-foreground">
                        <PropValueView def={c} value={r.props[c.id]} />
                      </span>
                    ))}
                </button>
              </ActionContextMenu>
            ))}
          </div>
          {pager}
        </>
      )}
    </div>
  );
}

/** The actions of one row: Open, your extras, then Delete (asks first). */
function useRowMenu({ onOpen, rowActions, onDeleteRows }: DatabaseProps) {
  const confirm = useConfirm();
  return (r: DbRow, extra: MenuAction[] = []): MenuAction[] => [
    ...(onOpen ? [{ label: 'Open', icon: Maximize2, run: () => onOpen(r.id) }] : []),
    ...(rowActions?.(r) ?? []),
    ...extra,
    {
      label: 'Delete',
      icon: Trash2,
      danger: true,
      run: () =>
        void confirm({ title: `Delete "${r.title || 'Untitled'}"?`, body: 'The row and its values are deleted.', action: 'Delete row' }).then((ok) => {
          if (ok) void onDeleteRows([r.id]);
        }),
    },
  ];
}

type RowMenu = ReturnType<typeof useRowMenu>;

/* Table ------------------------------------------------------------------- */

function TableLayout({ schema, rows, view, onViewChange: setView, onSchemaChange: setSchema, onRowsChange, onDeleteRows, onOpen, maxHeight = '70vh', shown, all, menu, addRow }: DatabaseProps & { shown: DbRow[]; all: DbRow[]; menu: RowMenu; addRow(): void }) {
  const confirm = useConfirm();
  const hidden = new Set(view.hidden ?? []);
  const visible = schema.filter((c) => !hidden.has(c.id));
  // Saved widths win; while a column is dragged its CSS variable gives live feedback.
  const width = (id: string, fallback: string) => `var(--col-${id}, ${view.widths?.[id] ? `${view.widths[id]}px` : fallback})`;
  const cols = `32px ${width('title', 'minmax(240px,1.6fr)')} ${visible.map((c) => width(c.id, c.kind === 'checkbox' ? '90px' : c.kind === 'date' ? '150px' : 'minmax(150px,1fr)')).join(' ')} 40px`;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const freeze: Freeze = { cols: Math.min(view.freeze_cols ?? 0, visible.length + 1), rows: Math.min(view.freeze_rows ?? 0, shown.length) };
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const offsets = useFreezeOffsets(box, freeze, [shown.length, cols]);
  // Rows are 32px plus a 1px border; the 32px header sits above them in the scroll box.
  const fc = (i: number) => frozenCell(i, freeze, offsets);
  const colFreeze = (track: number) => ({ frozen: freeze.cols === track, toggle: () => setView({ freeze_cols: freeze.cols === track ? 0 : track }) });
  const freezeAction = (i: number): MenuAction =>
    freeze.rows === i + 1
      ? { label: 'Unfreeze rows', icon: PinOff, section: true, run: () => setView({ freeze_rows: 0 }) }
      : { label: i === 0 ? 'Freeze this row' : `Freeze rows 1–${i + 1}`, icon: Pin, section: true, run: () => setView({ freeze_rows: i + 1 }) };
  // Rows that left the view (filtered, deleted) leave the selection too.
  const chosen = shown.filter((r) => selected.has(r.id));
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOn = shown.length > 0 && chosen.length === shown.length;
  const deleteChosen = async () => {
    const list = chosen;
    const what = list.length === 1 ? `"${list[0]?.title || 'Untitled'}"` : `${list.length} rows`;
    if (!(await confirm({ title: `Delete ${what}?`, body: list.length === 1 ? 'The row and its values are deleted.' : 'The rows and their values are deleted.', action: list.length === 1 ? 'Delete row' : 'Delete rows' }))) return;
    setSelected(new Set());
    await onDeleteRows(list.map((r) => r.id));
  };
  const setProp = (r: DbRow, key: string, v: PropValue) => onRowsChange({ [r.id]: { props: { [key]: v } } });
  const setOptions = (colId: string, options: SelectOption[]) => setSchema(schema.map((c) => (c.id === colId ? { ...c, options } : c)));
  const addColumn = () => setSchema([...schema, { id: newColumnId(), name: `Column ${schema.length + 1}`, kind: 'text', options: [] }]);

  return (
    <div className="relative">
      {chosen.length > 0 && (
        // Laid over the column headers (after the select-all box), so the table does not move.
        <div className="absolute left-[33px] right-px top-px z-40 h-[31px] overflow-hidden rounded-tr-lg bg-card" role="toolbar" aria-label="Selected rows">
          <div className="flex h-full items-center gap-2 bg-signal-soft px-2 text-[13px]">
            <span className="font-medium tabular-nums">{chosen.length === 1 ? '1 row selected' : `${chosen.length} rows selected`}</span>
            <Button variant="danger" size="sm" className="h-6" onClick={() => void deleteChosen()}>
              <Trash2 /> Delete
            </Button>
            <Button variant="ghost" size="sm" className="ml-auto h-6" onClick={() => setSelected(new Set())}>
              Clear selection
            </Button>
          </div>
        </div>
      )}
      {/* One scroll box for both directions, so the header and frozen rows and columns can stick. */}
      <div ref={scroller} style={{ maxHeight }} className="overflow-auto overscroll-contain rounded-lg border border-border">
        <div ref={box} className="relative min-w-fit" data-db-table>
          <div
            data-db-head
            className="sticky top-0 z-30 grid h-8 items-center border-b border-border text-[12px] text-muted-foreground [--tint:color-mix(in_oklab,var(--muted)_75%,transparent)] [background:linear-gradient(var(--tint),var(--tint)),var(--background)]"
            style={{ gridTemplateColumns: cols }}
          >
            <div {...fc(0)} className={cn('flex h-8 items-center justify-center', fc(0).className)} title={allOn ? 'Select none' : 'Select all rows'}>
              <Checkbox aria-label="Select all rows" checked={allOn ? true : chosen.length ? 'indeterminate' : false} onCheckedChange={() => setSelected(allOn || chosen.length ? new Set() : new Set(shown.map((r) => r.id)))} />
            </div>
            <div {...fc(1)} className={cn('relative flex h-8 min-w-0', fc(1).className)}>
              <NameHeader sort={view.sort?.prop === 'title' ? view.sort : null} onSort={(desc) => setView({ sort: desc === null ? null : { prop: 'title', desc } })} freeze={colFreeze(1)} />
              <ResizeHandle id="title" view={view} setView={setView} />
            </div>
            {visible.map((c, j) => (
              <ColumnHeader
                key={c.id}
                col={c}
                index={schema.indexOf(c)}
                schema={schema}
                rows={rows}
                sort={view.sort?.prop === c.id ? view.sort : null}
                view={view}
                setView={setView}
                setSchema={setSchema}
                onRowsChange={onRowsChange}
                freeze={colFreeze(j + 2)}
                cell={fc(j + 2)}
              />
            ))}
            <button type="button" aria-label="Add a column" title="Add a column" onClick={addColumn} className="flex h-8 items-center justify-center border-l border-border hover:bg-hover">
              <Plus className="size-3.5" />
            </button>
          </div>
          {shown.length === 0 && (
            <Empty icon={Table2} title={rows.length ? 'No rows match' : 'No rows yet'}>
              {rows.length ? 'Change the search or the filters.' : 'Press New, or New row below, to add one.'}
            </Empty>
          )}
          <TableBody
            count={shown.length}
            scroller={scroller}
            pinned={freeze.rows}
            row={(i, measure) => {
              const r = shown[i]!;
              return (
                <TableRow
                  key={r.id}
                  r={r}
                  i={i}
                  measure={measure}
                  cols={cols}
                  visible={visible}
                  freeze={freeze}
                  offsets={offsets}
                  selected={selected.has(r.id)}
                  anyChosen={chosen.length > 0}
                  menu={menu}
                  freezeAction={freezeAction}
                  toggle={toggle}
                  onRowsChange={onRowsChange}
                  onOpen={onOpen}
                  setProp={setProp}
                  setOptions={setOptions}
                />
              );
            }}
          />
          <button type="button" onClick={addRow} className="flex h-8 w-full items-center gap-1.5 px-3 text-[13px] text-faint hover:bg-hover hover:text-muted-foreground">
            <Plus className="size-3.5" /> New row
          </button>
          <div className="grid h-8 items-center border-t border-border text-[12px] text-faint" style={{ gridTemplateColumns: cols }}>
            <span />
            <span className="px-2 tabular-nums">{all.length === 1 ? '1 row' : `${all.length.toLocaleString()} rows`}</span>
            {visible.map((c) => (
              <TotalCell key={c.id} col={c} what={(view.calcs?.[c.id] ?? 'none') as Calc} values={all.map((r) => r.props[c.id])} onPick={(w) => setView({ calcs: { ...view.calcs, [c.id]: w } })} />
            ))}
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

/** h-8 in px: 2rem, and sparse.css sets the root to 14px. Read once, so an app that changes it still fits. */
const rowUnit = () => (typeof document === 'undefined' ? 28 : 2 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 14));

/** Owns the virtualizer, so a scroll step re-renders only this list and the rows that enter it,
 * not the header, the totals and every row already on screen. */
function TableBody({ count, scroller, pinned, row }: { count: number; scroller: RefObject<HTMLDivElement | null>; pinned: number; row(i: number, measure: (el: Element | null) => void): ReactNode }) {
  // A row is h-8 plus a 1px border; the h-8 header sits above the rows in the scroll box.
  const unit = useMemo(rowUnit, []);
  const estimate = useCallback(() => unit + 1, [unit]);
  const virtual = useVirtualRows({ count, scroll: scroller, estimate, margin: unit, pinned });
  return <>{renderRows(virtual, (i) => row(i, virtual.measure))}</>;
}

type TableRowProps = {
  r: DbRow;
  i: number;
  measure(el: Element | null): void;
  cols: string;
  visible: PropDef[];
  freeze: Freeze;
  offsets: Offsets;
  selected: boolean;
  anyChosen: boolean;
  menu: RowMenu;
  freezeAction(i: number): MenuAction;
  toggle(id: string): void;
  onRowsChange: DatabaseProps['onRowsChange'];
  onOpen: DatabaseProps['onOpen'];
  setProp(r: DbRow, key: string, v: PropValue): void;
  setOptions(colId: string, options: SelectOption[]): void;
};

/** Memoised: while scrolling, its props keep their identity, so rows already on screen skip rendering. */
const TableRow = memo(function TableRow({ r, i, measure, cols, visible, freeze, offsets, selected, anyChosen, menu, freezeAction, toggle, onRowsChange, onOpen, setProp, setOptions }: TableRowProps) {
  const fc = (j: number) => frozenCell(j, freeze, offsets);
  const fr = frozenRow(i, freeze, offsets);
  const actions = menu(r, [freezeAction(i)]);
  return (
    <ActionContextMenu actions={actions}>
      <div
        ref={measure}
        data-index={i}
        data-db-row
        className={cn(
          'group grid min-h-8 items-center border-b border-border bg-[var(--tint)] text-[13px] [--tint:transparent] hover:[--tint:color-mix(in_oklab,var(--hover)_50%,transparent)]',
          selected && '[--tint:var(--signal-soft)] hover:[--tint:var(--signal-soft)]',
          fr.className,
        )}
        style={{ gridTemplateColumns: cols, ...fr.style }}
      >
        <div {...fc(0)} className={cn('flex h-8 items-center justify-center', fc(0).className)}>
          <Checkbox
            aria-label={`Select ${r.title || 'Untitled'}`}
            className={cn(!selected && !anyChosen && 'opacity-0 focus-visible:opacity-100 group-hover:opacity-100')}
            checked={selected}
            onCheckedChange={() => toggle(r.id)}
          />
        </div>
        <div {...fc(1)} className={cn('relative flex h-8 min-w-0 items-center gap-1 pl-2 pr-1', fc(1).className)}>
          <NamedIcon icon={r.icon} />
          <TitleCell row={r} onCommit={(t) => onRowsChange({ [r.id]: { title: t } })} />
          {/* Laid over the end of the name on hover, so the name keeps the whole cell the rest of the time. */}
          <div className="absolute right-1 top-1 flex items-center gap-0.5 rounded-md bg-background opacity-0 group-hover:opacity-100 has-[:focus-visible]:opacity-100 has-[[data-state=open]]:opacity-100">
            {onOpen && (
              <Button variant="subtle" size="sm" className="h-6 px-1.5 text-[12px]" onClick={() => onOpen(r.id)} aria-label={`Open ${r.title || 'Untitled'}`}>
                <Maximize2 className="!size-3" /> Open
              </Button>
            )}
            <ActionDropdown actions={actions} label="Row actions" className="flex size-6 shrink-0 items-center justify-center rounded text-faint outline-none hover:bg-hover hover:text-foreground">
              <MoreHorizontal className="size-3.5" />
            </ActionDropdown>
          </div>
        </div>
        {visible.map((c, j) => (
          <div key={c.id} {...fc(j + 2)} className={cn('min-w-0 border-l border-border', fc(j + 2).className)}>
            <PropEditor def={c} value={r.props[c.id]} onChange={(v) => setProp(r, c.id, v)} onOptions={(o) => setOptions(c.id, o)} className="rounded-none" />
          </div>
        ))}
        <div className="h-8 border-l border-border" />
      </div>
    </ActionContextMenu>
  );
});

function TitleCell({ row, onCommit }: { row: DbRow; onCommit(t: string): void }) {
  const [t, setT] = useState(row.title);
  useEffect(() => setT(row.title), [row.title]);
  return (
    <input
      aria-label="Row name"
      value={t}
      placeholder="Untitled"
      onChange={(e) => setT(e.target.value)}
      onBlur={() => t !== row.title && onCommit(t)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') (setT(row.title), (e.target as HTMLInputElement).blur());
      }}
      className="h-7 min-w-0 flex-1 rounded bg-transparent px-1 font-medium outline-none placeholder:font-normal placeholder:text-faint focus:bg-card"
    />
  );
}

/** The Name column header: click to cycle the sort, right-click for sort and freeze. */
function NameHeader({ sort, onSort, freeze }: { sort: { desc: boolean } | null; onSort(desc: boolean | null): void; freeze: { frozen: boolean; toggle(): void } }) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        <button type="button" onClick={() => onSort(sort === null ? false : sort.desc ? null : true)} className="flex h-8 min-w-0 flex-1 items-center gap-1.5 px-3 text-left hover:bg-hover" title="Sort (right-click for more)">
          <Type className="size-3.5 shrink-0" />
          <span className="truncate">Name</span>
          {freeze.frozen && <Pin className="size-3 shrink-0 text-faint" />}
          {sort && (sort.desc ? <ArrowDown className="size-3 shrink-0" /> : <ArrowUp className="size-3 shrink-0" />)}
        </button>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className={menuPanelClass}>
          <ContextMenu.Item className={menuItemClass} onSelect={() => onSort(false)}>
            <ArrowUp /> Sort ascending
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass} onSelect={() => onSort(true)}>
            <ArrowDown /> Sort descending
          </ContextMenu.Item>
          {sort && (
            <ContextMenu.Item className={menuItemClass} onSelect={() => onSort(null)}>
              <X /> Clear sort
            </ContextMenu.Item>
          )}
          <ContextMenu.Separator className="-mx-1 my-1 h-px bg-border" />
          <ContextMenu.Item className={menuItemClass} onSelect={freeze.toggle}>
            {freeze.frozen ? <PinOff /> : <Pin />} {freeze.frozen ? 'Unfreeze columns' : 'Freeze Name column'}
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}

function TotalCell({ col, what: saved, values, onPick }: { col: PropDef; what: Calc; values: (PropValue | undefined)[]; onPick(w: Calc): void }) {
  const options = calcsFor(col.kind);
  // A calculation the column's type does not offer (Sum, after Number became Text) shows nothing.
  // The view keeps it, so changing the type back brings it back.
  const what = options.some((o) => o[0] === saved) ? saved : 'none';
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="group/calc flex h-full min-w-0 items-center justify-end gap-1 border-l border-border px-3 outline-none hover:bg-hover" aria-label={`Total for ${col.name}`}>
        {what === 'none' ? (
          <span className="opacity-0 group-hover/calc:opacity-100">Calculate</span>
        ) : (
          <>
            <span className="truncate">{options.find((o) => o[0] === what)?.[1]}</span>
            <span className="font-medium tabular-nums text-foreground">{calc(what, values)}</span>
          </>
        )}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={2} collisionPadding={8} className={cn(menuPanelClass, 'min-w-44')}>
          {options.map(([w, label]) => (
            <DropdownMenu.Item key={w} className={cn(menuItemClass, w === what && 'font-medium text-signal')} onSelect={() => onPick(w)}>
              {label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/* Pages of rows -------------------------------------------------------------- */

/** Preset rows per page; 0 is All. Any other count can be typed in (Custom). */
const SIZES = [5, 10, 20, 0];
const DEFAULT_SIZE = 20;
const MIN_SIZE = 5;
const MAX_SIZE = 10_000;

function Pager({ total, all, page, pages, size, onPage, onSize }: { total: number; all: number; page: number; pages: number; size: number; onPage(p: number): void; onSize(n: number): void }) {
  const [custom, setCustom] = useState(!SIZES.includes(size));
  const [draft, setDraft] = useState(String(size || ''));
  useEffect(() => {
    setDraft(String(size || ''));
    if (!SIZES.includes(size)) setCustom(true);
  }, [size]);
  // A database that fits in the smallest page needs no pager.
  if (all <= MIN_SIZE) return null;
  const commit = () => {
    const n = Math.round(Number(draft));
    if (Number.isFinite(n) && n >= 1) onSize(Math.min(n, MAX_SIZE));
    else setDraft(String(size || ''));
  };
  const from = total ? page * (size || total) + 1 : 0;
  const to = size ? Math.min(total, (page + 1) * size) : total;
  return (
    <div className="mt-1.5 flex min-h-8 flex-wrap items-center gap-x-2 text-[12px] text-muted-foreground">
      <span className="tabular-nums">
        {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
        {total !== all && <span className="text-faint"> (filtered from {all.toLocaleString()})</span>}
      </span>
      <div className="ml-auto flex items-center gap-1">
        <span className="text-faint">Rows per page</span>
        <Select
          aria-label="Rows per page"
          className="h-7 w-24"
          value={custom ? 'custom' : String(size)}
          onChange={(e) => {
            if (e.target.value === 'custom') return setCustom(true);
            setCustom(false);
            onSize(Number(e.target.value));
          }}
        >
          {SIZES.map((n) => (
            <option key={n} value={String(n)}>
              {n || 'All'}
            </option>
          ))}
          <option value="custom">Custom</option>
        </Select>
        {custom && (
          <Input
            aria-label="Custom rows per page"
            inputMode="numeric"
            className="h-7 w-16 px-2 tabular-nums"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') commit();
            }}
          />
        )}
        <Button variant="ghost" size="icon" aria-label="First page" disabled={page === 0} onClick={() => onPage(0)}>
          <ChevronsLeft />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Previous page" disabled={page === 0} onClick={() => onPage(page - 1)}>
          <ChevronLeft />
        </Button>
        <span className="w-16 text-center tabular-nums">
          {page + 1} / {pages}
        </span>
        <Button variant="ghost" size="icon" aria-label="Next page" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>
          <ChevronRight />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Last page" disabled={page >= pages - 1} onClick={() => onPage(pages - 1)}>
          <ChevronsRight />
        </Button>
      </div>
    </div>
  );
}

/* Board -------------------------------------------------------------------- */

function BoardLayout({ schema, view, onViewChange: setView, onRowsChange, onOpen, shown, menu, add }: DatabaseProps & { shown: DbRow[]; menu: RowMenu; add(p: Record<string, PropValue>): Promise<void> }) {
  const groupable = schema.filter((c) => c.kind === 'status' || c.kind === 'select');
  const group = groupable.find((c) => c.id === view.group_by) ?? groupable[0];
  const [over, setOver] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  if (!group)
    return (
      <Empty icon={Kanban} title="Nothing to group by">
        Add a Status or Select column in the table to see a board
      </Empty>
    );
  const lanes = [{ key: '', option: null as SelectOption | null }, ...group.options.map((o) => ({ key: o.name, option: o as SelectOption | null }))];
  const cardProps = schema.filter((c) => c.id !== group.id && c.kind !== 'text').slice(0, 3);
  return (
    <div>
      {groupable.length > 1 && (
        <div className="mb-2 flex items-center gap-1 text-[12px] text-muted-foreground">
          Group by
          {groupable.map((c) => (
            <Button key={c.id} size="sm" variant={c.id === group.id ? 'subtle' : 'ghost'} className="h-6" onClick={() => setView({ group_by: c.id })}>
              {c.name}
            </Button>
          ))}
        </div>
      )}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {lanes.map(({ key, option }) => {
          const items = shown.filter((r) => (r.props[group.id] ?? '') === key || (!key && !group.options.some((o) => o.name === r.props[group.id])));
          if (!key && !items.length) return null;
          return (
            <div
              key={key || 'none'}
              onDragOver={(e) => (e.preventDefault(), setOver(key))}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const row = shown.find((r) => r.id === dragId);
                if (row && (row.props[group.id] ?? '') !== key) onRowsChange({ [row.id]: { props: { [group.id]: key || null } } });
                setDragId(null);
              }}
              className={cn('flex w-60 shrink-0 flex-col gap-1.5 rounded-lg p-1.5', over === key ? 'bg-signal-soft' : 'bg-muted/60')}
            >
              <div className="flex h-7 items-center gap-2 px-1">
                {option ? <Pill tone={option.color}>{option.name}</Pill> : <span className="text-[12px] text-muted-foreground">No {group.name.toLowerCase()}</span>}
                <span className="text-[12px] tabular-nums text-faint">{items.length}</span>
              </div>
              {items.map((r) => (
                <ActionContextMenu key={r.id} actions={menu(r)}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => (setDragId(r.id), (e.dataTransfer.effectAllowed = 'move'))}
                    onDragEnd={() => setDragId(null)}
                    onClick={() => onOpen?.(r.id)}
                    className={cn('flex flex-col gap-1.5 rounded-md border border-border bg-card p-2 text-left text-[13px] shadow-xs hover:bg-hover', dragId === r.id && 'opacity-50')}
                  >
                    <span className={cn('flex items-center gap-1.5 font-medium', !r.title && 'text-faint')}>
                      {r.icon && <NamedIcon icon={r.icon} className="size-3.5" />}
                      <span className="line-clamp-2">{r.title || 'Untitled'}</span>
                    </span>
                    {cardProps.some((c) => r.props[c.id] != null && r.props[c.id] !== '') && (
                      <span className="flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground">
                        {cardProps.map((c) => (
                          c.kind === 'number' && r.props[c.id] != null ? (
                            // A bare number on a card says nothing: name it ("8 points").
                            <span key={c.id} className="tabular-nums">
                              {String(r.props[c.id])} <span className="text-faint">{c.name.toLowerCase()}</span>
                            </span>
                          ) : (
                            <PropValueView key={c.id} def={c} value={r.props[c.id]} />
                          )
                        ))}
                      </span>
                    )}
                  </button>
                </ActionContextMenu>
              ))}
              <button type="button" onClick={() => void add(key ? { [group.id]: key } : {})} className="flex h-7 items-center gap-1.5 rounded-md px-1.5 text-[13px] text-faint hover:bg-hover hover:text-muted-foreground">
                <Plus className="size-3.5" /> New
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Calendar ----------------------------------------------------------------- */

function CalendarLayout({ schema, view, onViewChange: setView, onRowsChange, onOpen, shown, menu, add }: DatabaseProps & { shown: DbRow[]; menu: RowMenu; add(p: Record<string, PropValue>): Promise<void> }) {
  const dates = schema.filter((c) => c.kind === 'date');
  const col = dates.find((c) => c.id === view.date_prop) ?? dates[0];
  if (!col)
    return (
      <Empty icon={Calendar} title="No date column">
        Add a Date column in the table to place rows on a calendar
      </Empty>
    );
  const status = schema.find((c) => c.kind === 'status' || c.kind === 'select');
  const toneOf = (r: DbRow) => {
    const color = status?.options.find((o) => o.name === r.props[status.id])?.color;
    return color ? toneClass[color] : undefined;
  };
  const items = shown.filter((r) => typeof r.props[col.id] === 'string' && r.props[col.id]).map((r) => ({ id: r.id, date: String(r.props[col.id]).slice(0, 10), title: r.title, tone: toneOf(r) }));
  return (
    <MonthCalendar
      items={items}
      onOpen={(it) => onOpen?.(it.id)}
      wrapItem={(it, chip) => {
        const r = shown.find((x) => x.id === it.id);
        return r ? <ActionContextMenu actions={menu(r)}>{chip}</ActionContextMenu> : chip;
      }}
      onMove={(it, date) => onRowsChange({ [it.id]: { props: { [col.id]: date } } })}
      onAdd={(date) => void add({ [col.id]: date })}
      header={
        dates.length > 1 && (
          <Select aria-label="Date column" className="h-7 w-40" value={col.id} onChange={(e) => setView({ date_prop: e.target.value })}>
            {dates.map((d) => (
              <option key={d.id} value={d.id}>
                By {d.name}
              </option>
            ))}
          </Select>
        )
      }
    />
  );
}

/* Local state ---------------------------------------------------------------- */

const newRowId = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Holds a database in React state. `<Database {...db} />`; read `db.schema`, `db.rows`, `db.view` to save them. */
export function useDatabaseState(initial: { schema: PropDef[]; rows: DbRow[]; view?: DbView }) {
  const [schema, setSchema] = useState(initial.schema);
  const [rows, setRows] = useState(initial.rows);
  const [view, setViewState] = useState<DbView>(initial.view ?? {});
  const onViewChange = useCallback((patch: Partial<DbView>) => setViewState((v) => ({ ...v, ...patch })), []);
  const onRowsChange = useCallback(
    (changes: Record<string, RowPatch>) =>
      setRows((all) =>
        all.map((r) => {
          const c = changes[r.id];
          return c ? { ...r, ...(c.title !== undefined && { title: c.title }), props: { ...r.props, ...c.props } } : r;
        }),
      ),
    [],
  );
  const onAddRow = useCallback((props: Record<string, PropValue>) => {
    const id = newRowId();
    setRows((all) => [...all, { id, title: '', props }]);
    return id;
  }, []);
  const onDeleteRows = useCallback((ids: string[]) => setRows((all) => all.filter((r) => !ids.includes(r.id))), []);
  return { schema, rows, view, onSchemaChange: setSchema, onViewChange, onRowsChange, onAddRow, onDeleteRows };
}

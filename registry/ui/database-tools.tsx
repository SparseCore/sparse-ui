'use client';
import { Eye, EyeOff, Filter, Plus, X } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-picker';
import { KIND_ICON, isChoice, isEmptyValue, type DbFilter, type DbRow, type DbView, type PropDef, type PropKind, type PropValue } from '@/components/ui/database-values';
import { Select } from '@/components/ui/select';
import { cn, day } from '@/lib/utils';

/* Database tools: sorting, filter rules, hidden columns, column totals and frozen rows/columns.
   Their settings live in the DbView, so every place that shows the database agrees. */

type Op = DbFilter['op'];

const TEXT_OPS: [Op, string][] = [
  ['contains', 'contains'],
  ['is', 'is'],
  ['empty', 'is empty'],
  ['not_empty', 'is not empty'],
];
const OPS: Record<PropKind | 'title', [Op, string][]> = {
  title: TEXT_OPS,
  text: TEXT_OPS,
  person: TEXT_OPS,
  url: TEXT_OPS,
  number: [
    ['eq', '='],
    ['neq', '≠'],
    ['gt', '>'],
    ['lt', '<'],
    ['empty', 'is empty'],
    ['not_empty', 'is not empty'],
  ],
  select: [
    ['is', 'is'],
    ['is_not', 'is not'],
    ['empty', 'is empty'],
    ['not_empty', 'is not empty'],
  ],
  status: [
    ['is', 'is'],
    ['is_not', 'is not'],
  ],
  multi_select: [
    ['contains', 'contains'],
    ['not_contains', 'does not contain'],
    ['empty', 'is empty'],
  ],
  date: [
    ['is', 'is'],
    ['before', 'is before'],
    ['after', 'is after'],
    ['empty', 'is empty'],
    ['not_empty', 'is not empty'],
  ],
  checkbox: [
    ['checked', 'is checked'],
    ['unchecked', 'is not checked'],
  ],
};

const NO_VALUE: Op[] = ['empty', 'not_empty', 'checked', 'unchecked'];

/* Sorting -------------------------------------------------------------------- */

/** Empty values sort last; numbers by size; the rest as text. */
export function compareValues(a: PropValue | undefined, b: PropValue | undefined): number {
  if (isEmptyValue(a) && isEmptyValue(b)) return 0;
  if (isEmptyValue(a)) return 1;
  if (isEmptyValue(b)) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/** Rows that pass the filters and the search text, in the view's sort order. */
export function visibleRows(schema: PropDef[], rows: DbRow[], view: DbView, search = ''): DbRow[] {
  const q = search.trim().toLowerCase();
  let r = applyFilters(schema, rows, view.filters);
  if (q) r = r.filter((p) => `${p.title} ${Object.values(p.props).flat().join(' ')}`.toLowerCase().includes(q));
  if (view.sort) {
    const { prop, desc } = view.sort;
    r = [...r].sort((a, b) => {
      const c = prop === 'title' ? compareValues(a.title || null, b.title || null) : compareValues(a.props[prop], b.props[prop]);
      return desc ? -c : c;
    });
  }
  return r;
}

/* Filters -------------------------------------------------------------------- */

/** Rows that pass every filter (they are ANDed). */
export function applyFilters(schema: PropDef[], rows: DbRow[], filters: DbFilter[] | undefined): DbRow[] {
  if (!filters?.length) return rows;
  return rows.filter((r) =>
    filters.every((f) => {
      const col = schema.find((c) => c.id === f.prop);
      if (!col && f.prop !== 'title') return true;
      const v: PropValue | undefined = f.prop === 'title' ? r.title : r.props[f.prop];
      const want = (f.value ?? '').toLowerCase();
      const s = Array.isArray(v) ? v.join(' ') : v == null ? '' : String(v);
      switch (f.op) {
        case 'empty':
          return isEmptyValue(v);
        case 'not_empty':
          return !isEmptyValue(v);
        case 'checked':
          return v === true;
        case 'unchecked':
          return v !== true;
        case 'contains':
          return Array.isArray(v) ? v.some((x) => x.toLowerCase() === want) || !want : s.toLowerCase().includes(want);
        case 'not_contains':
          return Array.isArray(v) ? !v.some((x) => x.toLowerCase() === want) : !s.toLowerCase().includes(want);
        case 'is':
          return col?.kind === 'date' ? s.slice(0, 10) === f.value : s.toLowerCase() === want;
        case 'is_not':
          return s.toLowerCase() !== want;
        case 'eq':
          return Number(v) === Number(f.value) && !isEmptyValue(v);
        case 'neq':
          return Number(v) !== Number(f.value);
        case 'gt':
          return !isEmptyValue(v) && Number(v) > Number(f.value);
        case 'lt':
          return !isEmptyValue(v) && Number(v) < Number(f.value);
        case 'before':
          return !isEmptyValue(v) && s.slice(0, 10) < (f.value ?? '');
        case 'after':
          return !isEmptyValue(v) && s.slice(0, 10) > (f.value ?? '');
        default:
          return true;
      }
    }),
  );
}

export function FilterButton({ schema, view, setView }: { schema: PropDef[]; view: DbView; setView(p: Partial<DbView>): void }) {
  const filters = view.filters ?? [];
  const props: { id: string; name: string; kind: PropKind | 'title' }[] = [{ id: 'title', name: 'Name', kind: 'title' }, ...schema.map((c) => ({ id: c.id, name: c.name, kind: c.kind }))];
  const set = (next: DbFilter[]) => setView({ filters: next });
  const update = (i: number, patch: Partial<DbFilter>) => set(filters.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant={filters.length ? 'subtle' : 'ghost'} size="sm" className={cn(filters.length > 0 && 'text-signal')}>
          <Filter /> Filter{filters.length ? ` ${filters.length}` : ''}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={4} collisionPadding={8} className="z-50 w-[460px] max-w-[calc(100vw-16px)] rounded-xl border border-border bg-popover p-2 text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          {filters.length === 0 && <div className="px-1 py-2 text-muted-foreground">No filters. Rows that match every filter are shown.</div>}
          <div className="space-y-1.5">
            {filters.map((f, i) => {
              const p = props.find((x) => x.id === f.prop) ?? props[0]!;
              const col = schema.find((c) => c.id === f.prop);
              return (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-10 shrink-0 text-right text-[12px] text-faint">{i === 0 ? 'Where' : 'and'}</span>
                  <Select
                    aria-label="Column"
                    className="h-7 w-32"
                    value={f.prop}
                    onChange={(e) => {
                      const np = props.find((x) => x.id === e.target.value)!;
                      update(i, { prop: np.id, op: OPS[np.kind][0]![0], value: '' });
                    }}
                  >
                    {props.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </Select>
                  <Select aria-label="Condition" className="h-7 w-32" value={f.op} onChange={(e) => update(i, { op: e.target.value as Op })}>
                    {OPS[p.kind].map(([o, l]) => (
                      <option key={o} value={o}>
                        {l}
                      </option>
                    ))}
                  </Select>
                  {NO_VALUE.includes(f.op) ? (
                    <span className="flex-1" />
                  ) : col && isChoice(col.kind) ? (
                    <Select aria-label="Value" className="h-7 min-w-0 flex-1" value={f.value ?? ''} onChange={(e) => update(i, { value: e.target.value })}>
                      <option value="">Choose</option>
                      {col.options.map((o) => (
                        <option key={o.name} value={o.name}>
                          {o.name}
                        </option>
                      ))}
                    </Select>
                  ) : col?.kind === 'date' ? (
                    <DateField label="Value" value={f.value || null} onChange={(d) => update(i, { value: d ?? '' })} className="h-7 min-w-0 flex-1" />
                  ) : (
                    <input
                      aria-label="Value"
                      inputMode={col?.kind === 'number' ? 'decimal' : undefined}
                      value={f.value ?? ''}
                      onChange={(e) => update(i, { value: e.target.value })}
                      className="h-7 min-w-0 flex-1 rounded-md border border-input bg-card px-2 outline-none focus:border-ring"
                    />
                  )}
                  <Button variant="ghost" size="icon-sm" aria-label="Remove filter" onClick={() => set(filters.filter((_, j) => j !== i))}>
                    <X />
                  </Button>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-1 border-t border-border pt-2">
            <Button variant="ghost" size="sm" onClick={() => set([...filters, { prop: 'title', op: 'contains', value: '' }])}>
              <Plus /> Add a filter
            </Button>
            {filters.length > 0 && (
              <Button variant="ghost" size="sm" className="ml-auto" onClick={() => set([])}>
                Clear all
              </Button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* Hidden columns ------------------------------------------------------------- */

export function PropertiesButton({ schema, view, setView }: { schema: PropDef[]; view: DbView; setView(p: Partial<DbView>): void }) {
  const hidden = new Set(view.hidden ?? []);
  const toggle = (id: string) => {
    const n = new Set(hidden);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setView({ hidden: [...n] });
  };
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant={hidden.size ? 'subtle' : 'ghost'} size="sm">
          <EyeOff /> Properties{hidden.size ? ` (${hidden.size} hidden)` : ''}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={4} collisionPadding={8} className="z-50 w-60 rounded-xl border border-border bg-popover p-1 text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          {schema.map((c) => {
            const Icon = KIND_ICON[c.kind];
            const off = hidden.has(c.id);
            return (
              <button type="button" key={c.id} onClick={() => toggle(c.id)} className="flex h-8 w-full items-center gap-2 rounded-lg px-2 hover:bg-hover" aria-pressed={!off}>
                <Icon className="size-3.5 text-muted-foreground" />
                <span className={cn('min-w-0 flex-1 truncate text-left', off && 'text-faint')}>{c.name}</span>
                {off ? <EyeOff className="size-3.5 text-faint" /> : <Eye className="size-3.5 text-muted-foreground" />}
              </button>
            );
          })}
          {!schema.length && <div className="px-2 py-2 text-faint">No columns yet</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* Column totals -------------------------------------------------------------- */

export type Calc = 'none' | 'filled' | 'empty' | 'percent_filled' | 'sum' | 'avg' | 'min' | 'max' | 'checked' | 'percent_checked' | 'earliest' | 'latest';

export function calcsFor(kind: PropKind): [Calc, string][] {
  const base: [Calc, string][] = [
    ['none', 'None'],
    ['filled', 'Filled'],
    ['empty', 'Empty'],
    ['percent_filled', 'Percent filled'],
  ];
  if (kind === 'number')
    return [
      ...base,
      ['sum', 'Sum'],
      ['avg', 'Average'],
      ['min', 'Min'],
      ['max', 'Max'],
    ];
  if (kind === 'checkbox')
    return [
      ['none', 'None'],
      ['checked', 'Checked'],
      ['percent_checked', 'Percent checked'],
    ];
  if (kind === 'date')
    return [
      ...base,
      ['earliest', 'Earliest'],
      ['latest', 'Latest'],
    ];
  return base;
}

export function calc(what: Calc, values: (PropValue | undefined)[]): string {
  const filled = values.filter((v) => !isEmptyValue(v));
  const nums = filled.map(Number).filter((n) => Number.isFinite(n));
  const round = (n: number) => (Math.round(n * 100) / 100).toLocaleString();
  const pct = (n: number) => (values.length ? `${Math.round((n / values.length) * 100)}%` : '0%');
  switch (what) {
    case 'filled':
      return String(filled.length);
    case 'empty':
      return String(values.length - filled.length);
    case 'percent_filled':
      return pct(filled.length);
    case 'sum':
      return round(nums.reduce((a, b) => a + b, 0));
    case 'avg':
      return nums.length ? round(nums.reduce((a, b) => a + b, 0) / nums.length) : '–';
    case 'min':
      return nums.length ? round(Math.min(...nums)) : '–';
    case 'max':
      return nums.length ? round(Math.max(...nums)) : '–';
    case 'checked':
      return String(values.filter((v) => v === true).length);
    case 'percent_checked':
      return pct(values.filter((v) => v === true).length);
    case 'earliest':
    case 'latest': {
      const d = filled.map((v) => String(v).slice(0, 10)).sort();
      return d.length ? day(what === 'earliest' ? d[0]! : d[d.length - 1]!) : '–';
    }
    default:
      return '';
  }
}

/* Frozen rows and columns ------------------------------------------------------
   The table is a stack of CSS grid rows in one scroll box; frozen cells are `position: sticky`,
   so each needs its offset. Track widths can be fractions, so offsets are measured from the
   rendered header and rows and kept current with a ResizeObserver. */

export interface Freeze {
  /** Grid tracks kept in place after the select box: 1 = Name, 2 = Name and the next column, 0 = none. */
  cols: number;
  /** Rows (of the current page) kept under the header. */
  rows: number;
}

export interface Offsets {
  left: number[];
  top: number[];
}

/** A frozen cell paints the page background under its row tint, so content does not show through. */
export const FROZEN_BG = '[background:linear-gradient(var(--tint,transparent),var(--tint,transparent)),var(--background)]';

export function useFreezeOffsets(table: RefObject<HTMLElement | null>, f: Freeze, deps: unknown[]): Offsets {
  const [o, setO] = useState<Offsets>({ left: [], top: [] });
  useLayoutEffect(() => {
    const el = table.current;
    if (!el || (!f.cols && !f.rows)) return setO((prev) => (prev.left.length || prev.top.length ? { left: [], top: [] } : prev));
    const measure = () => {
      const head = el.querySelector<HTMLElement>('[data-db-head]');
      const cells = head ? [...head.children].slice(0, f.cols + 1) : [];
      const left = cells.map((c) => (c as HTMLElement).offsetLeft);
      const rowEls = [...el.querySelectorAll<HTMLElement>('[data-db-row]')].slice(0, f.rows);
      let y = head?.offsetHeight ?? 32;
      const top = rowEls.map((r) => {
        const t = y;
        y += r.offsetHeight;
        return t;
      });
      setO((prev) => (JSON.stringify(prev) === JSON.stringify({ left, top }) ? prev : { left, top }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll('[data-db-head] > *, [data-db-row]').forEach((n) => ro.observe(n));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, f.cols, f.rows, ...deps]);
  return o;
}

/** Props for the cell in grid track `i` (0 = select box) when that track is frozen. */
export function frozenCell(i: number, f: Freeze, o: Offsets): { className?: string; style?: CSSProperties } {
  if (!f.cols || i > f.cols) return {};
  return { className: cn(FROZEN_BG, 'sticky z-[1]', i === f.cols && 'shadow-[6px_0_8px_-6px_rgb(0_0_0/0.22)]'), style: { left: o.left[i] ?? 0 } };
}

/** Props for body row `i` when it is frozen. */
export function frozenRow(i: number, f: Freeze, o: Offsets): { className?: string; style?: CSSProperties } {
  if (i >= f.rows) return {};
  return { className: cn(FROZEN_BG, 'sticky z-20', i === f.rows - 1 && 'shadow-[0_6px_8px_-6px_rgb(0_0_0/0.22)]'), style: { top: o.top[i] ?? 32 } };
}

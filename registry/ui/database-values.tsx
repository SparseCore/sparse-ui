'use client';
import { Calendar, Check, CheckSquare, CircleDot, Hash, Link2, List, Tags, Type, User, X, type LucideIcon } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import { Pill, type Tone } from '@/components/ui/pill';
import { cn, day } from '@/lib/utils';

/* Database values: the data model, and how each column kind shows and edits a value. Used by the
   table, board, list and calendar layouts of <Database>, and by a record's property rows. */

export type PropKind = 'text' | 'number' | 'select' | 'multi_select' | 'status' | 'date' | 'checkbox' | 'person' | 'url';

export interface SelectOption {
  name: string;
  color: Tone;
}

/** A column. `options` is used by select, multi_select and status. */
export interface PropDef {
  id: string;
  name: string;
  kind: PropKind;
  options: SelectOption[];
}

/** Text, number, date (`YYYY-MM-DD`), checkbox, a select option's name, a list of names, or empty. */
export type PropValue = string | number | boolean | string[] | null;

export interface DbRow {
  id: string;
  title: string;
  /** An icon string for <NamedIcon>, e.g. "rocket:blue". */
  icon?: string | null;
  props: Record<string, PropValue>;
}

export interface DbFilter {
  /** A column id, or 'title' for the Name column. */
  prop: string;
  op: 'contains' | 'not_contains' | 'is' | 'is_not' | 'empty' | 'not_empty' | 'eq' | 'neq' | 'gt' | 'lt' | 'before' | 'after' | 'checked' | 'unchecked';
  value?: string;
}

/** Everything about how a database is shown. Store it with the database so every place agrees. */
export interface DbView {
  layout?: 'table' | 'board' | 'list' | 'calendar';
  /** Board: the select or status column that makes the lanes. */
  group_by?: string;
  sort?: { prop: string; desc: boolean } | null;
  filters?: DbFilter[];
  hidden?: string[];
  /** Column id → total shown under the table (a Calc). */
  calcs?: Record<string, string>;
  /** Calendar: the date column to place rows by. */
  date_prop?: string;
  /** Rows per page in table and list (0 = all). */
  page_size?: number;
  /** Column id (or 'title') → width in px. */
  widths?: Record<string, number>;
  /** Table: grid tracks kept in place on horizontal scroll (1 = Name, 2 = Name and the next…). */
  freeze_cols?: number;
  /** Table: rows kept under the header on vertical scroll. */
  freeze_rows?: number;
}

/** What changes on one row. Only the given props change; null clears a value. */
export interface RowPatch {
  title?: string;
  props?: Record<string, PropValue>;
}

export const KIND_ICON: Record<PropKind, LucideIcon> = {
  text: Type,
  number: Hash,
  select: CircleDot,
  multi_select: Tags,
  status: List,
  date: Calendar,
  checkbox: CheckSquare,
  person: User,
  url: Link2,
};

export const KIND_LABEL: Record<PropKind, string> = {
  text: 'Text',
  number: 'Number',
  select: 'Select',
  multi_select: 'Multi-select',
  status: 'Status',
  date: 'Date',
  checkbox: 'Checkbox',
  person: 'Person',
  url: 'URL',
};

/** New options take these colours in turn. */
export const OPTION_TONES: Tone[] = ['gray', 'signal', 'red', 'amber', 'green', 'teal', 'blue', 'purple', 'pink'];
export const nextTone = (count: number): Tone => OPTION_TONES[(count + 1) % OPTION_TONES.length]!;

export const isEmptyValue = (v: PropValue | undefined) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
export const isChoice = (k: PropKind) => k === 'select' || k === 'status' || k === 'multi_select';

function asList(v: PropValue | undefined): string[] {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === 'boolean') return [];
  return String(v)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** A value of kind `from` as kind `to` (null when it has no meaning there). Used when a column's type changes. */
export function convertValue(v: PropValue | undefined, from: PropKind, to: PropKind): PropValue {
  if (v === undefined || v === null || v === '') return null;
  const text = Array.isArray(v) ? v.join(', ') : String(v);
  switch (to) {
    case 'text':
    case 'person':
    case 'url':
      return from === 'checkbox' ? (v ? 'Yes' : null) : text;
    case 'number': {
      const n = Number(Array.isArray(v) ? v[0] : v);
      return typeof v === 'boolean' || !Number.isFinite(n) ? null : n;
    }
    case 'checkbox':
      return typeof v === 'boolean' ? v : !['', '0', 'no', 'false'].includes(text.toLowerCase());
    case 'date':
      return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : null;
    case 'multi_select':
      return asList(v).length ? asList(v) : null;
    case 'select':
    case 'status':
      return asList(v)[0] ?? (typeof v === 'boolean' ? (v ? 'Yes' : null) : null);
  }
}

/** The option names a value of any kind would give, for building options on a type change. */
export const optionNames = (v: PropValue | undefined, from: PropKind) => asList(convertValue(v, from, 'multi_select'));

const optionTone = (def: PropDef, name: string): Tone => def.options.find((o) => o.name === name)?.color ?? 'gray';

/** Read-only value, as it shows in a table cell, a board card or a list row. */
export function PropValueView({ def, value }: { def: PropDef; value: PropValue | undefined }) {
  if (isEmptyValue(value)) return null;
  switch (def.kind) {
    case 'select':
    case 'status':
      return <Pill tone={optionTone(def, String(value))}>{String(value)}</Pill>;
    case 'multi_select':
      return (
        <span className="flex min-w-0 gap-1 overflow-hidden">
          {(value as string[]).map((v) => (
            <Pill key={v} tone={optionTone(def, v)}>
              {v}
            </Pill>
          ))}
        </span>
      );
    case 'date': {
      const d = String(value);
      const late = d < new Date().toISOString().slice(0, 10);
      return <span className={cn('tabular-nums', late && 'text-red')}>{day(d)}</span>;
    }
    case 'checkbox':
      return (
        <span className={cn('inline-flex size-4 items-center justify-center rounded-[4px] border', value ? 'border-signal bg-signal text-white dark:text-[oklch(0.18_0.01_60)]' : 'border-input bg-card')}>
          {value ? <Check className="size-3" strokeWidth={3} /> : null}
        </span>
      );
    case 'url':
      return <span className="truncate text-blue underline underline-offset-2">{String(value)}</span>;
    case 'number':
      return <span className="tabular-nums">{String(value)}</span>;
    default:
      return <span className="truncate">{String(value)}</span>;
  }
}

/** An inline value editor. `onChange(null)` clears the value; new options go to `onOptions`. */
export function PropEditor({ def, value, onChange, onOptions, className }: { def: PropDef; value: PropValue | undefined; onChange(v: PropValue): void; onOptions(o: SelectOption[]): void; className?: string }) {
  const base = cn('flex h-8 min-w-0 w-full items-center rounded-lg px-2 text-left text-[13px] hover:bg-hover', className);
  switch (def.kind) {
    case 'checkbox':
      return (
        <button type="button" className={base} role="checkbox" aria-checked={!!value} aria-label={def.name} onClick={() => onChange(!value)}>
          <PropValueView def={def} value={!!value} />
        </button>
      );
    case 'date':
      return <DateValue def={def} value={value} onChange={onChange} className={base} />;
    case 'select':
    case 'status':
    case 'multi_select':
      return <OptionPicker def={def} value={value} onChange={onChange} onOptions={onOptions} className={base} />;
    default:
      return <TextValue def={def} value={value} onChange={onChange} className={base} />;
  }
}

function DateValue({ def, value, onChange, className }: { def: PropDef; value: PropValue | undefined; onChange(v: PropValue): void; className: string }) {
  const v = typeof value === 'string' ? value.slice(0, 10) : '';
  return (
    <div className="group/date relative min-w-0">
      <DatePicker value={v || null} onChange={(d) => onChange(d)}>
        <button type="button" aria-label={def.name} className={cn(className, 'pr-6 data-[state=open]:bg-hover')}>
          {v ? <PropValueView def={def} value={v} /> : <span className="text-faint">Empty</span>}
        </button>
      </DatePicker>
      {v && (
        <button type="button" aria-label={`Clear ${def.name}`} onClick={() => onChange(null)} className="absolute right-1 top-1.5 hidden rounded p-0.5 text-faint hover:bg-accent hover:text-foreground group-hover/date:block">
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Text, number, person and URL: edits in place, saved on Enter or blur, Esc puts it back. */
function TextValue({ def, value, onChange, className }: { def: PropDef; value: PropValue | undefined; onChange(v: PropValue): void; className: string }) {
  const [text, setText] = useState(value == null ? '' : String(value));
  useEffect(() => setText(value == null ? '' : String(value)), [value]);
  const commit = () => {
    const t = text.trim();
    const next: PropValue = !t ? null : def.kind === 'number' ? (Number.isFinite(Number(t)) ? Number(t) : null) : t;
    if (next !== (value ?? null)) onChange(next);
  };
  return (
    <input
      aria-label={def.name}
      value={text}
      inputMode={def.kind === 'number' ? 'decimal' : undefined}
      placeholder="Empty"
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') (setText(value == null ? '' : String(value)), (e.target as HTMLInputElement).blur());
      }}
      className={cn(className, 'bg-transparent outline-none placeholder:text-faint focus:bg-hover', def.kind === 'number' && 'tabular-nums', def.kind === 'url' && text && 'text-blue')}
    />
  );
}

/** Pick (or, by typing, create) one option, or several for multi-select. */
function OptionPicker({ def, value, onChange, onOptions, className }: { def: PropDef; value: PropValue | undefined; onChange(v: PropValue): void; onOptions(o: SelectOption[]): void; className: string }) {
  const multi = def.kind === 'multi_select';
  const chosen: string[] = multi ? ((value as string[] | undefined) ?? []) : value ? [String(value)] : [];
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const shown = def.options.filter((o) => o.name.toLowerCase().includes(q.trim().toLowerCase()));
  const exact = def.options.some((o) => o.name.toLowerCase() === q.trim().toLowerCase());
  const pick = (name: string) => {
    if (multi) onChange(chosen.includes(name) ? chosen.filter((c) => c !== name) : [...chosen, name]);
    else {
      onChange(chosen[0] === name ? null : name);
      setOpen(false);
    }
    setQ('');
  };
  const create = () => {
    const name = q.trim();
    if (!name || exact) return;
    onOptions([...def.options, { name, color: nextTone(def.options.length) }]);
    pick(name);
  };
  return (
    <Popover.Root open={open} onOpenChange={(o) => (setOpen(o), setQ(''))}>
      <Popover.Trigger aria-label={def.name} className={cn(className, 'gap-1 overflow-hidden outline-none data-[state=open]:bg-hover')}>
        {chosen.length ? <PropValueView def={def} value={multi ? chosen : chosen[0]} /> : <span className="text-faint">Empty</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} collisionPadding={8} className="z-50 w-60 rounded-xl border border-border bg-popover p-1 text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const first = shown[0];
                if (q.trim() && !exact) create();
                else if (first) pick(first.name);
              }
            }}
            placeholder={def.kind === 'status' ? 'Find a status' : 'Find or create an option'}
            className="mb-1 h-8 w-full rounded-lg border border-input bg-card px-2 outline-none placeholder:text-faint focus:border-ring"
          />
          <div className="max-h-64 overflow-auto">
            {shown.map((o) => (
              <button type="button" key={o.name} onClick={() => pick(o.name)} className="flex h-8 w-full items-center gap-2 rounded-lg px-2 hover:bg-hover">
                <Pill tone={o.color}>{o.name}</Pill>
                {chosen.includes(o.name) && <Check className="ml-auto size-3.5 text-signal" />}
              </button>
            ))}
            {q.trim() && !exact && (
              <button type="button" onClick={create} className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-muted-foreground hover:bg-hover">
                Create <Pill tone={nextTone(def.options.length)}>{q.trim()}</Pill>
              </button>
            )}
            {!shown.length && !q.trim() && <div className="px-2 py-2 text-faint">No options yet. Type to create one.</div>}
          </div>
          {chosen.length > 0 && (
            <button type="button" onClick={() => (onChange(null), setOpen(false))} className="mt-1 flex h-7 w-full items-center gap-2 rounded-md border-t border-border px-2 pt-1 text-muted-foreground hover:bg-hover">
              <X className="size-3.5" /> Clear
            </button>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** A labelled property row for a record's detail view: kind icon + 144px name, then the editor. */
export function PropRow({ def, children }: { def: PropDef; children: ReactNode }) {
  const Icon = KIND_ICON[def.kind];
  return (
    <div className="flex min-h-8 items-center gap-2 text-[13px]">
      <div className="flex h-8 w-36 shrink-0 items-center gap-1.5 text-muted-foreground" title={def.name}>
        <Icon className="size-3.5 shrink-0" />
        <span className="truncate">{def.name}</span>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

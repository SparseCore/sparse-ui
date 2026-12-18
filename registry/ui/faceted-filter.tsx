'use client';
import { Check, ChevronDown, Search, X, type LucideIcon } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useState } from 'react';
import { tagTone, toneSolid, toneText, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* PATTERN. Notion-like filter buttons over a list: each facet is a multi-select with counts, search and
   (for tags and other multi-value fields) "match any / all". Counts are faceted: each option shows how many
   rows it would give with the other filters applied. The selection fits in URL parameters.
   const { rows, counts } = applyFacets(docs, facets, sel);
   {facets.map((f) => <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />)} */

export interface FacetOption {
  id: string;
  label: string;
  icon?: LucideIcon;
  /** A coloured icon, or a dot when there is no icon. */
  tone?: Tone;
}

export interface Facet<T> {
  /** The key of this facet in the selection, and its URL parameter. */
  param: string;
  label: string;
  icon: LucideIcon;
  options: FacetOption[];
  /** The option ids a row has. */
  values(row: T): string[];
  /** Rows can have several values (tags): offer "match all". */
  multi?: boolean;
}

export interface FacetSelection {
  values: string[];
  /** Match all the values instead of any. */
  all: boolean;
}

export type Selection = Record<string, FacetSelection>;

const none: FacetSelection = { values: [], all: false };

function passes<T>(row: T, f: Facet<T>, sel: FacetSelection | undefined): boolean {
  if (!sel?.values.length) return true;
  const have = f.values(row);
  return sel.all ? sel.values.every((v) => have.includes(v)) : sel.values.some((v) => have.includes(v));
}

/** Rows that pass every facet, and for each facet the count of each option among the rows that pass the other facets. */
export function applyFacets<T>(rows: T[], facets: Facet<T>[], sel: Selection): { rows: T[]; counts: Map<string, Map<string, number>> } {
  const counts = new Map<string, Map<string, number>>();
  for (const f of facets) {
    const m = new Map<string, number>();
    for (const r of rows) {
      if (!facets.every((o) => o === f || passes(r, o, sel[o.param]))) continue;
      for (const v of new Set(f.values(r))) m.set(v, (m.get(v) ?? 0) + 1);
    }
    counts.set(f.param, m);
  }
  return { rows: rows.filter((r) => facets.every((f) => passes(r, f, sel[f.param]))), counts };
}

/** A facet over string tags, most used first, each with its stable tag colour. */
export function tagFacet<T>(rows: T[], tags: (row: T) => string[], icon: LucideIcon, label = 'Tags'): Facet<T> {
  const uses = new Map<string, number>();
  for (const r of rows) for (const t of tags(r)) uses.set(t, (uses.get(t) ?? 0) + 1);
  const sorted = [...uses.keys()].sort((a, b) => (uses.get(b) ?? 0) - (uses.get(a) ?? 0) || a.localeCompare(b));
  return { param: 'tag', label, icon, options: sorted.map((t) => ({ id: t, label: t, tone: tagTone(t) })), values: tags, multi: true };
}

/** The selection from URL parameters: `?tag=a,b&tag.all=1`. */
export function readSelection(facets: { param: string }[], params: URLSearchParams): Selection {
  const list = (v: string | null) => (v ? v.split(',').map(decodeURIComponent).filter(Boolean) : []);
  return Object.fromEntries(facets.map((f) => [f.param, { values: list(params.get(f.param)), all: params.get(`${f.param}.all`) === '1' }]));
}

/** Writes the selection into `params` (a copy), dropping empty facets. */
export function writeSelection(sel: Selection, params = new URLSearchParams()): URLSearchParams {
  const out = new URLSearchParams(params);
  for (const [param, s] of Object.entries(sel)) {
    out.delete(param);
    out.delete(`${param}.all`);
    if (!s.values.length) continue;
    out.set(param, s.values.map(encodeURIComponent).join(','));
    if (s.all) out.set(`${param}.all`, '1');
  }
  return out;
}

/** Number of facets with a value: for a "Clear filters" button. */
export const activeFacets = (sel: Selection) => Object.values(sel).filter((s) => s.values.length > 0).length;

function OptionMark({ option }: { option: FacetOption }) {
  const Icon = option.icon;
  if (Icon) return <Icon className={cn('size-3.5 shrink-0', option.tone ? toneText[option.tone] : 'text-faint')} />;
  if (option.tone) return <span className={cn('size-2 shrink-0 rounded-full', toneSolid[option.tone])} />;
  return null;
}

/** One filter button. Dashed while empty; tinted with a summary and a clear button once it has values. */
export function FacetedFilter<T>({ facet, selection = none, counts, onChange }: { facet: Facet<T>; selection?: FacetSelection; counts?: Map<string, number>; onChange(s: FacetSelection): void }) {
  const [q, setQ] = useState('');
  const { values, all } = selection;
  const Icon = facet.icon;
  const active = values.length > 0;
  const byId = new Map(facet.options.map((o) => [o.id, o]));
  // Selected values that are no longer options still show, so they can be removed.
  const options = [...facet.options, ...values.filter((v) => !byId.has(v)).map((v): FacetOption => ({ id: v, label: v }))];
  const term = q.trim().toLowerCase();
  const shown = term ? options.filter((o) => o.label.toLowerCase().includes(term)) : options;
  const toggle = (id: string) => onChange({ values: values.includes(id) ? values.filter((v) => v !== id) : [...values, id], all });
  const clear = () => onChange(none);
  const names = values.map((v) => byId.get(v)?.label ?? v);
  const summary = names.length > 2 ? `${names[0]}, +${names.length - 1}` : names.join(', ');

  return (
    <Popover.Root onOpenChange={(o) => !o && setQ('')}>
      <div
        className={cn(
          'inline-flex h-7 max-w-full items-center rounded-md border text-[13px] transition-colors',
          active ? 'border-signal/40 bg-signal-soft text-signal' : 'border-dashed border-input text-muted-foreground hover:bg-hover hover:text-foreground',
        )}
      >
        <Popover.Trigger className="flex h-full min-w-0 items-center gap-1.5 rounded-md pl-2 pr-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/25" aria-label={active ? `${facet.label}: ${names.join(', ')}` : `Filter by ${facet.label}`}>
          <Icon className="size-3.5 shrink-0" />
          <span className="shrink-0">{facet.label}</span>
          {active ? (
            <span className="min-w-0 max-w-40 truncate font-medium">
              {all && values.length > 1 ? 'all of ' : ''}
              {summary}
            </span>
          ) : (
            <ChevronDown className="size-3 shrink-0 opacity-60" />
          )}
        </Popover.Trigger>
        {active && (
          <button type="button" onClick={clear} className="mr-1 flex size-5 shrink-0 items-center justify-center rounded outline-none hover:bg-signal/15 focus-visible:ring-2 focus-visible:ring-ring/25" aria-label={`Clear the ${facet.label} filter`} title="Clear">
            <X className="size-3" />
          </button>
        )}
      </div>
      <Popover.Portal>
        <Popover.Content sideOffset={6} align="start" collisionPadding={8} className="z-50 w-64 rounded-xl border border-border bg-popover p-1 text-[13px] shadow-lg outline-none animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft">
          {options.length > 7 && (
            <div className="relative mb-1">
              <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${facet.label.toLowerCase()}`}
                className="h-7 w-full rounded-lg bg-hover pl-7 pr-2 text-[13px] outline-none placeholder:text-faint"
                aria-label={`Search ${facet.label}`}
              />
            </div>
          )}
          {facet.multi && (
            <div className="mb-1 flex items-center gap-1 px-1 text-[12px] text-muted-foreground" role="radiogroup" aria-label="Match">
              <span>Match</span>
              {(['any', 'all'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={(m === 'all') === all}
                  onClick={() => onChange({ values, all: m === 'all' })}
                  className={cn('rounded px-1.5 py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/25', (m === 'all') === all ? 'bg-signal-soft font-medium text-signal' : 'hover:bg-hover')}
                >
                  {m}
                </button>
              ))}
              <span className="text-faint">of the selected</span>
            </div>
          )}
          <div className="max-h-72 overflow-y-auto" role="listbox" aria-multiselectable="true" aria-label={facet.label}>
            {shown.map((o) => {
              const on = values.includes(o.id);
              const n = counts?.get(o.id) ?? 0;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => toggle(o.id)}
                  className={cn('flex h-7 w-full items-center gap-2 rounded-lg px-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover', !on && counts && n === 0 && 'opacity-50')}
                >
                  <span className={cn('flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border', on ? 'border-signal bg-signal text-white' : 'border-input')}>
                    {on && <Check className="size-2.5" strokeWidth={3.5} />}
                  </span>
                  <OptionMark option={o} />
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {counts && <span className="shrink-0 text-[12px] tabular-nums text-faint">{n}</span>}
                </button>
              );
            })}
            {shown.length === 0 && <div className="px-2 py-4 text-center text-[13px] text-muted-foreground">Nothing matches “{q.trim()}”</div>}
          </div>
          {active && (
            <div className="mt-1 border-t border-border pt-1">
              <button type="button" onClick={clear} className="flex h-7 w-full items-center gap-1.5 rounded-lg px-1.5 text-[13px] text-muted-foreground outline-none hover:bg-hover hover:text-foreground focus-visible:bg-hover">
                <X className="size-3.5" /> Clear {facet.label.toLowerCase()}
              </button>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

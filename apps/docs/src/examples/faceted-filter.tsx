import { CircleCheck, CircleDashed, CircleDot, FileText, FilterX, Link2, Tags, Timer, User, type LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { activeFacets, applyFacets, FacetedFilter, readSelection, tagFacet, writeSelection, type Facet, type Selection } from '@/components/ui/faceted-filter';
import { Pill, TagPill, type Tone } from '@/components/ui/pill';
import { Table } from '@/components/ui/table';
import { plural } from '@/lib/utils';

type Status = 'draft' | 'review' | 'done';

interface Doc {
  id: string;
  title: string;
  status: Status;
  tags: string[];
  owner: string;
}

const DOCS: Doc[] = [
  { id: '1', title: 'Q1 budget', status: 'done', tags: ['finance', 'planning'], owner: 'Mara' },
  { id: '2', title: 'Hiring plan', status: 'review', tags: ['people', 'planning'], owner: 'Jonas' },
  { id: '3', title: 'Lease renewal', status: 'draft', tags: ['legal', 'finance'], owner: 'Ines' },
  { id: '4', title: 'Onboarding guide', status: 'done', tags: ['people'], owner: 'Mara' },
  { id: '5', title: 'Vendor contract', status: 'review', tags: ['legal'], owner: 'Tom' },
  { id: '6', title: 'Roadmap 2027', status: 'draft', tags: ['planning'], owner: 'Jonas' },
  { id: '7', title: 'Expense policy', status: 'done', tags: ['finance', 'people'], owner: 'Ines' },
];

const STATUS: Record<Status, { label: string; icon: LucideIcon; tone: Tone }> = {
  draft: { label: 'Draft', icon: CircleDashed, tone: 'gray' },
  review: { label: 'In review', icon: CircleDot, tone: 'amber' },
  done: { label: 'Done', icon: CircleCheck, tone: 'green' },
};

const statusFacet: Facet<Doc> = {
  param: 'status',
  label: 'Status',
  icon: CircleDot,
  options: (Object.keys(STATUS) as Status[]).map((s) => ({ id: s, label: STATUS[s].label, icon: STATUS[s].icon, tone: STATUS[s].tone })),
  values: (d) => [d.status],
};

const FACETS: Facet<Doc>[] = [statusFacet, tagFacet(DOCS, (d) => d.tags, Tags)];

/** Documents by status and tag
 * Status options carry their icon and tone; tags come from tagFacet with "match any / all". The list and count follow. */
export function Basic() {
  const [sel, setSel] = useState<Selection>({});
  const { rows, counts } = applyFacets(DOCS, FACETS, sel);
  return (
    <div className="w-full max-w-lg space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {FACETS.map((f) => (
          <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />
        ))}
        <span className="ml-auto text-[11.5px] tabular-nums text-faint">{plural(rows.length, 'document')}</span>
      </div>
      <div className="rounded-lg border border-border bg-card">
        {rows.length === 0 ? (
          <Empty icon={FileText} title="No documents match" />
        ) : (
          rows.map((d) => (
            <div key={d.id} className="flex h-8 items-center gap-2 border-b border-border px-3 text-[13px] last:border-b-0">
              <FileText className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{d.title}</span>
              <span className="flex gap-1">
                {d.tags.map((t) => (
                  <TagPill key={t} tag={t} />
                ))}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** Faceted counts
 * Each option counts the rows it would give with the other filters applied. Pick "Done": tags that no done document has go faint. */
export function Counts() {
  const [sel, setSel] = useState<Selection>({ status: { values: ['done'], all: false } });
  const { rows, counts } = applyFacets(DOCS, FACETS, sel);
  return (
    <div className="w-full max-w-lg space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {FACETS.map((f) => (
          <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        {FACETS.map((f) => (
          <span key={f.param}>
            {f.label}:{' '}
            {f.options.map((o) => (
              <span key={o.id} className="mr-2 tabular-nums">
                {o.label} <span className="text-faint">{counts.get(f.param)?.get(o.id) ?? 0}</span>
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="text-[11.5px] text-faint">{plural(rows.length, 'document')} shown</div>
    </div>
  );
}

/** Clear filters
 * activeFacets counts the facets in use; show a clear button only when there is something to clear. */
export function ClearAll() {
  const [sel, setSel] = useState<Selection>({ status: { values: ['review'], all: false }, tag: { values: ['legal'], all: false } });
  const { rows, counts } = applyFacets(DOCS, FACETS, sel);
  const active = activeFacets(sel);
  return (
    <div className="w-full max-w-lg space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {FACETS.map((f) => (
          <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />
        ))}
        {active > 0 && (
          <Button variant="ghost" onClick={() => setSel({})}>
            <FilterX /> Clear {active > 1 ? `${active} filters` : 'filter'}
          </Button>
        )}
      </div>
      <div className="rounded-lg border border-border bg-card">
        {rows.length === 0 ? (
          <Empty icon={FileText} title="No documents match" />
        ) : (
          rows.map((d) => (
            <div key={d.id} className="flex h-8 items-center gap-2 border-b border-border px-3 text-[13px] last:border-b-0">
              <FileText className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{d.title}</span>
              <Pill tone={STATUS[d.status].tone} icon={STATUS[d.status].icon}>
                {STATUS[d.status].label}
              </Pill>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** In the URL
 * writeSelection turns the selection into query parameters so a filtered view can be shared; readSelection reads it back. */
export function InTheUrl() {
  const [sel, setSel] = useState<Selection>({ tag: { values: ['finance', 'planning'], all: true } });
  const [restored, setRestored] = useState<Selection | null>(null);
  const { counts } = applyFacets(DOCS, FACETS, sel);
  const query = writeSelection(sel).toString();
  return (
    <div className="w-full max-w-lg space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {FACETS.map((f) => (
          <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />
        ))}
      </div>
      <div className="flex h-8 items-center gap-2 rounded-md bg-muted px-2.5">
        <Link2 className="size-3.5 shrink-0 text-faint" />
        <code className="min-w-0 flex-1 truncate font-mono text-[11.5px]" title={query}>
          /docs{query ? `?${decodeURIComponent(query)}` : ''}
        </code>
        <Button size="sm" variant="ghost" onClick={() => setRestored(readSelection(FACETS, new URLSearchParams(query)))}>
          Read back
        </Button>
      </div>
      {restored && (
        <div className="text-[11.5px] text-faint">
          Read back:{' '}
          {activeFacets(restored) === 0
            ? 'no filters'
            : FACETS.flatMap((f) => {
                const s = restored[f.param];
                return s?.values.length ? [`${f.label} ${s.all ? 'all of' : 'any of'} ${s.values.join(', ')}`] : [];
              }).join('; ')}
        </div>
      )}
    </div>
  );
}

const PEOPLE = ['Mara Lind', 'Jonas Weber', 'Ines Costa', 'Tom Baker', 'Aiko Sato', 'Lena Fischer', 'Omar Haddad', 'Priya Nair', 'Sven Olsen', 'Clara Diaz', 'Noah Kim', 'Eva Novak'];

interface Task {
  id: string;
  title: string;
  owner: string;
}

const TASKS: Task[] = PEOPLE.flatMap((p, i) => [
  { id: `${i}a`, title: `Review ${['budget', 'contract', 'brief', 'plan'][i % 4]}`, owner: p },
  ...(i % 3 === 0 ? [{ id: `${i}b`, title: 'Update the wiki', owner: p }] : []),
]);

const ownerFacet: Facet<Task> = {
  param: 'owner',
  label: 'Owner',
  icon: User,
  options: PEOPLE.map((p) => ({ id: p, label: p })),
  values: (t) => [t.owner],
};

/** Many options
 * With more than 7 options the popover gets a search box. Open Owner and type a name. */
export function ManyOptions() {
  const [sel, setSel] = useState<Selection>({});
  const { rows, counts } = applyFacets(TASKS, [ownerFacet], sel);
  return (
    <div className="flex items-center gap-3">
      <FacetedFilter facet={ownerFacet} selection={sel.owner} counts={counts.get('owner')} onChange={(s) => setSel({ owner: s })} />
      <span className="text-[11.5px] tabular-nums text-faint">{plural(rows.length, 'task')}</span>
    </div>
  );
}

const ESTIMATE: Record<string, string> = { '1': '2 h', '2': '5 h', '3': '1 h', '4': '3 h', '5': '4 h', '6': '8 h', '7': '1 h' };

/** Above a table
 * The same filters over a read-only Table. Facets are rebuilt only when the rows change. */
export function AboveTable() {
  const [sel, setSel] = useState<Selection>({});
  const facets = useMemo<Facet<Doc>[]>(() => [statusFacet, tagFacet(DOCS, (d) => d.tags, Tags)], []);
  const { rows, counts } = applyFacets(DOCS, facets, sel);
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {facets.map((f) => (
          <FacetedFilter key={f.param} facet={f} selection={sel[f.param]} counts={counts.get(f.param)} onChange={(s) => setSel({ ...sel, [f.param]: s })} />
        ))}
        <span className="ml-auto text-[11.5px] tabular-nums text-faint">
          {rows.length} of {DOCS.length}
        </span>
      </div>
      <Table
        header={['Title', 'Status', 'Owner', 'Estimate']}
        align={['start', 'start', 'start', 'end']}
        rows={rows.map((d) => [
          d.title,
          <Pill key="s" tone={STATUS[d.status].tone} icon={STATUS[d.status].icon}>
            {STATUS[d.status].label}
          </Pill>,
          d.owner,
          <span key="e" className="inline-flex items-center gap-1 text-muted-foreground">
            <Timer className="size-3" />
            {ESTIMATE[d.id]}
          </span>,
        ])}
      />
    </div>
  );
}

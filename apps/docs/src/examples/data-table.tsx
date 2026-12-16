import { Calendar, CalendarClock, CalendarX2, CircleCheck, FileText, Hash, Plus, Search, Trash2, Type, User } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { DataTable, type Column, type Group } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { Pill, TagPill } from '@/components/ui/pill';
import { useToast } from '@/components/ui/toast';
import { day, plural } from '@/lib/utils';

type Status = 'valid' | 'expiring' | 'expired';

interface Doc {
  id: string;
  title: string;
  owner: string;
  status: Status;
  expires: string;
  tags: string[];
}

const DOCS: Doc[] = [
  { id: '1', title: 'Passport', owner: 'Mara Quill', status: 'valid', expires: '2031-03-14', tags: ['identity', 'travel'] },
  { id: '2', title: 'Driving licence', owner: 'Mara Quill', status: 'expiring', expires: '2027-01-20', tags: ['identity'] },
  { id: '3', title: 'Tax return 2025', owner: 'Ivo Brandt', status: 'valid', expires: '2030-04-15', tags: ['tax'] },
  { id: '4', title: 'Lease agreement', owner: 'Ivo Brandt', status: 'expired', expires: '2026-09-30', tags: ['home', 'legal'] },
  { id: '5', title: 'Car insurance', owner: 'Ivo Brandt', status: 'expiring', expires: '2027-01-02', tags: ['car'] },
  { id: '6', title: 'Health card', owner: 'Mara Quill', status: 'valid', expires: '2029-11-30', tags: ['identity', 'health'] },
];

const STATUS = {
  valid: { tone: 'green', icon: CircleCheck, label: 'Valid' },
  expiring: { tone: 'amber', icon: CalendarClock, label: 'Expiring' },
  expired: { tone: 'red', icon: CalendarX2, label: 'Expired' },
} as const;

const columns: Column<Doc>[] = [
  {
    id: 'title',
    label: 'Name',
    icon: <Type />,
    width: 'minmax(200px,1fr)',
    render: (r) => (
      <>
        <FileText className="size-4 shrink-0 text-blue" />
        <span className="truncate">{r.title}</span>
      </>
    ),
  },
  { id: 'owner', label: 'Owner', icon: <User />, width: '120px', wide: true, render: (r) => <span className="truncate text-muted-foreground">{r.owner}</span> },
  {
    id: 'status',
    label: 'Status',
    icon: <CircleCheck />,
    width: '110px',
    render: (r) => (
      <Pill tone={STATUS[r.status].tone} icon={STATUS[r.status].icon}>
        {STATUS[r.status].label}
      </Pill>
    ),
  },
  { id: 'expires', label: 'Expires', icon: <Calendar />, width: '110px', render: (r) => <span className="tabular-nums text-muted-foreground">{day(r.expires)}</span> },
  { id: 'tags', label: 'Tags', icon: <Hash />, width: '150px', wide: true, render: (r) => r.tags.map((t) => <TagPill key={t} tag={t} />) },
];

/** Basic
 * Rows are a CSS grid: the first column flexes, the others are fixed. Click a row, or press J and K, to move the highlight. */
export function Basic() {
  const [peek, setPeek] = useState<string>();
  return (
    <div className="flex h-72 flex-col overflow-hidden rounded-md border border-border bg-background pt-2">
      <DataTable label="Documents" rows={DOCS} columns={columns} peek={peek} onPeek={setPeek} emptyIcon={FileText} emptyTitle="No documents yet" />
    </div>
  );
}

/** Sorting
 * Pass onSort to make headers clickable; the table shows the arrow, you sort the rows. A second click flips the order. */
export function Sorting() {
  const [peek, setPeek] = useState<string>();
  const [sort, setSort] = useState<keyof Doc>('expires');
  const [dir, setDir] = useState<'asc' | 'desc'>('asc');
  const rows = useMemo(() => {
    const sorted = [...DOCS].sort((a, b) => String(a[sort]).localeCompare(String(b[sort])));
    return dir === 'asc' ? sorted : sorted.reverse();
  }, [sort, dir]);
  const onSort = (id: string) => {
    if (id === sort) setDir(dir === 'asc' ? 'desc' : 'asc');
    else {
      setSort(id as keyof Doc);
      setDir('asc');
    }
  };
  return (
    <div className="flex h-72 flex-col overflow-hidden rounded-md border border-border bg-background pt-2">
      <DataTable
        label="Documents"
        rows={rows}
        columns={columns.map((c) => (c.id === 'tags' ? { ...c, sortable: false } : c))}
        sort={sort}
        dir={dir}
        onSort={onSort}
        peek={peek}
        onPeek={setPeek}
        emptyIcon={FileText}
        emptyTitle="No documents yet"
      />
    </div>
  );
}

/** Selection
 * selected and onSelect add checkboxes, and X toggles the highlighted row. Bulk actions appear once something is selected; delete asks first. */
export function Selection() {
  const [docs, setDocs] = useState(DOCS);
  const [peek, setPeek] = useState<string>();
  const [selected, setSelected] = useState(new Set<string>(['2', '5']));
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    const n = plural(selected.size, 'document');
    if (!(await confirm({ title: `Delete ${n}?`, body: 'They move to the trash for 30 days.', action: 'Move to trash' }))) return;
    setDocs((all) => all.filter((d) => !selected.has(d.id)));
    setSelected(new Set());
    toast(`Moved ${n} to the trash`);
  };
  return (
    <div className="flex h-80 flex-col overflow-hidden rounded-md border border-border bg-background">
      <div className="flex h-9 shrink-0 items-center gap-2 px-6 text-[12px] text-muted-foreground">
        {selected.size > 0 ? (
          <>
            <span className="tabular-nums">{selected.size} selected</span>
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <Button variant="danger" size="sm" className="ml-auto" onClick={remove}>
              <Trash2 /> Delete
            </Button>
          </>
        ) : (
          <span>{plural(docs.length, 'document')}</span>
        )}
      </div>
      <DataTable
        label="Documents"
        rows={docs}
        columns={columns.filter((c) => c.id !== 'tags')}
        peek={peek}
        onPeek={setPeek}
        selected={selected}
        onSelect={setSelected}
        emptyIcon={FileText}
        emptyTitle="No documents left"
        emptyText="Restore them from the trash within 30 days."
      />
    </div>
  );
}

/** Grouped
 * groups split the rows under foldable headings with a count. Pass rows too: it drives select all and the empty state. */
export function Grouped() {
  const [peek, setPeek] = useState<string>();
  const groups: Group<Doc>[] = (['expired', 'expiring', 'valid'] as const).map((s) => ({
    key: s,
    label: (
      <Pill tone={STATUS[s].tone} icon={STATUS[s].icon}>
        {STATUS[s].label}
      </Pill>
    ),
    rows: DOCS.filter((d) => d.status === s),
  }));
  return (
    <div className="flex h-[420px] flex-col overflow-hidden rounded-md border border-border bg-background pt-2">
      <DataTable
        label="Documents by status"
        rows={DOCS}
        groups={groups}
        columns={columns.filter((c) => c.id !== 'status')}
        peek={peek}
        onPeek={setPeek}
        emptyIcon={FileText}
        emptyTitle="No documents yet"
      />
    </div>
  );
}

/** Filter
 * Give searchRef your filter field and / focuses it. When nothing matches, say so and how to widen the search. */
export function Filter() {
  const [peek, setPeek] = useState<string>();
  const [query, setQuery] = useState('lease');
  const search = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const rows = DOCS.filter((d) => !q || `${d.title} ${d.owner} ${d.tags.join(' ')}`.toLowerCase().includes(q));
  return (
    <div className="flex h-72 flex-col overflow-hidden rounded-md border border-border bg-background">
      <div className="flex h-12 shrink-0 items-center gap-2 px-6">
        <div className="relative w-56">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
          <Input ref={search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter" aria-label="Filter documents" className="pl-7" />
        </div>
        <span className="text-[11.5px] tabular-nums text-faint">{plural(rows.length, 'result')}</span>
      </div>
      <DataTable
        label="Documents"
        rows={rows}
        columns={columns}
        peek={peek}
        onPeek={setPeek}
        searchRef={search}
        emptyIcon={Search}
        emptyTitle="No documents match"
        emptyText="Try another word, or clear the filter."
      />
    </div>
  );
}

/** Empty
 * With no rows the table keeps its headers and shows the Empty state with the next step. */
export function EmptyTable() {
  return (
    <div className="flex h-80 flex-col overflow-hidden rounded-md border border-border bg-background pt-2">
      <DataTable
        label="Documents"
        rows={[]}
        columns={columns}
        peek={undefined}
        onPeek={() => {}}
        emptyIcon={FileText}
        emptyTitle="No documents yet"
        emptyText={
          <div className="flex flex-col items-center gap-3">
            Drop files on the window, or add them from your computer.
            <Button variant="primary">
              <Plus /> Add files
            </Button>
          </div>
        }
      />
    </div>
  );
}

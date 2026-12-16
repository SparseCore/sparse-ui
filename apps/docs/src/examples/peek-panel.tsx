import { Calendar, CalendarClock, CalendarX2, CircleCheck, ExternalLink, FileText, Hash, History, Link2, Trash2, Type, User } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Empty } from '@/components/ui/empty';
import { Input, Textarea } from '@/components/ui/input';
import { PageFrame } from '@/components/ui/page-frame';
import { PeekPanel } from '@/components/ui/peek-panel';
import { Pill, TagPill } from '@/components/ui/pill';
import { Prop } from '@/components/ui/prop';
import { SectionLabel } from '@/components/ui/section-label';
import { Tabs } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { Tip } from '@/components/ui/tooltip';
import { cn, day, relative } from '@/lib/utils';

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
  { id: 'expires', label: 'Expires', icon: <Calendar />, width: '110px', wide: true, render: (r) => <span className="tabular-nums text-muted-foreground">{day(r.expires)}</span> },
];

function DocDetails({ doc }: { doc: Doc }) {
  const s = STATUS[doc.status];
  return (
    <div className="space-y-3 p-4">
      <div className="font-heading text-[16px] font-bold">{doc.title}</div>
      <div>
        <SectionLabel>Properties</SectionLabel>
        <Prop icon={User} label="Owner">
          {doc.owner}
        </Prop>
        <Prop icon={CircleCheck} label="Status">
          <Pill tone={s.tone} icon={s.icon}>
            {s.label}
          </Pill>
        </Prop>
        <Prop icon={Calendar} label="Expires">
          <span className="tabular-nums">{day(doc.expires)}</span>
        </Prop>
        <Prop icon={Hash} label="Tags">
          {doc.tags.map((t) => (
            <TagPill key={t} tag={t} />
          ))}
        </Prop>
      </div>
    </div>
  );
}

/** Basic
 * Click a row to inspect it beside the list. Columns marked wide hide while the panel is open; Esc closes it, J and K move it. */
export function Basic() {
  const [peek, setPeek] = useState<string | undefined>('2');
  const search = useRef<HTMLInputElement>(null);
  const doc = DOCS.find((d) => d.id === peek);
  return (
    <div className="h-[420px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Documents"
        actions={<Input ref={search} placeholder="Filter" className="w-40" />}
        side={
          doc && (
            <PeekPanel label={doc.title} onClose={() => setPeek(undefined)}>
              <DocDetails doc={doc} />
            </PeekPanel>
          )
        }
      >
        <DataTable label="Documents" rows={DOCS} columns={columns} peek={peek} onPeek={setPeek} searchRef={search} emptyIcon={FileText} emptyTitle="No documents yet" />
      </PageFrame>
    </div>
  );
}

/** With toolbar
 * toolbar holds the record's actions: open it in full, copy a link, delete. Delete asks first, then closes the panel. */
export function WithToolbar() {
  const [docs, setDocs] = useState(DOCS);
  const [peek, setPeek] = useState<string | undefined>('4');
  const toast = useToast();
  const confirm = useConfirm();
  const doc = docs.find((d) => d.id === peek);
  const remove = async (d: Doc) => {
    if (!(await confirm({ title: `Delete "${d.title}"?`, body: 'It moves to the trash for 30 days.', action: 'Move to trash' }))) return;
    setDocs((all) => all.filter((x) => x.id !== d.id));
    setPeek(undefined);
    toast(`Moved "${d.title}" to the trash`);
  };
  return (
    <div className="h-[420px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Documents"
        side={
          doc && (
            <PeekPanel
              label={doc.title}
              onClose={() => setPeek(undefined)}
              toolbar={
                <>
                  <Tip label="Open as page">
                    <Button variant="ghost" size="icon" aria-label="Open as page" onClick={() => toast(`Opened "${doc.title}"`)}>
                      <ExternalLink />
                    </Button>
                  </Tip>
                  <Tip label="Copy link">
                    <Button variant="ghost" size="icon" aria-label="Copy link" onClick={() => toast('Link copied')}>
                      <Link2 />
                    </Button>
                  </Tip>
                  <Tip label="Delete">
                    <Button variant="ghost" size="icon" aria-label="Delete" className="hover:text-red" onClick={() => remove(doc)}>
                      <Trash2 />
                    </Button>
                  </Tip>
                </>
              }
            >
              <DocDetails doc={doc} />
            </PeekPanel>
          )
        }
      >
        <DataTable label="Documents" rows={docs} columns={columns} peek={peek} onPeek={setPeek} emptyIcon={FileText} emptyTitle="No documents left" />
      </PageFrame>
    </div>
  );
}

const NOTES = [
  { id: 'n1', title: 'Weekly sync, 9 Dec', body: 'Launch moves to 14 Mar. Owners update their sections by Friday.', edited: Date.now() - 12 * 60_000 },
  { id: 'n2', title: 'Pricing page copy', body: 'Lead with the team plan. Drop the comparison table.', edited: Date.now() - 3 * 3_600_000 },
  { id: 'n3', title: 'Interview: Northwind', body: 'They export to CSV every Friday and fix the tags by hand.', edited: Date.now() - 26 * 3_600_000 },
  { id: 'n4', title: 'Release checklist', body: 'Freeze the branch, run the smoke tests, write the notes.', edited: Date.now() - 3 * 86_400_000 },
];

/** With a plain list
 * Any list works: put the panel last in the same flex row. Here it edits the note in place. */
export function PlainList() {
  const [notes, setNotes] = useState(NOTES);
  const [peek, setPeek] = useState<string | undefined>('n1');
  const note = notes.find((n) => n.id === peek);
  const edit = (body: string) => setNotes((all) => all.map((n) => (n.id === peek ? { ...n, body, edited: Date.now() } : n)));
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border bg-background">
      <div className="min-w-0 flex-1 overflow-y-auto p-2">
        {notes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setPeek(n.id)}
            className={cn('flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-left hover:bg-hover', n.id === peek && 'bg-signal-soft hover:bg-signal-soft')}
          >
            <span className="flex w-full items-center gap-2 text-[13px]">
              <span className="min-w-0 flex-1 truncate font-medium">{n.title}</span>
              <span className="text-[11.5px] tabular-nums text-faint">{relative(new Date(n.edited).toISOString())}</span>
            </span>
            <span className="truncate text-[12.5px] text-muted-foreground">{n.body}</span>
          </button>
        ))}
      </div>
      {note && (
        <PeekPanel label={note.title} onClose={() => setPeek(undefined)}>
          <div className="space-y-2 p-4">
            <div className="font-heading text-[16px] font-bold">{note.title}</div>
            <Textarea value={note.body} onChange={(e) => edit(e.target.value)} aria-label="Note" rows={6} />
            <div className="text-[11.5px] text-faint">Saved {relative(new Date(note.edited).toISOString())}</div>
          </div>
        </PeekPanel>
      )}
    </div>
  );
}

/** With tabs
 * Split a busy record into tabs under the toolbar. Each tab that can be empty says so. */
export function WithTabs() {
  const [peek, setPeek] = useState<string | undefined>('1');
  const [tab, setTab] = useState('details');
  const doc = DOCS.find((d) => d.id === peek);
  return (
    <div className="h-[420px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Documents"
        side={
          doc && (
            <PeekPanel label={doc.title} onClose={() => setPeek(undefined)}>
              <Tabs
                aria-label="Record"
                className="px-4"
                value={tab}
                onValueChange={setTab}
                items={[
                  { value: 'details', label: 'Details' },
                  { value: 'activity', label: 'Activity', count: 0 },
                ]}
              />
              {tab === 'details' ? (
                <DocDetails doc={doc} />
              ) : (
                <Empty icon={History} title="No activity yet">
                  Edits and comments on this document show up here.
                </Empty>
              )}
            </PeekPanel>
          )
        }
      >
        <DataTable label="Documents" rows={DOCS} columns={columns} peek={peek} onPeek={setPeek} emptyIcon={FileText} emptyTitle="No documents yet" />
      </PageFrame>
    </div>
  );
}

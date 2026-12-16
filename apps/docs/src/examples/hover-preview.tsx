import { CalendarClock, CalendarX2, CircleCheck, CircleDashed, CircleDot, FileText } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { HoverPreview } from '@/components/ui/hover-preview';
import { Pill, TagPill } from '@/components/ui/pill';
import { day } from '@/lib/utils';

interface Doc {
  id: string;
  title: string;
  owner: string;
  status: 'valid' | 'expiring' | 'expired';
  expires: string;
  tags: string[];
}

const DOCS: Doc[] = [
  { id: '1', title: 'Passport', owner: 'Mara Quill', status: 'valid', expires: '2031-03-14', tags: ['identity', 'travel'] },
  { id: '2', title: 'Driving licence', owner: 'Mara Quill', status: 'expiring', expires: '2027-01-20', tags: ['identity'] },
  { id: '3', title: 'Lease agreement', owner: 'Ivo Brandt', status: 'expired', expires: '2026-09-30', tags: ['home', 'legal'] },
  { id: '4', title: 'Car insurance', owner: 'Ivo Brandt', status: 'valid', expires: '2027-06-01', tags: ['car'] },
];

const STATUS = {
  valid: { tone: 'green', icon: CircleCheck, label: 'Valid' },
  expiring: { tone: 'amber', icon: CalendarClock, label: 'Expiring' },
  expired: { tone: 'red', icon: CalendarX2, label: 'Expired' },
} as const;

function DocCard({ doc }: { doc: Doc }) {
  const s = STATUS[doc.status];
  return (
    <>
      <div className="paper-bg flex h-36 items-center justify-center">
        <FileText className="size-10 text-faint" strokeWidth={1.25} />
      </div>
      <div className="space-y-2 p-3">
        <div className="truncate font-heading text-[14px] font-bold">{doc.title}</div>
        <div className="flex flex-wrap gap-1">
          <Pill tone={s.tone} icon={s.icon}>
            {s.label}
          </Pill>
          {doc.tags.map((t) => (
            <TagPill key={t} tag={t} />
          ))}
        </div>
        <div className="grid grid-cols-[64px_1fr] gap-y-1 text-[12px]">
          <span className="text-faint">Owner</span>
          <span className="truncate">{doc.owner}</span>
          <span className="text-faint">Expires</span>
          <span className="tabular-nums">{day(doc.expires)}</span>
        </div>
      </div>
    </>
  );
}

/** Basic
 * A record named in running text. Hover the name for a card; a click goes on to the record and closes it. */
export function Basic() {
  const doc = DOCS[1]!;
  return (
    <p className="text-[13px] text-muted-foreground">
      Renew your{' '}
      <HoverPreview card={() => <DocCard doc={doc} />}>
        <button type="button" className="font-medium text-foreground underline decoration-border underline-offset-2 hover:decoration-foreground">
          {doc.title}
        </button>
      </HoverPreview>{' '}
      before the trip to Lisbon.
    </p>
  );
}

/** In a list
 * Names in a narrow list, with the card opening to the right so it does not cover the next rows. */
export function InList() {
  return (
    <div className="w-72 rounded-lg border border-border bg-background p-1">
      {DOCS.map((d) => (
        <HoverPreview key={d.id} card={() => <DocCard doc={d} />}>
          <button type="button" className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] hover:bg-hover">
            <FileText className="size-4 shrink-0 text-blue" />
            <span className="min-w-0 flex-1 truncate">{d.title}</span>
            <span className="text-[11.5px] tabular-nums text-faint">{day(d.expires)}</span>
          </button>
        </HoverPreview>
      ))}
    </div>
  );
}

const PEOPLE = [
  { name: 'Mara Quill', role: 'Product lead', team: 'Growth', email: 'mara@acme.test', local: '14:20' },
  { name: 'Ivo Brandt', role: 'Engineer', team: 'Platform', email: 'ivo@acme.test', local: '08:20' },
];

/** Person
 * A card without the preview strip: avatar, role and the facts people check before they write. */
export function Person() {
  return (
    <div className="flex flex-wrap items-center gap-1 text-[13px] text-muted-foreground">
      Reviewers:
      {PEOPLE.map((p) => (
        <HoverPreview
          key={p.name}
          side="bottom"
          card={() => (
            <div className="space-y-3 p-3">
              <div className="flex items-center gap-2">
                <Avatar name={p.name} size="lg" />
                <div className="min-w-0">
                  <div className="truncate font-heading text-[14px] font-bold">{p.name}</div>
                  <div className="truncate text-[12px] text-muted-foreground">{p.role}</div>
                </div>
              </div>
              <div className="grid grid-cols-[64px_1fr] gap-y-1 text-[12px]">
                <span className="text-faint">Team</span>
                <span>{p.team}</span>
                <span className="text-faint">Email</span>
                <span className="truncate">{p.email}</span>
                <span className="text-faint">Local time</span>
                <span className="tabular-nums">{p.local}</span>
              </div>
            </div>
          )}
        >
          <button type="button" className="inline-flex h-6 items-center gap-1.5 rounded-md px-1 text-foreground hover:bg-hover">
            <Avatar name={p.name} size="xs" />
            {p.name}
          </button>
        </HoverPreview>
      ))}
    </div>
  );
}

const ISSUES = [
  { id: 'ENG-142', title: 'Date filter skips the last day of the month', status: 'progress', assignee: 'Ivo Brandt', due: '2026-12-18' },
  { id: 'ENG-139', title: 'Export to CSV drops the tags column', status: 'open', assignee: 'Mara Quill', due: '2027-01-08' },
] as const;

const ISSUE_STATUS = {
  open: { tone: 'gray', icon: CircleDashed, label: 'Open' },
  progress: { tone: 'blue', icon: CircleDot, label: 'In progress' },
} as const;

/** Mention
 * An ID mentioned in a comment. The card opens above, so it does not hide the thread below. */
export function Mention() {
  return (
    <div className="max-w-xl space-y-1 text-[13px]">
      <div className="flex items-center gap-2">
        <Avatar name="Mara Quill" size="xs" />
        <span className="font-medium">Mara Quill</span>
        <span className="text-[11.5px] text-faint">2 h ago</span>
      </div>
      <p className="pl-7 text-muted-foreground">
        This looks like the same cause as{' '}
        {ISSUES.map((issue, i) => {
          const s = ISSUE_STATUS[issue.status];
          return (
            <span key={issue.id}>
              {i > 0 && ' and '}
              <HoverPreview
                side="top"
                card={() => (
                  <div className="space-y-2 p-3">
                    <div className="font-mono text-[11.5px] text-faint">{issue.id}</div>
                    <div className="font-heading text-[14px] font-bold">{issue.title}</div>
                    <Pill tone={s.tone} icon={s.icon}>
                      {s.label}
                    </Pill>
                    <div className="grid grid-cols-[64px_1fr] gap-y-1 text-[12px]">
                      <span className="text-faint">Assignee</span>
                      <span>{issue.assignee}</span>
                      <span className="text-faint">Due</span>
                      <span className="tabular-nums">{day(issue.due)}</span>
                    </div>
                  </div>
                )}
              >
                <button type="button" className="rounded bg-muted px-1 font-mono text-[11.5px] text-foreground hover:bg-hover">
                  {issue.id}
                </button>
              </HoverPreview>
            </span>
          );
        })}
        . Can we fix both in one change?
      </p>
    </div>
  );
}

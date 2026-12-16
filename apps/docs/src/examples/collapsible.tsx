import { FileText, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible } from '@/components/ui/collapsible';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SectionLabel } from '@/components/ui/section-label';
import { Switch } from '@/components/ui/switch';

/** Collapsible
 * Fold away what most people do not need. Starts closed with defaultOpen={false}. */
export function Basic() {
  const [port, setPort] = useState('8080');
  const [proxy, setProxy] = useState(false);
  return (
    <div className="w-full max-w-sm space-y-3">
      <Field label="Server name">
        <Input defaultValue="studio-01" />
      </Field>
      <Collapsible title="Advanced settings" defaultOpen={false}>
        <div className="space-y-3 pb-1 pt-2">
          <Field label="Port">
            <Input value={port} onChange={(e) => setPort(e.target.value)} className="w-24 tabular-nums" />
          </Field>
          <label className="flex items-center justify-between text-[13px]">
            Use a proxy
            <Switch checked={proxy} onChange={setProxy} label="Use a proxy" />
          </label>
        </div>
      </Collapsible>
    </div>
  );
}

/** Sidebar group
 * A count after the title and an action that shows on hover. */
export function Group() {
  const [pages, setPages] = useState(['Launch plan', 'Budget 2027', 'Reading list']);
  return (
    <div className="w-60 rounded-lg border border-border bg-sidebar p-1.5">
      <Collapsible
        title="Favourites"
        count={pages.length}
        actions={
          <Button variant="ghost" size="icon-sm" aria-label="Add page" onClick={() => setPages([...pages, `Untitled ${pages.length + 1}`])}>
            <Plus />
          </Button>
        }
      >
        {pages.map((p) => (
          <button key={p} type="button" className="flex h-7 w-full items-center gap-2 rounded-md px-1.5 text-[13px] hover:bg-hover">
            <FileText className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{p}</span>
          </button>
        ))}
      </Collapsible>
    </div>
  );
}

const SECTIONS = [
  { id: 'today', title: 'Today', tasks: ['Call the landlord', 'Pay the electricity bill'] },
  { id: 'week', title: 'This week', tasks: ['Renew passport', 'Book the dentist', 'Send the invoice'] },
  { id: 'later', title: 'Later', tasks: ['Sort old receipts'] },
];

/** Controlled
 * Hold the open state yourself to open or close several at once. */
export function Controlled() {
  const [open, setOpen] = useState<string[]>(['today']);
  const all = open.length === SECTIONS.length;
  return (
    <div className="w-full max-w-sm space-y-1">
      <SectionLabel
        right={
          <Button variant="ghost" size="sm" onClick={() => setOpen(all ? [] : SECTIONS.map((s) => s.id))}>
            {all ? 'Collapse all' : 'Expand all'}
          </Button>
        }
      >
        Tasks
      </SectionLabel>
      {SECTIONS.map((s) => (
        <Collapsible
          key={s.id}
          title={s.title}
          count={s.tasks.length}
          open={open.includes(s.id)}
          onOpenChange={(v) => setOpen((ids) => (v ? [...ids, s.id] : ids.filter((id) => id !== s.id)))}
        >
          {s.tasks.map((t) => (
            <div key={t} className="flex h-7 items-center text-[13px]">
              {t}
            </div>
          ))}
        </Collapsible>
      ))}
    </div>
  );
}

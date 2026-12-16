import { FileText, Inbox, Plus, SearchX, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';

/** Empty
 * An icon, a title, and one line that says what to do next. */
export function Default() {
  return (
    <Empty icon={FileText} title="No documents yet">
      Drop files here or press Add files.
    </Empty>
  );
}

/** With action
 * Put the next step right in it, as a button. */
export function WithAction() {
  return (
    <Empty icon={Upload} title="No files in this folder">
      <div className="flex flex-col items-center gap-3">
        Upload a file or drag one in from your desktop.
        <Button variant="primary">
          <Plus /> Add files
        </Button>
      </div>
    </Empty>
  );
}

const people = ['Mara Quill', 'Ivo Brandt', 'Lena Park', 'Tom Okafor'];

/** No search results
 * Say nothing matched and offer to clear the search. */
export function NoResults() {
  const [q, setQ] = useState('roadmap');
  const hits = people.filter((p) => p.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="w-80 space-y-1">
      <Input placeholder="Filter people" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.length ? (
        hits.map((p) => (
          <div key={p} className="flex h-8 items-center rounded-md px-2 text-[13px] hover:bg-hover">
            {p}
          </div>
        ))
      ) : (
        <Empty icon={SearchX} title={`No one matches "${q}"`}>
          <Button variant="ghost" onClick={() => setQ('')}>
            Clear filter
          </Button>
        </Empty>
      )}
    </div>
  );
}

/** List that empties
 * The same list switches to Empty when its last item goes. */
export function ListThatEmpties() {
  const [items, setItems] = useState(['Review pricing page', 'Send invoices']);
  return (
    <div className="w-80 rounded-lg border border-border bg-card">
      <div className="flex h-9 items-center border-b border-border px-3 text-[12px] text-muted-foreground">Inbox</div>
      {items.length ? (
        <div className="p-1">
          {items.map((t) => (
            <div key={t} className="group flex h-8 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
              <span className="flex-1 truncate">{t}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`Done: ${t}`} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => setItems((all) => all.filter((x) => x !== t))}>
                <X />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={Inbox} title="Inbox zero">
          New mentions and assignments show up here.
        </Empty>
      )}
    </div>
  );
}

/** Framed
 * Where the list would be a card: a dashed card over a faint dot grid, in the border colour of either theme. */
export function Framed() {
  return (
    <div className="max-w-md">
      <Empty framed icon={Inbox} title="Nothing delivered yet">
        Each delivery shows here with its files, after it is checked.
      </Empty>
    </div>
  );
}

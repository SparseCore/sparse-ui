import { SearchX } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Pill } from '@/components/ui/pill';
import { renderRows, useVirtualRows } from '@/components/ui/virtual-rows';

const WORDS = ['Invoice', 'Contract', 'Receipt', 'Report', 'Offer', 'Statement'];

const CLIENTS = ['Northwind', 'Fabrikam', 'Contoso', 'Tailspin', 'Litware'];

const ROWS = Array.from({ length: 10000 }, (_, i) => ({
  id: `DOC-${String(i + 1).padStart(5, '0')}`,
  title: `${WORDS[i % WORDS.length]} for ${CLIENTS[i % CLIENTS.length]}`,
  amount: ((i * 7919) % 90000) / 100 + 10,
}));

/** Virtual rows
 * 10,000 rows, but only those near the view are in the page. Give the hook the scroll box and a row height. */
export function Basic() {
  const scroll = useRef<HTMLDivElement>(null);
  const v = useVirtualRows({ count: ROWS.length, scroll, estimate: () => 33 });
  return (
    <div ref={scroll} className="h-64 w-[28rem] overflow-auto rounded-md border border-border">
      {renderRows(v, (i) => (
        <div key={ROWS[i]!.id} ref={v.measure} data-index={i} className="flex h-8 items-center gap-3 border-b border-border px-2 text-[13px]">
          <span className="font-mono text-[11.5px] text-faint">{ROWS[i]!.id}</span>
          <span className="min-w-0 flex-1 truncate">{ROWS[i]!.title}</span>
        </div>
      ))}
    </div>
  );
}

/** Sticky header
 * Rows stay in normal flow, so a sticky header keeps working. Pass its height as margin. */
export function StickyHeader() {
  const scroll = useRef<HTMLDivElement>(null);
  const v = useVirtualRows({ count: ROWS.length, scroll, estimate: () => 33, margin: 32 });
  return (
    <div ref={scroll} className="h-64 w-[28rem] overflow-auto rounded-md border border-border">
      <div className="sticky top-0 z-10 flex h-8 items-center gap-3 border-b border-border bg-muted px-2 text-[12px] font-medium text-muted-foreground">
        <span className="w-20">Number</span>
        <span className="flex-1">Title</span>
        <span>Amount</span>
      </div>
      {renderRows(v, (i) => (
        <div key={ROWS[i]!.id} ref={v.measure} data-index={i} className="flex h-8 items-center gap-3 border-b border-border px-2 text-[13px] hover:bg-hover">
          <span className="w-20 font-mono text-[11.5px] text-faint">{ROWS[i]!.id}</span>
          <span className="min-w-0 flex-1 truncate">{ROWS[i]!.title}</span>
          <span className="tabular-nums">€{ROWS[i]!.amount.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}

const NOTES = Array.from({ length: 2000 }, (_, i) => ({
  id: i,
  author: CLIENTS[i % CLIENTS.length]!,
  text: i % 3 === 0 ? 'Asked for the signed copy and a second invoice for the extra seats. Will send both by Friday.' : i % 3 === 1 ? 'Paid.' : 'Moved the call to next week.',
}));

/** Rows of different heights
 * Each row is measured after render (ref={v.measure} with data-index), so wrapped text is fine. */
export function VariableHeight() {
  const scroll = useRef<HTMLDivElement>(null);
  const v = useVirtualRows({ count: NOTES.length, scroll, estimate: () => 48 });
  return (
    <div ref={scroll} className="h-64 w-80 overflow-auto rounded-md border border-border">
      {renderRows(v, (i) => (
        <div key={NOTES[i]!.id} ref={v.measure} data-index={i} className="border-b border-border px-3 py-2 text-[13px]">
          <div className="text-[12px] font-medium text-muted-foreground">{NOTES[i]!.author}</div>
          <div>{NOTES[i]!.text}</div>
        </div>
      ))}
    </div>
  );
}

/** Filter
 * Count the filtered list. Under 150 rows it renders whole; with no match, show Empty. */
export function Filter() {
  const scroll = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const shown = useMemo(() => ROWS.filter((r) => `${r.id} ${r.title}`.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  const v = useVirtualRows({ count: shown.length, scroll, estimate: () => 33 });
  return (
    <div className="w-[28rem] space-y-2">
      <div className="flex items-center gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title or number" aria-label="Filter" />
        <Pill tone={v.enabled ? 'blue' : 'gray'} className="tabular-nums">
          {shown.length.toLocaleString('en')} rows · {v.enabled ? 'virtual' : 'all in the page'}
        </Pill>
      </div>
      <div ref={scroll} className="h-56 overflow-auto rounded-md border border-border">
        {shown.length ? (
          renderRows(v, (i) => (
            <div key={shown[i]!.id} ref={v.measure} data-index={i} className="flex h-8 items-center gap-3 border-b border-border px-2 text-[13px]">
              <span className="font-mono text-[11.5px] text-faint">{shown[i]!.id}</span>
              <span className="min-w-0 flex-1 truncate">{shown[i]!.title}</span>
            </div>
          ))
        ) : (
          <Empty icon={SearchX} title="No documents match">
            Try a client name, like Contoso.
          </Empty>
        )}
      </div>
    </div>
  );
}

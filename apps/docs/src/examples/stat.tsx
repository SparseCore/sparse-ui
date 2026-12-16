import { CalendarClock, CalendarX2, CircleCheck, Clock, FileText, HardDrive, Timer, TrendingDown, TrendingUp, Users, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Pill } from '@/components/ui/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { Stat } from '@/components/ui/stat';
import { day } from '@/lib/utils';

/** Basic
 * A row of tiles that answers "how many" before the list below does. */
export function Basic() {
  return (
    <div className="grid max-w-xl grid-cols-3 gap-2">
      <Stat icon={FileText} label="Documents" value={128} />
      <Stat icon={Users} label="Members" value={8} />
      <Stat icon={HardDrive} label="Files" value="1,204" />
    </div>
  );
}

/** Status tones
 * tone colours only the icon, and only when the number is a status: green ok, amber soon, red overdue. */
export function Tones() {
  return (
    <div className="grid max-w-xl grid-cols-3 gap-2">
      <Stat icon={CircleCheck} label="Valid" value={124} tone="text-green" />
      <Stat icon={CalendarClock} label="Expiring in 30 days" value={3} tone="text-amber" />
      <Stat icon={CalendarX2} label="Expired" value={1} tone="text-red" />
    </div>
  );
}

/** Units
 * value takes a node: put the unit in a small faint span so the number stays the thing you read. */
export function Units() {
  const unit = 'ml-0.5 font-sans text-[12px] font-normal text-faint';
  return (
    <div className="grid grid-cols-4 gap-2">
      <Stat
        icon={HardDrive}
        label="Storage used"
        value={
          <>
            42.6<span className={unit}>GB</span>
          </>
        }
      />
      <Stat
        icon={Wallet}
        label="Spent this month"
        value={
          <>
            €1,840<span className={unit}>of €2,500</span>
          </>
        }
      />
      <Stat
        icon={Timer}
        label="Median response"
        value={
          <>
            1.4<span className={unit}>h</span>
          </>
        }
      />
      <Stat
        icon={CircleCheck}
        label="Done"
        value={
          <>
            86<span className={unit}>%</span>
          </>
        }
        tone="text-green"
      />
    </div>
  );
}

/** With trend
 * A change since last period as a pill next to the number. Green and red say good and bad, not up and down. */
export function WithTrend() {
  return (
    <div className="grid max-w-xl grid-cols-3 gap-2">
      <Stat
        icon={Users}
        label="Active members"
        value={
          <span className="flex items-center gap-2">
            1,284
            <Pill tone="green" icon={TrendingUp} className="font-sans">
              12%
            </Pill>
          </span>
        }
      />
      <Stat
        icon={Clock}
        label="Open tickets"
        value={
          <span className="flex items-center gap-2">
            37
            <Pill tone="green" icon={TrendingDown} className="font-sans">
              8%
            </Pill>
          </span>
        }
      />
      <Stat
        icon={CalendarX2}
        label="Overdue"
        value={
          <span className="flex items-center gap-2">
            5
            <Pill tone="red" icon={TrendingUp} className="font-sans">
              2
            </Pill>
          </span>
        }
      />
    </div>
  );
}

type Status = 'valid' | 'expiring' | 'expired';

const DOCS: { id: string; title: string; status: Status; expires: string }[] = [
  { id: '1', title: 'Passport', status: 'valid', expires: '2031-03-14' },
  { id: '2', title: 'Driving licence', status: 'expiring', expires: '2027-01-20' },
  { id: '3', title: 'Car insurance', status: 'expiring', expires: '2027-01-02' },
  { id: '4', title: 'Lease agreement', status: 'expired', expires: '2026-09-30' },
  { id: '5', title: 'Tax return 2025', status: 'valid', expires: '2030-04-15' },
];

/** As filters
 * onClick turns a tile into a filter for the list under it; active marks the chosen one, a second click clears it. */
export function AsFilters() {
  const [filter, setFilter] = useState<Status | null>(null);
  const count = (s: Status) => DOCS.filter((d) => d.status === s).length;
  const shown = filter ? DOCS.filter((d) => d.status === filter) : DOCS;
  return (
    <div className="max-w-xl space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Stat icon={CircleCheck} label="Valid" value={count('valid')} tone="text-green" active={filter === 'valid'} onClick={() => setFilter(filter === 'valid' ? null : 'valid')} />
        <Stat icon={CalendarClock} label="Expiring" value={count('expiring')} tone="text-amber" active={filter === 'expiring'} onClick={() => setFilter(filter === 'expiring' ? null : 'expiring')} />
        <Stat icon={CalendarX2} label="Expired" value={count('expired')} tone="text-red" active={filter === 'expired'} onClick={() => setFilter(filter === 'expired' ? null : 'expired')} />
      </div>
      <div className="flex h-7 items-center gap-2 text-[11.5px] text-faint">
        {filter ? `Showing ${filter} documents` : 'Showing all documents'}
        {filter && (
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setFilter(null)}>
            Show all
          </Button>
        )}
      </div>
      <div className="rounded-lg border border-border bg-background">
        {shown.length === 0 ? (
          <Empty icon={FileText} title="No documents" />
        ) : (
          shown.map((d) => (
            <div key={d.id} className="flex h-8 items-center gap-2 border-b border-border px-3 text-[13px] last:border-b-0">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{d.title}</span>
              <span className="text-[12px] tabular-nums text-muted-foreground">{day(d.expires)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** Loading
 * Keep the tile and swap only the value for a skeleton of the same height, so nothing jumps when the number lands. */
export function Loading() {
  const [total, setTotal] = useState<number | null>(null);
  const load = () => {
    setTotal(null);
    setTimeout(() => setTotal(128), 1200);
  };
  useEffect(load, []);
  return (
    <div className="flex items-end gap-3">
      <div className="grid w-[380px] grid-cols-2 gap-2">
        <Stat icon={FileText} label="Documents" value={total ?? <Skeleton className="h-5 w-12" />} />
        <Stat icon={CalendarClock} label="Expiring" value={total === null ? <Skeleton className="h-5 w-8" /> : 3} tone="text-amber" />
      </div>
      <Button onClick={load}>Reload</Button>
    </div>
  );
}

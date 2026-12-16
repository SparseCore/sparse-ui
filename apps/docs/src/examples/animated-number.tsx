import { CircleCheck, CircleDot, Clock, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Stat } from '@/components/ui/stat';
import { ToggleGroup } from '@/components/ui/toggle-group';

/** Animated number
 * Counts to the new value when it changes. The first render shows the real value, never a count-up from zero. */
export function Basic() {
  const [seats, setSeats] = useState(12);
  return (
    <div className="flex items-center gap-2">
      <Button size="icon" aria-label="Remove a seat" disabled={seats <= 1} onClick={() => setSeats((n) => n - 1)}>
        <Minus />
      </Button>
      <span className="w-20 text-center text-[13px]">
        <AnimatedNumber value={seats} className="font-heading text-[16px] font-bold" /> seats
      </span>
      <Button size="icon" aria-label="Add a seat" onClick={() => setSeats((n) => n + 1)}>
        <Plus />
      </Button>
    </div>
  );
}

const TASKS = [
  { team: 'design', status: 'open', hours: 14 },
  { team: 'design', status: 'done', hours: 32 },
  { team: 'engineering', status: 'open', hours: 61 },
  { team: 'engineering', status: 'done', hours: 118 },
  { team: 'support', status: 'open', hours: 9 },
  { team: 'support', status: 'done', hours: 27 },
];

/** Totals under a filter
 * Stat values count when the filter changes, so the user sees how much moved. Digits are tabular: the width holds still. */
export function FilteredTotals() {
  const [team, setTeam] = useState('all');
  const rows = TASKS.filter((t) => team === 'all' || t.team === team);
  const sum = (status: string) => rows.filter((t) => t.status === status).reduce((n, t) => n + t.hours, 0);
  return (
    <div className="max-w-xl space-y-3">
      <ToggleGroup
        aria-label="Team"
        value={team}
        onValueChange={(v) => v && setTeam(v)}
        items={[
          { value: 'all', label: 'All teams' },
          { value: 'design', label: 'Design' },
          { value: 'engineering', label: 'Engineering' },
          { value: 'support', label: 'Support' },
        ]}
      />
      <div className="grid grid-cols-3 gap-2">
        <Stat icon={CircleDot} label="Open, hours" tone="text-blue" value={<AnimatedNumber value={sum('open')} />} />
        <Stat icon={CircleCheck} label="Done, hours" tone="text-green" value={<AnimatedNumber value={sum('done')} />} />
        <Stat icon={Clock} label="Total, hours" value={<AnimatedNumber value={sum('open') + sum('done')} />} />
      </div>
    </div>
  );
}

const EUR = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

/** Currency and percent
 * format gets every value in between, so pass the same formatter you use for the final value. */
export function Formatted() {
  const [seats, setSeats] = useState(5);
  const price = seats * 8;
  const discount = seats >= 10 ? 0.15 : seats >= 5 ? 0.05 : 0;
  return (
    <div className="w-72 space-y-2 rounded-lg border border-border bg-card p-3 text-[13px]">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Seats</span>
        <div className="flex items-center gap-1">
          <Button size="icon-sm" variant="ghost" aria-label="Fewer seats" disabled={seats <= 1} onClick={() => setSeats((n) => n - 1)}>
            <Minus />
          </Button>
          <span className="w-6 text-center tabular-nums">{seats}</span>
          <Button size="icon-sm" variant="ghost" aria-label="More seats" onClick={() => setSeats((n) => n + 1)}>
            <Plus />
          </Button>
        </div>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Discount</span>
        <AnimatedNumber value={discount} format={(n) => `${(n * 100).toFixed(0)}%`} />
      </div>
      <div className="flex justify-between border-t border-border pt-2 font-medium">
        <span>Per month</span>
        <AnimatedNumber value={price * (1 - discount)} format={(n) => EUR.format(n)} />
      </div>
    </div>
  );
}

const FILES = ['Lease agreement.pdf', 'Passport scan.jpg', 'Tax return 2025.pdf', 'Insurance policy.pdf'];

/** Selection count
 * A count the user changes with each click. Only the digits animate; the word next to it follows the real value. */
export function SelectionCount() {
  const [picked, setPicked] = useState<string[]>(['Lease agreement.pdf']);
  const toggle = (f: string) => setPicked((all) => (all.includes(f) ? all.filter((x) => x !== f) : [...all, f]));
  return (
    <div className="w-72 rounded-lg border border-border">
      <div className="flex h-8 items-center border-b border-border px-2.5 text-[12px] text-muted-foreground">
        <AnimatedNumber value={picked.length} className="mr-1 font-medium text-foreground" />
        {picked.length === 1 ? 'file' : 'files'} selected
      </div>
      {FILES.map((f) => (
        <label key={f} className="flex h-8 items-center gap-2 px-2.5 text-[13px] hover:bg-hover">
          <Checkbox checked={picked.includes(f)} onCheckedChange={() => toggle(f)} aria-label={f} />
          <span className="truncate">{f}</span>
        </label>
      ))}
    </div>
  );
}

/** Count up once
 * from={0} counts up on first render. Only for the few summary tiles at the top of an overview. */
export function CountUpOnce() {
  return (
    <div className="grid max-w-xl grid-cols-3 gap-2">
      <Stat icon={CircleCheck} label="Automations running" value={<AnimatedNumber value={12} from={0} />} tone="text-green" />
      <Stat icon={Clock} label="Runs this week" value={<AnimatedNumber value={84} from={0} />} />
      <Stat icon={CircleDot} label="Deliveries" value={<AnimatedNumber value={1204} from={0} />} />
    </div>
  );
}

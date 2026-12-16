import { CalendarDays, CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DateField, DatePicker } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { cn, day } from '@/lib/utils';

/** Date field
 * Looks like an input, opens a calendar with Today, Tomorrow and Clear. Shows "14 Mar 2031". */
export function Basic() {
  const [due, setDue] = useState<string | null>('2027-01-20');
  return <DateField value={due} onChange={setDue} className="w-44" label="Due date" />;
}

/** In a form
 * Under a Field label, with a hint that says what the date does. */
export function InForm() {
  const [renew, setRenew] = useState<string | null>(null);
  return (
    <div className="w-64">
      <Field label="Renewal date" hint="We remind you 30 days before.">
        <DateField value={renew} onChange={setRenew} className="w-full" placeholder="No renewal date" />
      </Field>
    </div>
  );
}

/** Start and end
 * Two fields for a period. Say so when the end comes before the start, rather than refusing the pick. */
export function StartEnd() {
  const [start, setStart] = useState<string | null>('2027-03-08');
  const [end, setEnd] = useState<string | null>('2027-03-14');
  const backwards = !!start && !!end && end < start;
  return (
    <div className="space-y-1">
      <div className="flex items-end gap-2">
        <Field label="Starts">
          <DateField value={start} onChange={setStart} className="w-40" />
        </Field>
        <Field label="Ends">
          <DateField value={end} onChange={setEnd} className={cn('w-40', backwards && 'border-red')} />
        </Field>
      </div>
      {backwards && <div className="text-[11.5px] text-red">The end is before the start.</div>}
    </div>
  );
}

/** Inline in a row
 * Any element can be the trigger. In a property row or table cell, a quiet text button fits better. */
export function InlineTrigger() {
  const [due, setDue] = useState<string | null>(null);
  return (
    <div className="flex h-8 w-72 items-center gap-2 text-[13px]">
      <span className="w-20 shrink-0 text-[12px] text-faint">Due</span>
      <DatePicker value={due} onChange={setDue}>
        <button type="button" className={cn('h-7 rounded-md px-1.5 tabular-nums hover:bg-hover', !due && 'text-faint')}>
          {due ? day(due) : 'Empty'}
        </button>
      </DatePicker>
    </div>
  );
}

/** Button trigger
 * A toolbar button that sets a date. align="end" when the button sits at the right edge. */
export function ButtonTrigger() {
  const [remind, setRemind] = useState<string | null>(null);
  return (
    <div className="flex h-9 w-full items-center gap-2 border-b border-border">
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">Renew car insurance</span>
      {remind && (
        <span className="flex items-center gap-1 text-[12px] tabular-nums text-muted-foreground">
          <CalendarDays className="size-3.5" /> {day(remind)}
        </span>
      )}
      <DatePicker value={remind} onChange={setRemind} align="end">
        <Button>
          <CalendarPlus /> {remind ? 'Change reminder' : 'Remind me'}
        </Button>
      </DatePicker>
    </div>
  );
}

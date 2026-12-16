import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';
import { toIso } from '@/components/ui/date-picker';
import { day, plural } from '@/lib/utils';

/** Calendar
 * One day. Inline in a panel; for a form field use DateField from date-picker instead. */
export function Basic() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="single" selected={date} onSelect={setDate} />
    </div>
  );
}

/** Range
 * A start and an end, for a trip or a report period. Say the result in words below. */
export function Range() {
  const [range, setRange] = useState<DateRange | undefined>(() => {
    const from = new Date();
    const to = new Date();
    to.setDate(to.getDate() + 4);
    return { from, to };
  });
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="range" selected={range} onSelect={setRange} />
      <div className="border-t border-border px-3 py-2 text-[12px] tabular-nums text-muted-foreground">
        {range?.from ? `${day(toIso(range.from))} – ${range.to ? day(toIso(range.to)) : 'pick an end'}` : 'Pick a start'}
      </div>
    </div>
  );
}

/** Several days
 * Any set of days, such as office days. Click a day again to remove it. */
export function Multiple() {
  const [days, setDays] = useState<Date[] | undefined>([]);
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="multiple" selected={days} onSelect={setDays} />
      <div className="border-t border-border px-3 py-2 text-[12px] tabular-nums text-muted-foreground">{days?.length ? plural(days.length, 'day') + ' picked' : 'No days picked'}</div>
    </div>
  );
}

/** Disabled days
 * Days that cannot be picked stay visible and dimmed: here the past and weekends. */
export function DisabledDays() {
  const [date, setDate] = useState<Date | undefined>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="single" selected={date} onSelect={setDate} disabled={[{ before: today }, { dayOfWeek: [0, 6] }]} />
    </div>
  );
}

/** Two months
 * For ranges that cross a month end. Lay the months side by side through classNames. */
export function TwoMonths() {
  const [range, setRange] = useState<DateRange | undefined>();
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="range" numberOfMonths={2} selected={range} onSelect={setRange} classNames={{ months: 'relative flex gap-4' }} />
    </div>
  );
}

/** Without outside days
 * Only this month's days, for a compact month view. */
export function NoOutsideDays() {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="single" selected={date} onSelect={setDate} showOutsideDays={false} />
    </div>
  );
}

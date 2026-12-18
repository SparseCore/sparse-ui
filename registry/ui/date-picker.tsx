'use client';
import { CalendarDays, X } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { cn, day } from '@/lib/utils';

/** A local date → `YYYY-MM-DD`. */
export const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** `YYYY-MM-DD` → a local date (no time-zone shift). */
export function fromIso(iso: string | null | undefined): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

/** Pick one day. `value`/`onChange` are `YYYY-MM-DD` or null. `children` is the trigger. Never <input type="date">. */
export function DatePicker({ value, onChange, children, align = 'start' }: { value: string | null; onChange(v: string | null): void; children: ReactNode; align?: 'start' | 'center' | 'end' }) {
  const [open, setOpen] = useState(false);
  const selected = fromIso(value);
  const [month, setMonth] = useState<Date>(selected ?? new Date());
  const pick = (v: string | null) => {
    onChange(v);
    setOpen(false);
  };
  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setMonth(fromIso(value) ?? new Date());
      }}
    >
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align={align} sideOffset={4} collisionPadding={8} className="z-50 rounded-xl border border-border bg-popover shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100" aria-label="Choose a date">
          <Calendar mode="single" selected={selected} month={month} onMonthChange={setMonth} onSelect={(d) => d && pick(toIso(d))} autoFocus />
          <div className="flex items-center gap-1 border-t border-border p-1.5">
            <Button variant="ghost" size="sm" onClick={() => pick(toIso(new Date()))}>
              <CalendarDays /> Today
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const d = new Date();
                d.setDate(d.getDate() + 1);
                pick(toIso(d));
              }}
            >
              Tomorrow
            </Button>
            {value && (
              <Button variant="ghost" size="sm" className="ml-auto" onClick={() => pick(null)}>
                <X /> Clear
              </Button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** A field-looking button that opens the DatePicker, for forms and filters. Shows "14 Mar 2031". */
export function DateField({ value, onChange, className, placeholder = 'Pick a date', label }: { value: string | null; onChange(v: string | null): void; className?: string; placeholder?: string; label?: string }) {
  return (
    <DatePicker value={value} onChange={onChange}>
      <button
        type="button"
        aria-label={label ?? placeholder}
        className={cn('flex h-8 items-center gap-1.5 rounded-lg border border-input bg-card px-2 text-left text-[13px] shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25', className)}
      >
        <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
        <span className={cn('truncate tabular-nums', !value && 'text-faint')}>{value ? day(value) : placeholder}</span>
      </button>
    </DatePicker>
  );
}

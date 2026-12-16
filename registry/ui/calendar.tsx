'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils';

/** react-day-picker v9 in our tokens: 32px days, Space Mono month title, today ringed, Monday first. */
export function Calendar({ className, classNames, showOutsideDays = true, ...props }: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      weekStartsOn={1}
      className={cn('p-2 text-[13px]', className)}
      classNames={{
        months: 'relative flex flex-col gap-3',
        month: 'flex w-full flex-col gap-2',
        nav: 'absolute inset-x-0 top-0 flex h-8 items-center justify-between',
        button_previous: 'flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-hover hover:text-foreground disabled:opacity-40',
        button_next: 'flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-hover hover:text-foreground disabled:opacity-40',
        month_caption: 'flex h-8 items-center justify-center',
        caption_label: 'font-heading text-[13px] font-bold tabular-nums',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'flex h-7 w-8 items-center justify-center text-[11px] font-medium text-faint',
        week: 'mt-0.5 flex w-full',
        day: 'relative size-8 p-0 text-center',
        day_button:
          'flex size-8 items-center justify-center rounded-md tabular-nums outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/40 aria-selected:hover:bg-signal',
        selected: '[&>button]:bg-signal [&>button]:font-semibold [&>button]:text-white dark:[&>button]:text-[oklch(0.18_0.01_60)]',
        // Ranges: solid ends, a soft band through the days between (the cells join, the buttons go clear).
        range_start: 'rounded-l-md bg-signal-soft',
        range_end: 'rounded-r-md bg-signal-soft',
        range_middle:
          'bg-signal-soft [&>button]:rounded-none [&>button]:bg-transparent! [&>button]:font-normal! [&>button]:text-foreground! dark:[&>button]:text-foreground! [&>button]:hover:bg-signal/15!',
        today: '[&>button]:font-semibold [&>button]:text-signal [&>button]:ring-1 [&>button]:ring-signal/40 aria-selected:[&>button]:text-white',
        outside: 'text-faint',
        disabled: 'text-faint opacity-50',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (orientation === 'left' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />),
      }}
      {...props}
    />
  );
}

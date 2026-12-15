'use client';
import { RadioGroup as R } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* One choice from 2–5 visible options, each with an optional hint. More options: Select or Combobox.
   <RadioGroup value={plan} onValueChange={setPlan} options={[{ value: 'free', label: 'Free', hint: 'Up to 3 projects' }, …]} /> */

export interface RadioOption {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export function RadioGroup({ value, onValueChange, options, orientation = 'vertical', className, 'aria-label': ariaLabel }: { value: string; onValueChange(v: string): void; options: RadioOption[]; orientation?: 'vertical' | 'horizontal'; className?: string; 'aria-label'?: string }) {
  return (
    <R.Root value={value} onValueChange={onValueChange} orientation={orientation} aria-label={ariaLabel} className={cn('flex gap-2', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-4', className)}>
      {options.map((o) => (
        <label key={o.value} className={cn('flex cursor-pointer items-start gap-2 text-[13px]', o.disabled && 'cursor-not-allowed opacity-50')}>
          <R.Item
            value={o.value}
            disabled={o.disabled}
            className="mt-px flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-card shadow-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=checked]:border-signal"
          >
            <R.Indicator className="size-2 rounded-full bg-signal" />
          </R.Item>
          <span className="min-w-0 leading-[18px]">
            {o.label}
            {o.hint && <span className="block text-[12px] text-muted-foreground">{o.hint}</span>}
          </span>
        </label>
      ))}
    </R.Root>
  );
}

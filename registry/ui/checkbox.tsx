'use client';
import { Check, Minus } from 'lucide-react';
import { Checkbox as CB } from 'radix-ui';
import { cn } from '@/lib/utils';

/** 16px box, signal when checked, a minus for "some selected". Never the native checkbox. */
export function Checkbox({
  checked,
  onCheckedChange,
  className,
  disabled,
  id,
  'aria-label': ariaLabel,
}: {
  checked: boolean | 'indeterminate';
  /** Omit for a display-only box (with `disabled`). */
  onCheckedChange?(v: boolean): void;
  className?: string;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
}) {
  return (
    <CB.Root
      id={id}
      aria-label={ariaLabel}
      checked={checked}
      disabled={disabled}
      onCheckedChange={(v) => onCheckedChange?.(v === true)}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'peer flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input bg-card shadow-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50',
        'data-[state=checked]:border-signal data-[state=checked]:bg-signal data-[state=checked]:text-white data-[state=indeterminate]:border-signal data-[state=indeterminate]:bg-signal data-[state=indeterminate]:text-white dark:data-[state=checked]:text-[oklch(0.18_0.01_60)] dark:data-[state=indeterminate]:text-[oklch(0.18_0.01_60)]',
        className,
      )}
    >
      <CB.Indicator className="flex items-center justify-center">{checked === 'indeterminate' ? <Minus className="size-3" strokeWidth={3} /> : <Check className="size-3" strokeWidth={3} />}</CB.Indicator>
    </CB.Root>
  );
}

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* PATTERN. Use when the user's first question is "how much / how many". */

/** Bordered tile: 12px label with a 14px icon (tone = a text-* class), then a 20px Space Mono tabular value. */
export function Stat({ icon: Icon, label, value, tone = 'text-muted-foreground', onClick }: { icon: LucideIcon; label: string; value: ReactNode; tone?: string; onClick?(): void }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left hover:bg-hover">
      <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <Icon className={cn('size-3.5', tone)} /> {label}
      </span>
      <span className="font-heading text-[20px] font-bold tabular-nums leading-none">{value}</span>
    </button>
  );
}

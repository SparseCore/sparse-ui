import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* PATTERN. Use when the user's first question is "how much / how many". */

/** Bordered tile: 12px label with a 14px icon (tone = a text-* class), then a 20px Space Mono tabular value.
   With `onClick` it is a button (a filter); `active` marks the chosen one. Without, a plain tile. */
export function Stat({ icon: Icon, label, value, tone = 'text-muted-foreground', onClick, active, className }: { icon: LucideIcon; label: string; value: ReactNode; tone?: string; onClick?: () => void; active?: boolean; className?: string }) {
  const body = (
    <>
      <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <Icon className={cn('size-3.5', tone)} /> {label}
      </span>
      <span className="font-heading text-[20px] font-bold tabular-nums leading-none">{value}</span>
    </>
  );
  const box = cn('flex flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left shadow-xs', className);
  if (!onClick) return <div className={box}>{body}</div>;
  return (
    <button type="button" onClick={onClick} aria-pressed={active ?? undefined} className={cn(box, 'transition-colors hover:bg-hover', active && 'border-signal bg-signal-soft hover:bg-signal-soft')}>
      {body}
    </button>
  );
}

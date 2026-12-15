'use client';
import { cn } from '@/lib/utils';

/* A 4px bar for known progress (an upload, a quota). value null = unknown: a moving stripe.
   Say what it measures and the number next to it, e.g. "Storage · 3.2 of 5 GB".
   <Progress value={sent / total} tone={full ? 'red' : 'signal'} aria-label="Upload" /> */

const TONE = { signal: 'bg-signal', green: 'bg-green', amber: 'bg-amber', red: 'bg-red' };

export function Progress({ value, tone = 'signal', className, 'aria-label': ariaLabel }: { /** 0..1, or null when unknown. */ value: number | null; tone?: keyof typeof TONE; className?: string; 'aria-label'?: string }) {
  const pct = value === null ? null : Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div role="progressbar" aria-label={ariaLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct ?? undefined} className={cn('relative h-1 w-full overflow-hidden rounded-full bg-muted', className)}>
      {pct === null ? (
        <div className={cn('absolute inset-y-0 w-1/3 animate-[sparse-progress_1.2s_ease-in-out_infinite] rounded-full', TONE[tone])} />
      ) : (
        <div className={cn('h-full rounded-full transition-[width] duration-300', TONE[tone])} style={{ width: `${pct}%` }} />
      )}
      <style>{'@keyframes sparse-progress{0%{left:-33%}100%{left:100%}}'}</style>
    </div>
  );
}

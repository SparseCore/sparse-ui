import { CircleAlert, Info, Lightbulb, OctagonX, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* An inline message in the page: a tip, a warning about what an action does, an error that stays.
   For a passing result use a toast; for a question that blocks, a Dialog.
   <Callout tone="warning" title="This deletes 12 rows">They go to the trash for 30 days.</Callout> */

const TONE: Record<'note' | 'tip' | 'warning' | 'danger', { box: string; icon: LucideIcon; text: string }> = {
  note: { box: 'bg-blue-soft', icon: Info, text: 'text-blue' },
  tip: { box: 'bg-green-soft', icon: Lightbulb, text: 'text-green' },
  warning: { box: 'bg-amber-soft', icon: CircleAlert, text: 'text-amber' },
  danger: { box: 'bg-red-soft', icon: OctagonX, text: 'text-red' },
};

export function Callout({ tone = 'note', title, children, action, className }: { tone?: keyof typeof TONE; title?: ReactNode; children?: ReactNode; /** A small button on the right. */ action?: ReactNode; className?: string }) {
  const t = TONE[tone];
  const Icon = t.icon;
  return (
    <div role={tone === 'danger' ? 'alert' : 'note'} className={cn('flex gap-2.5 rounded-md px-3 py-2.5 text-[13px] leading-[1.55]', t.box, className)}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', t.text)} />
      <div className="min-w-0 flex-1">
        {title && <div className="font-medium">{title}</div>}
        {children && <div className={cn(title && 'text-muted-foreground')}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

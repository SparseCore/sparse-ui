import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Notion-style property row: 14px icon + 128px muted label, then the value. */
export function Prop({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-8 items-start gap-2 text-[13px]">
      <div className="flex h-8 w-32 shrink-0 items-center gap-1.5 text-muted-foreground" title={label}>
        <Icon className="size-3.5 shrink-0" />
        <span className="truncate">{label.replace(/_/g, ' ')}</span>
      </div>
      <div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}

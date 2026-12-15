import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Every list or panel that can be empty shows this: icon, title, and what to do next. */
export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Icon className="size-8 text-faint" strokeWidth={1.5} />
      <div className="text-[14px] font-medium">{title}</div>
      {children && <div className="max-w-sm text-[13px] text-muted-foreground">{children}</div>}
    </div>
  );
}

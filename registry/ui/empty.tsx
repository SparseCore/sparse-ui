import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Every list or panel that can be empty shows this: icon, title, and what to do next.
    `size="sm"` for small panels, popovers and table bodies. */
export function Empty({ icon: Icon, title, children, size = 'md', className }: { icon: LucideIcon; title: string; children?: ReactNode; size?: 'sm' | 'md'; className?: string }) {
  const sm = size === 'sm';
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', sm ? 'gap-1.5 py-6' : 'gap-2 py-16', className)}>
      <Icon className={cn('text-faint', sm ? 'size-5' : 'size-8')} strokeWidth={1.5} />
      <div className={cn('font-medium', sm ? 'text-[13px]' : 'text-[14px]')}>{title}</div>
      {children && <div className={cn('max-w-sm text-muted-foreground', sm ? 'text-[12px]' : 'text-[13px]')}>{children}</div>}
    </div>
  );
}

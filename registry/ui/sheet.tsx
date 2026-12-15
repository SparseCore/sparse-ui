'use client';
import { X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/* A panel that slides in from an edge and blocks the page: settings, a filter set on a phone, a
   form too long for a Dialog. To show a record next to a list without blocking it, use PeekPanel.
   <Sheet open={open} onOpenChange={setOpen} title="Settings" side="right" footer={<Button variant="primary">Save</Button>}>…</Sheet> */

const SIDE = {
  right: 'inset-y-0 right-0 h-full border-l data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right',
  left: 'inset-y-0 left-0 h-full border-r data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left',
  bottom: 'inset-x-0 bottom-0 max-h-[85vh] w-full rounded-t-xl border-t data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom',
};

export function Sheet({ open, onOpenChange, title, description, children, footer, side = 'right', width = 400 }: { open: boolean; onOpenChange(v: boolean): void; title: string; description?: ReactNode; children: ReactNode; /** Right-aligned actions pinned to the bottom. */ footer?: ReactNode; side?: keyof typeof SIDE; /** px, for left/right. */ width?: number }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-black/35 animate-in fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:duration-100" />
        <D.Content
          aria-describedby={undefined}
          style={side === 'bottom' ? undefined : { width, maxWidth: 'calc(100vw - 32px)' }}
          className={cn('fixed z-50 flex flex-col border-border bg-popover shadow-xl animate-in duration-200 data-[state=closed]:animate-out data-[state=closed]:duration-150', SIDE[side])}
        >
          <div className="flex items-start gap-2 border-b border-border px-4 py-3">
            <div className="min-w-0 flex-1">
              <D.Title className="font-heading text-[14px] font-bold">{title}</D.Title>
              {description && <div className="mt-1 text-[12.5px] text-muted-foreground">{description}</div>}
            </div>
            <D.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close">
                <X />
              </Button>
            </D.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-4 py-3">{children}</div>
          {footer && <div className="flex items-center justify-end gap-1.5 border-t border-border px-4 py-3">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

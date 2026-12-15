'use client';
import { Check, ChevronRight } from 'lucide-react';
import { ContextMenu as C } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { menuContentClass, menuItemClass } from '@/components/ui/menu';
import { cn } from '@/lib/utils';

/* Right-click menu with the same look and parts as Menu. Wrap the thing it belongs to:
   <ContextMenu content={<>
     <ContextMenuItem icon={<Pencil />} shortcut="F2" onSelect={rename}>Rename…</ContextMenuItem>
     <ContextMenuSeparator />
     <ContextMenuItem icon={<Trash2 />} danger onSelect={remove}>Delete</ContextMenuItem>
   </>}>
     <div className="h-8 …">{file.name}</div>
   </ContextMenu>
   Offer the same actions in a visible "⋯" Menu too: right-click is invisible (action-menu does both). */

export function ContextMenu({ content, children, disabled, className }: { content: ReactNode; children: ReactNode; disabled?: boolean; className?: string }) {
  return (
    <C.Root>
      <C.Trigger asChild disabled={disabled}>
        {children}
      </C.Trigger>
      <C.Portal>
        <C.Content collisionPadding={8} className={cn(menuContentClass, className)}>
          {content}
        </C.Content>
      </C.Portal>
    </C.Root>
  );
}

export function ContextMenuItem({ icon, shortcut, danger, className, children, ...props }: ComponentProps<typeof C.Item> & { icon?: ReactNode; shortcut?: ReactNode; danger?: boolean }) {
  return (
    <C.Item className={cn(menuItemClass, danger && 'text-red data-[highlighted]:bg-red-soft [&_svg]:text-red', className)} {...props}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut && <span className="text-[11.5px] text-faint">{shortcut}</span>}
    </C.Item>
  );
}

export function ContextMenuCheckItem({ icon, checked, onCheckedChange, children }: { icon?: ReactNode; checked: boolean; onCheckedChange(v: boolean): void; children: ReactNode }) {
  return (
    <C.CheckboxItem checked={checked} onCheckedChange={onCheckedChange} onSelect={(e) => e.preventDefault()} className={cn(menuItemClass, 'relative pr-7')}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <C.ItemIndicator className="absolute right-2 flex items-center">
        <Check className="size-3.5 !text-signal" />
      </C.ItemIndicator>
    </C.CheckboxItem>
  );
}

export function ContextMenuLabel({ children }: { children: ReactNode }) {
  return <C.Label className="flex h-6 items-center px-2 text-[11.5px] font-medium text-faint">{children}</C.Label>;
}

export function ContextMenuSeparator() {
  return <C.Separator className="-mx-1 my-1 h-px bg-border" />;
}

export function ContextMenuSub({ icon, label, children }: { icon?: ReactNode; label: ReactNode; children: ReactNode }) {
  return (
    <C.Sub>
      <C.SubTrigger className={cn(menuItemClass, 'data-[state=open]:bg-hover')}>
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronRight className="!size-3.5" />
      </C.SubTrigger>
      <C.Portal>
        <C.SubContent sideOffset={4} collisionPadding={8} className={menuContentClass}>
          {children}
        </C.SubContent>
      </C.Portal>
    </C.Sub>
  );
}

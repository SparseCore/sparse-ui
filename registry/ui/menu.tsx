'use client';
import { Check, ChevronRight } from 'lucide-react';
import { DropdownMenu as M } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* Dropdown menu: rounded-lg popover, h-8 items, 16px muted icons, Kbd/shortcut on the right.
   <Menu trigger={<Button variant="ghost" size="icon" aria-label="More"><MoreHorizontal /></Button>}>
     <MenuItem icon={<Pencil />} onSelect={rename}>Rename</MenuItem>
     <MenuSeparator />
     <MenuItem icon={<Trash2 />} danger onSelect={remove}>Delete</MenuItem>
   </Menu> */

/** Shared with context-menu.tsx, so both menus look the same. */
export const menuContentClass = 'z-50 min-w-48 rounded-xl border border-border bg-popover p-1 text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100';
export const menuItemClass =
  'flex h-8 cursor-default select-none items-center gap-2 rounded-lg px-2 outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground';

export function Menu({ trigger, children, align = 'start', side = 'bottom', className }: { trigger: ReactNode; children: ReactNode; align?: 'start' | 'center' | 'end'; side?: 'top' | 'bottom' | 'left' | 'right'; className?: string }) {
  return (
    <M.Root>
      <M.Trigger asChild>{trigger}</M.Trigger>
      <M.Portal>
        <M.Content align={align} side={side} sideOffset={4} collisionPadding={8} className={cn(menuContentClass, className)}>
          {children}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}

export function MenuItem({ icon, shortcut, danger, className, children, ...props }: ComponentProps<typeof M.Item> & { icon?: ReactNode; shortcut?: ReactNode; danger?: boolean }) {
  return (
    <M.Item className={cn(menuItemClass, danger && 'text-red data-[highlighted]:bg-red-soft [&_svg]:text-red', className)} {...props}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut && <span className="text-[12px] text-faint">{shortcut}</span>}
    </M.Item>
  );
}

export function MenuCheckItem({ icon, checked, onCheckedChange, children }: { icon?: ReactNode; checked: boolean; onCheckedChange(v: boolean): void; children: ReactNode }) {
  return (
    <M.CheckboxItem checked={checked} onCheckedChange={onCheckedChange} onSelect={(e) => e.preventDefault()} className={cn(menuItemClass, 'pr-7 relative')}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <M.ItemIndicator className="absolute right-2 flex items-center">
        <Check className="size-3.5 !text-signal" />
      </M.ItemIndicator>
    </M.CheckboxItem>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <M.Label className="flex h-6 items-center px-2 text-[12px] font-medium text-faint">{children}</M.Label>;
}

export function MenuSeparator() {
  return <M.Separator className="-mx-1 my-1 h-px bg-border" />;
}

export function MenuSub({ icon, label, children }: { icon?: ReactNode; label: ReactNode; children: ReactNode }) {
  return (
    <M.Sub>
      <M.SubTrigger className={cn(menuItemClass, 'data-[state=open]:bg-hover')}>
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronRight className="!size-3.5" />
      </M.SubTrigger>
      <M.Portal>
        <M.SubContent sideOffset={4} collisionPadding={8} className={menuContentClass}>
          {children}
        </M.SubContent>
      </M.Portal>
    </M.Sub>
  );
}

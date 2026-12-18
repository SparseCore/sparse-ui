'use client';
import { ChevronRight, ChevronsUpDown, Plus, Search, type LucideIcon } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { Kbd } from '@/components/ui/kbd';
import { ThemeToggle } from '@/components/ui/theme-switch';
import { cn, modKey } from '@/lib/utils';

/* PATTERN. Use only when the app has several top-level views or collections to switch between.
   Not for single-surface apps (canvas, editor, tool window). */

export function NavItem({ icon, label, count, active, onClick, trailing, depth = 0 }: { icon: ReactNode; label: ReactNode; count?: number; active?: boolean; onClick(): void; trailing?: ReactNode; depth?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('group flex h-7 w-full items-center gap-2 rounded-md pr-1.5 text-left text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground', active && 'bg-hover font-medium text-foreground')}
      style={{ paddingLeft: 8 + depth * 14 }}
      aria-current={active ? 'page' : undefined}
    >
      <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
      {count !== undefined && count > 0 && <span className="text-[12px] tabular-nums text-faint">{count}</span>}
    </button>
  );
}

/** Collapsible sidebar group. The chevron only shows on hover. */
export function NavSection({ title, children, initiallyOpen = true }: { title: string; children: ReactNode; initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <div className="mt-4">
      <button type="button" onClick={() => setOpen(!open)} className="group flex h-6 w-full items-center gap-1 px-2 text-[12px] font-medium text-faint hover:text-muted-foreground">
        {title}
        <ChevronRight className={cn('size-3 opacity-0 transition group-hover:opacity-100', open && 'rotate-90')} />
      </button>
      {open && <div className="mt-0.5 space-y-px">{children}</div>}
    </div>
  );
}

/** h-12 workspace header: a signal-coloured logo tile, the name in Inter 14 medium (a wordmark, not a title) and a menu. */
export function WorkspaceHeader({ name, detail, icon: Icon, menu }: { name: string; detail: string; icon: LucideIcon; menu: { label: string; icon: LucideIcon; onSelect(): void }[] }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex h-12 w-full items-center gap-2.5 px-3 text-left outline-none hover:bg-hover">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-signal text-white dark:text-black">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium leading-5">{name}</div>
          <div className="truncate text-[12px] leading-4 text-muted-foreground">{detail}</div>
        </div>
        <ChevronsUpDown className="size-3.5 shrink-0 text-faint" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={4} className="z-50 w-64 rounded-xl border border-border bg-card p-1 text-[13px] shadow-lg animate-in fade-in">
          {menu.map((m) => (
            <DropdownMenu.Item key={m.label} onSelect={m.onSelect} className="flex h-8 cursor-default items-center gap-2 rounded-lg px-2 outline-none data-[highlighted]:bg-hover">
              <m.icon className="size-4 text-muted-foreground" /> {m.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** 248px sidebar: header, search (opens the palette), primary nav, scrolling sections, footer with the theme toggle. */
export function Sidebar({ header, onSearch, nav, sections, footer }: { header: ReactNode; onSearch(): void; nav: ReactNode; sections?: ReactNode; footer?: ReactNode }) {
  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-border bg-sidebar" aria-label="Sidebar">
      {header}
      <div className="px-2">
        <button type="button" onClick={onSearch} className="flex h-7 w-full items-center gap-2 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground">
          <Search className="size-4" />
          <span className="flex-1 text-left">Search</span>
          <Kbd>{modKey}</Kbd>
          <Kbd>K</Kbd>
        </button>
        {nav}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">{sections}</div>
      <div className="flex items-center gap-px border-t border-border p-2">
        {footer ?? (
          <button type="button" className="flex h-7 flex-1 items-center gap-2 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground">
            <Plus className="size-4" /> New
          </button>
        )}
        <ThemeToggle />
      </div>
    </aside>
  );
}

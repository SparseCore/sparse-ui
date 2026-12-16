'use client';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { Menu, MenuItem } from '@/components/ui/menu';
import { cn } from '@/lib/utils';

/* Where a page sits: Workspace › Projects › Launch plan. The last crumb is the current page (not a
   link). Long paths fold the middle into a "…" menu.
   <Breadcrumb items={[{ label: 'Projects', onClick: () => go('p1') }, { label: 'Launch plan' }]} /> */

export interface Crumb {
  label: string;
  icon?: ReactNode;
  onClick?(): void;
  href?: string;
}

export function Breadcrumb({ items, max = 4, className }: { items: Crumb[]; /** Crumbs shown before the middle folds. */ max?: number; className?: string }) {
  const fold = items.length > max;
  const head = fold ? items.slice(0, 1) : items;
  const hidden = fold ? items.slice(1, items.length - (max - 2)) : [];
  const tail = fold ? items.slice(items.length - (max - 2)) : [];
  const sep = <ChevronRight className="size-3 shrink-0 text-faint" />;
  const crumb = (c: Crumb, last: boolean) => {
    const body = (
      <>
        {c.icon}
        <span className="truncate">{c.label}</span>
      </>
    );
    const cls = 'flex h-6 min-w-0 max-w-48 items-center gap-1 rounded px-1 [&_svg]:size-3.5 [&_svg]:shrink-0';
    if (last) return <span aria-current="page" className={cn(cls, 'shrink-0 font-medium text-foreground')}>{body}</span>;
    if (c.href) return <a href={c.href} onClick={c.onClick && ((e) => (e.preventDefault(), c.onClick!()))} className={cn(cls, 'text-muted-foreground hover:bg-hover hover:text-foreground')}>{body}</a>;
    return <button type="button" onClick={c.onClick} className={cn(cls, 'text-muted-foreground hover:bg-hover hover:text-foreground')}>{body}</button>;
  };
  const list = [...head.map((c) => ({ c })), ...(hidden.length ? [{ c: null }] : []), ...tail.map((c) => ({ c }))];
  return (
    <nav aria-label="Breadcrumb" className={cn('flex min-w-0 items-center gap-0.5 text-[13px]', className)}>
      {list.map(({ c }, i) => (
        <Fragment key={i}>
          {i > 0 && sep}
          {c ? (
            crumb(c, i === list.length - 1)
          ) : (
            <Menu trigger={<button type="button" aria-label={`${hidden.length} more`} className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground"><MoreHorizontal className="size-3.5" /></button>}>
              {hidden.map((h, j) => (
                <MenuItem key={j} icon={h.icon} onSelect={() => (h.onClick ? h.onClick() : h.href && (window.location.href = h.href))}>
                  {h.label}
                </MenuItem>
              ))}
            </Menu>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

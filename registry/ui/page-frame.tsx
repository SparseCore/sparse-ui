import type { ReactNode } from 'react';

/* PATTERN. Use when a screen needs a title and page actions. Not for full-bleed
   surfaces such as a canvas: use a floating toolbar there. */

/** h-12, 14px font-heading title, actions on the right. `leading` sits before the title: a menu button that
    opens the sidebar on narrow screens, or a back button. */
export function PageHeader({ title, leading, children }: { title: ReactNode; leading?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 overflow-hidden border-b border-border px-4 md:px-6">
      {leading}
      <h1 className="min-w-0 truncate font-heading text-[14px]">{title}</h1>
      <div className="ml-auto flex min-w-0 items-center gap-1.5">{children}</div>
    </header>
  );
}

/** Header, then a scrolling body; an optional side preview sits to the right of the body. */
export function PageFrame({ title, leading, actions, children, side }: { title: ReactNode; leading?: ReactNode; actions?: ReactNode; children: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex h-full min-w-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader title={title} leading={leading}>
          {actions}
        </PageHeader>
        {children}
      </div>
      {side}
    </div>
  );
}

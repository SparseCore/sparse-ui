import type { ReactNode } from 'react';

/* PATTERN. Use when a screen needs a title and page actions. Not for full-bleed
   surfaces such as a canvas: use a floating toolbar there. */

/** h-12, Space Mono 14px title, actions on the right. */
export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 overflow-hidden border-b border-border px-6">
      <h1 className="shrink-0 truncate font-heading text-[14px] font-bold">{title}</h1>
      <div className="ml-auto flex min-w-0 items-center gap-1.5">{children}</div>
    </header>
  );
}

/** Header, then a scrolling body; an optional side preview sits to the right of the body. */
export function PageFrame({ title, actions, children, side }: { title: ReactNode; actions?: ReactNode; children: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex h-full min-w-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader title={title}>{actions}</PageHeader>
        {children}
      </div>
      {side}
    </div>
  );
}

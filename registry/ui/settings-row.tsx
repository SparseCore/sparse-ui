'use client';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* PATTERN. A settings page: sections of rows, each with a label and hint on the left and its control on the
   right (stacked on narrow screens). One setting per row; the control saves on change, no Save button.
   <SettingsSection title="Appearance"><SettingsRow label="Theme" hint="Follows the system by default."><ThemeSwitch /></SettingsRow></SettingsSection> */

export function SettingsSection({ title, description, children, className }: { title?: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('space-y-2', className)}>
      {(title || description) && (
        <header>
          {title && <h2 className="text-[13.5px] font-semibold">{title}</h2>}
          {description && <p className="mt-0.5 text-[12.5px] text-muted-foreground">{description}</p>}
        </header>
      )}
      <div className="rounded-xl border border-border bg-card px-4 shadow-xs">{children}</div>
    </section>
  );
}

/** One setting. The control is named by the label (role=group), so give it no label of its own. */
export function SettingsRow({ label, hint, children, danger, className }: { label: ReactNode; hint?: ReactNode; children: ReactNode; /** Red label, for "Delete workspace". */ danger?: boolean; className?: string }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-l`} aria-describedby={hint ? `${id}-h` : undefined} className={cn('flex flex-col gap-2 border-b border-border py-3.5 last:border-b-0 md:flex-row md:items-center md:gap-6', className)}>
      <div className="min-w-0 md:w-56 md:shrink-0">
        <div id={`${id}-l`} className={cn('text-[13px] font-medium', danger && 'text-red')}>
          {label}
        </div>
        {hint && (
          <div id={`${id}-h`} className="mt-0.5 text-[12px] text-muted-foreground">
            {hint}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 md:justify-end">{children}</div>
    </div>
  );
}

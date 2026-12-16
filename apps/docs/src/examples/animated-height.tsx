import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { AnimatedHeight } from '@/components/ui/animated-height';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

/** Disclosure
 * A section that opens under its header. Whatever is below slides down instead of jumping. */
export function Disclosure() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-96 rounded-lg border border-border bg-card">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-9 w-full items-center gap-1.5 px-3 text-left text-[13px] font-medium hover:bg-hover">
        <ChevronRight className={cn('size-3.5 text-faint transition-transform', open && 'rotate-90')} />
        Shipping details
      </button>
      <AnimatedHeight>
        {open && (
          <dl className="grid grid-cols-[100px_1fr] gap-y-1.5 border-t border-border px-3 py-2.5 text-[12.5px]">
            <dt className="text-muted-foreground">Carrier</dt>
            <dd>DHL Express</dd>
            <dt className="text-muted-foreground">Tracking</dt>
            <dd className="font-mono text-[11.5px]">JD014600006281</dd>
            <dt className="text-muted-foreground">Arrives</dt>
            <dd>18 Dec 2026</dd>
          </dl>
        )}
      </AnimatedHeight>
      <div className="border-t border-border px-3 py-2 text-[12px] text-faint">Order 4821 · 3 items</div>
    </div>
  );
}

/** Field error
 * An error that appears under a field pushes the next field down smoothly, so the user keeps their place. */
export function FieldError() {
  const [slug, setSlug] = useState('My Launch');
  const error = slug && !/^[a-z0-9-]+$/.test(slug) ? 'Use lower-case letters, digits and dashes only.' : '';
  return (
    <div className="w-80 space-y-3">
      <div>
        <Field label="URL slug">
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} aria-invalid={!!error} className={cn(error && 'border-red')} />
        </Field>
        <AnimatedHeight>{error && <p className="pt-1 text-[12px] text-red">{error}</p>}</AnimatedHeight>
      </div>
      <Field label="Title">
        <Input defaultValue="Launch plan" />
      </Field>
    </div>
  );
}

/** Advanced settings
 * Extra fields behind a switch. The form grows to fit them, and shrinks back when they go. */
export function Advanced() {
  const [advanced, setAdvanced] = useState(false);
  return (
    <div className="w-80 space-y-3">
      <Field label="Project name">
        <Input defaultValue="Launch plan" />
      </Field>
      <label className="flex h-7 items-center gap-2 text-[13px]">
        <Switch checked={advanced} onChange={setAdvanced} label="Advanced settings" />
        Advanced settings
      </label>
      <AnimatedHeight>
        {advanced && (
          <div className="space-y-3 pb-0.5">
            <Field label="Webhook URL" hint="We POST every change here.">
              <Input placeholder="https://" />
            </Field>
            <Field label="Retention, days">
              <Input defaultValue="30" className="w-24" />
            </Field>
          </div>
        )}
      </AnimatedHeight>
    </div>
  );
}

const PANELS: Record<string, string[]> = {
  summary: ['3 open tasks, 2 due this week.'],
  activity: ['Mara moved "Write the brief" to Doing', 'Ivo commented on "Sync engine spike"', 'Lena closed "Fix date filter"', 'Mara added 2 files'],
  files: ['brief.pdf', 'board-sketch.png'],
};

/** Tab panels of different heights
 * Wrap the panel, not the tabs: the box eases to each panel's height instead of snapping. */
export function TabPanels() {
  const [tab, setTab] = useState('summary');
  return (
    <div className="w-96 rounded-lg border border-border bg-card px-3">
      <Tabs
        value={tab}
        onValueChange={setTab}
        aria-label="Project"
        items={[
          { value: 'summary', label: 'Summary' },
          { value: 'activity', label: 'Activity', count: 4 },
          { value: 'files', label: 'Files', count: 2 },
        ]}
      />
      <AnimatedHeight>
        <ul className="space-y-1 py-2.5 text-[12.5px]">
          {PANELS[tab]!.map((line) => (
            <li key={line} className="truncate">
              {line}
            </li>
          ))}
        </ul>
      </AnimatedHeight>
    </div>
  );
}

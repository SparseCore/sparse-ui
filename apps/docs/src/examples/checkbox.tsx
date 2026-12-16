import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/toast';

/** Checkbox
 * Wrap it in a label so the text toggles it too. */
export function Default() {
  const [remind, setRemind] = useState(true);
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <Checkbox checked={remind} onCheckedChange={setRemind} /> Remind me before it expires
    </label>
  );
}

/** With description
 * A second, muted line explains what the option does. */
export function WithDescription() {
  const [share, setShare] = useState(false);
  return (
    <label className="flex w-96 items-start gap-2">
      <Checkbox checked={share} onCheckedChange={setShare} className="mt-0.5" />
      <span>
        <span className="block text-[13px]">Share with my team</span>
        <span className="block text-[12.5px] text-muted-foreground">Everyone in Acme can open and comment, not edit.</span>
      </span>
    </label>
  );
}

const files = ['Contract 2031.pdf', 'Invoice March.pdf', 'Passport scan.jpg', 'Lease.pdf'];

/** Select all
 * The header box is indeterminate while some, not all, are checked. */
export function SelectAll() {
  const [picked, setPicked] = useState<string[]>(['Invoice March.pdf']);
  const all = picked.length === files.length;
  const some = picked.length > 0 && !all;
  return (
    <div className="w-72 text-[13px]">
      <label className="flex h-8 items-center gap-2 border-b border-border px-2 text-[12px] text-muted-foreground">
        <Checkbox checked={some ? 'indeterminate' : all} onCheckedChange={() => setPicked(all ? [] : files)} aria-label="Select all" />
        {picked.length ? `${picked.length} selected` : 'Name'}
      </label>
      {files.map((f) => (
        <label key={f} className="flex h-8 items-center gap-2 rounded-md px-2 hover:bg-hover">
          <Checkbox checked={picked.includes(f)} onCheckedChange={(v) => setPicked((p) => (v ? [...p, f] : p.filter((x) => x !== f)))} />
          <span className="truncate">{f}</span>
        </label>
      ))}
    </div>
  );
}

/** Disabled
 * Dimmed and not clickable, checked or not. */
export function Disabled() {
  return (
    <div className="space-y-2 text-[13px]">
      <label className="flex items-center gap-2 text-muted-foreground">
        <Checkbox checked disabled onCheckedChange={() => {}} /> Keep a local copy (required offline)
      </label>
      <label className="flex items-center gap-2 text-muted-foreground">
        <Checkbox checked={false} disabled onCheckedChange={() => {}} /> Sync over mobile data
      </label>
    </div>
  );
}

/** Task list
 * A checkbox per row marks it done; the title fades and is struck through. */
export function TaskList() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Draft the launch post', done: true },
    { id: 2, title: 'Review pricing page', done: false },
    { id: 3, title: 'Send invoices', done: false },
  ]);
  return (
    <div className="w-72">
      {tasks.map((t) => (
        <label key={t.id} className="flex h-8 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
          <Checkbox checked={t.done} onCheckedChange={(v) => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: v } : x)))} />
          <span className={t.done ? 'truncate text-faint line-through' : 'truncate'}>{t.title}</span>
        </label>
      ))}
    </div>
  );
}

/** Required to continue
 * The action stays disabled until the box is checked. */
export function Required() {
  const [agreed, setAgreed] = useState(false);
  const toast = useToast();
  return (
    <div className="w-96 space-y-3">
      <label className="flex items-center gap-2 text-[13px]">
        <Checkbox checked={agreed} onCheckedChange={setAgreed} /> I have saved my recovery key somewhere safe
      </label>
      <Button variant="primary" disabled={!agreed} onClick={() => toast('Encryption turned on')}>
        Turn on encryption
      </Button>
    </div>
  );
}

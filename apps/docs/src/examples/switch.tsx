import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';

/** Switch
 * On or off, and it applies at once. label is the accessible name; show the same words next to it. */
export function Default() {
  const [sync, setSync] = useState(true);
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <Switch label="Sync on start" checked={sync} onChange={setSync} /> Sync on start
    </label>
  );
}

/** Disabled
 * Say why next to it when the reason is not obvious. */
export function Disabled() {
  return (
    <div className="space-y-2 text-[13px]">
      <label className="flex items-center gap-2 text-muted-foreground">
        <Switch label="End-to-end encryption" checked disabled onChange={() => {}} /> End-to-end encryption
        <span className="text-[11.5px] text-faint">Always on for this workspace</span>
      </label>
      <label className="flex items-center gap-2 text-muted-foreground">
        <Switch label="Public link" checked={false} disabled onChange={() => {}} /> Public link
      </label>
    </div>
  );
}

const settings = [
  { id: 'digest', label: 'Weekly summary', description: 'An email every Monday with what changed.' },
  { id: 'mentions', label: 'Mentions', description: 'When someone writes @you in a page or comment.' },
  { id: 'reminders', label: 'Due date reminders', description: 'A day before a task you own is due.' },
];

/** Settings list
 * Label and description on the left, the switch on the right, one setting per row. */
export function SettingsList() {
  const [on, setOn] = useState<Record<string, boolean>>({ digest: true, mentions: true, reminders: false });
  return (
    <div className="w-full max-w-md divide-y divide-border rounded-lg border border-border bg-card">
      {settings.map((s) => (
        <label key={s.id} className="flex items-center gap-3 px-3 py-2.5">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px]">{s.label}</span>
            <span className="block text-[12.5px] text-muted-foreground">{s.description}</span>
          </span>
          <Switch label={s.label} checked={on[s.id] ?? false} onChange={(v) => setOn({ ...on, [s.id]: v })} />
        </label>
      ))}
    </div>
  );
}

/** Saved on the server
 * Flip at once, then undo the flip and show an error toast if the save fails. */
export function Optimistic() {
  const [beta, setBeta] = useState(false);
  const toast = useToast();
  const change = (v: boolean) => {
    setBeta(v);
    setTimeout(() => {
      if (v) {
        setBeta(false);
        toast('Could not turn on beta features: you are offline. Connect and try again.', 'error');
      }
    }, 600);
  };
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <Switch label="Beta features" checked={beta} onChange={change} /> Beta features
      <span className="text-[11.5px] text-faint">Fails on purpose</span>
    </label>
  );
}

/** Reveals more options
 * A switch can show the settings that only make sense while it is on. */
export function Reveals() {
  const [backup, setBackup] = useState(true);
  const [keep, setKeep] = useState(false);
  return (
    <div className="w-80 space-y-2 text-[13px]">
      <label className="flex items-center gap-2">
        <Switch label="Daily backup" checked={backup} onChange={setBackup} /> Daily backup
      </label>
      {backup && (
        <label className="ml-10 flex items-center gap-2 text-muted-foreground">
          <Switch label="Keep backups for 90 days" checked={keep} onChange={setKeep} /> Keep backups for 90 days
        </label>
      )}
    </div>
  );
}

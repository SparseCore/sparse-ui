import { Download, LogOut, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { SettingsRow, SettingsSection } from '@/components/ui/settings-row';
import { Switch } from '@/components/ui/switch';
import { ThemeSwitch } from '@/components/ui/theme-switch';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { useToast } from '@/components/ui/toast';

/** Appearance
 * Label and hint on the left, the control on the right; each control applies at once, no Save button. */
export function Appearance() {
  const [size, setSize] = useState('default');
  const [compact, setCompact] = useState(false);
  return (
    <SettingsSection title="Appearance" description="How the app looks on this device." className="w-full max-w-2xl">
      <SettingsRow label="Theme" hint="Follows the system by default.">
        <ThemeSwitch />
      </SettingsRow>
      <SettingsRow label="Text size">
        <ToggleGroup
          aria-label="Text size"
          value={size}
          onValueChange={(v) => v && setSize(v)}
          items={[
            { value: 'small', label: 'Small' },
            { value: 'default', label: 'Default' },
            { value: 'large', label: 'Large' },
          ]}
        />
      </SettingsRow>
      <SettingsRow label="Compact rows" hint="Fits more rows on screen in lists and tables.">
        <Switch label="Compact rows" checked={compact} onChange={setCompact} />
      </SettingsRow>
    </SettingsSection>
  );
}

/** Notifications
 * Switches for on and off, a Select for one of a few choices. */
export function Notifications() {
  const [mentions, setMentions] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [digest, setDigest] = useState('weekly');
  return (
    <SettingsSection title="Notifications" className="w-full max-w-2xl">
      <SettingsRow label="Mentions" hint="When someone writes @you in a page or comment.">
        <Switch label="Mentions" checked={mentions} onChange={setMentions} />
      </SettingsRow>
      <SettingsRow label="Due date reminders" hint="A day before a task you own is due.">
        <Switch label="Due date reminders" checked={reminders} onChange={setReminders} />
      </SettingsRow>
      <SettingsRow label="Email summary" hint="What changed in your workspace.">
        <Select aria-label="Email summary" value={digest} onChange={(e) => setDigest(e.target.value)} className="w-40">
          <option value="never">Never</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </Select>
      </SettingsRow>
    </SettingsSection>
  );
}

/** Profile
 * Text fields save when they lose focus. The row names the field, so the input needs no visible label of its own. */
export function Profile() {
  const toast = useToast();
  const [name, setName] = useState('Mara Lind');
  const [title, setTitle] = useState('Office manager');
  const save = () => toast('Profile saved');
  return (
    <SettingsSection title="Profile" description="Shown to people in your workspace." className="w-full max-w-2xl">
      <SettingsRow label="Name">
        <Input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} onBlur={save} className="md:w-64" />
      </SettingsRow>
      <SettingsRow label="Job title" hint="Optional.">
        <Input aria-label="Job title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={save} placeholder="Job title" className="md:w-64" />
      </SettingsRow>
      <SettingsRow label="Email" hint="Ask an admin to change it.">
        <Input aria-label="Email" value="mara@northwind.example" readOnly disabled className="md:w-64" />
      </SettingsRow>
    </SettingsSection>
  );
}

/** Danger zone
 * danger turns the label red. The action asks first with useConfirm, and the red button repeats the verb. */
export function DangerZone() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    if (!(await confirm({ title: 'Delete "Northwind"?', body: 'All 214 pages and 1,204 files are deleted for good after 30 days. Members lose access now.', action: 'Delete workspace' }))) return;
    toast('Workspace scheduled for deletion');
  };
  return (
    <SettingsSection title="Danger zone" className="w-full max-w-2xl">
      <SettingsRow label="Sign out everywhere" hint="Ends every session except this one.">
        <Button onClick={() => toast('Signed out of 3 other sessions')}>
          <LogOut /> Sign out
        </Button>
      </SettingsRow>
      <SettingsRow label="Delete workspace" hint="Removes every page, file and member." danger>
        <Button variant="danger" onClick={remove}>
          <Trash2 /> Delete workspace
        </Button>
      </SettingsRow>
    </SettingsSection>
  );
}

/** Full settings page
 * Sections stacked with space between them; a title on each, a description where it helps. */
export function FullPage() {
  const [weekStart, setWeekStart] = useState('monday');
  const [sync, setSync] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const toast = useToast();
  return (
    <div className="w-full max-w-2xl space-y-6">
      <div className="font-heading text-[14px] font-bold">Settings</div>
      <SettingsSection title="General">
        <SettingsRow label="Theme">
          <ThemeSwitch />
        </SettingsRow>
        <SettingsRow label="First day of the week">
          <Select aria-label="First day of the week" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="w-40">
            <option value="monday">Monday</option>
            <option value="sunday">Sunday</option>
          </Select>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Data" description="Stored on this device and synced to your account.">
        <SettingsRow label="Sync on start">
          <Switch label="Sync on start" checked={sync} onChange={setSync} />
        </SettingsRow>
        <SettingsRow label="Usage statistics" hint="Anonymous counts of which features are used.">
          <Switch label="Usage statistics" checked={analytics} onChange={setAnalytics} />
        </SettingsRow>
        <SettingsRow label="Export" hint="All pages as Markdown in one zip file.">
          <Button onClick={() => toast('Export started')}>
            <Download /> Export data
          </Button>
        </SettingsRow>
      </SettingsSection>
    </div>
  );
}

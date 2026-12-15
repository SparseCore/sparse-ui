import { AlignCenter, AlignLeft, AlignRight, Bold, Calendar, Home, Italic, Kanban, List, Plus, Settings, Strikethrough, Underline } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Avatar, AvatarStack } from '@/components/ui/avatar';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { Collapsible } from '@/components/ui/collapsible';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { RadioGroup } from '@/components/ui/radio-group';
import { Sheet } from '@/components/ui/sheet';
import { Skeleton, SkeletonRows } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup } from '@/components/ui/toggle-group';

/* Demos for the small app primitives. */

const Label = ({ children }: { children: ReactNode }) => <div className="mb-1.5 text-[12px] text-muted-foreground">{children}</div>;

function RadioDemo() {
  const [plan, setPlan] = useState('team');
  const [when, setWhen] = useState('now');
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <Label>Plan</Label>
        <RadioGroup
          value={plan}
          onValueChange={setPlan}
          aria-label="Plan"
          options={[
            { value: 'free', label: 'Free', hint: 'Up to 3 projects' },
            { value: 'team', label: 'Team', hint: 'Unlimited projects, 5 seats' },
            { value: 'org', label: 'Organisation', hint: 'Talk to us first', disabled: true },
          ]}
        />
      </div>
      <div>
        <Label>Send</Label>
        <RadioGroup value={when} onValueChange={setWhen} orientation="horizontal" aria-label="Send" options={[{ value: 'now', label: 'Now' }, { value: 'later', label: 'Later' }, { value: 'never', label: 'Never' }]} />
      </div>
    </div>
  );
}

function ToggleDemo() {
  const [view, setView] = useState('list');
  const [align, setAlign] = useState('left');
  const [marks, setMarks] = useState<string[]>(['bold']);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup value={view} onValueChange={setView} aria-label="View" items={[{ value: 'list', label: 'List', icon: <List />, showLabel: true }, { value: 'board', label: 'Board', icon: <Kanban />, showLabel: true }, { value: 'calendar', label: 'Calendar', icon: <Calendar />, showLabel: true }]} />
      <ToggleGroup value={align} onValueChange={setAlign} aria-label="Alignment" items={[{ value: 'left', label: 'Align left', icon: <AlignLeft /> }, { value: 'center', label: 'Align center', icon: <AlignCenter /> }, { value: 'right', label: 'Align right', icon: <AlignRight /> }]} />
      <ToggleGroup multiple value={marks} onValueChange={setMarks} aria-label="Text style" items={[{ value: 'bold', label: 'Bold', icon: <Bold /> }, { value: 'italic', label: 'Italic', icon: <Italic /> }, { value: 'underline', label: 'Underline', icon: <Underline /> }, { value: 'strike', label: 'Strikethrough', icon: <Strikethrough /> }]} />
    </div>
  );
}

function SliderDemo() {
  const [vol, setVol] = useState([60]);
  const [price, setPrice] = useState([40, 220]);
  return (
    <div className="grid max-w-sm gap-5">
      <div>
        <div className="mb-1.5 flex justify-between text-[12px]">
          <span className="text-muted-foreground">Volume</span>
          <span className="font-mono">{vol[0]}%</span>
        </div>
        <Slider value={vol} onValueChange={setVol} aria-label="Volume" />
      </div>
      <div>
        <div className="mb-1.5 flex justify-between text-[12px]">
          <span className="text-muted-foreground">Price</span>
          <span className="font-mono">
            ${price[0]} – ${price[1]}
          </span>
        </div>
        <Slider value={price} onValueChange={setPrice} max={500} step={10} aria-label="Price" />
      </div>
      <Slider value={[30]} onValueChange={() => {}} disabled aria-label="Disabled" />
    </div>
  );
}

function ProgressDemo() {
  const [up, setUp] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setUp((v) => (v >= 1 ? 0 : v + 0.05)), 300);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="grid max-w-sm gap-4 text-[12px]">
      {[
        { name: 'Storage', note: '3.2 of 5 GB', v: 0.64, tone: 'signal' as const },
        { name: 'Seats', note: '5 of 5 · full', v: 1, tone: 'red' as const },
        { name: 'Uploading brief.pdf', note: `${Math.round(up * 100)}%`, v: up, tone: 'green' as const },
        { name: 'Syncing', note: 'counting changes…', v: null, tone: 'signal' as const },
      ].map((r) => (
        <div key={r.name}>
          <div className="mb-1.5 flex justify-between">
            <span>{r.name}</span>
            <span className="text-faint">{r.note}</span>
          </div>
          <Progress value={r.v} tone={r.tone} aria-label={r.name} />
        </div>
      ))}
    </div>
  );
}

function SkeletonDemo() {
  return (
    <div className="grid max-w-md gap-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="grid flex-1 gap-1.5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
      <SkeletonRows count={4} className="rounded-md border border-border" />
    </div>
  );
}

const TEAM = ['Mara Quist', 'Ivo Brandt', 'Lena Okafor', 'Sam Reyes', 'Ana Lund', 'Tom Hale'];

function AvatarDemo() {
  return (
    <div className="grid gap-4">
      <div className="flex items-end gap-3">
        {(['xs', 'sm', 'md', 'lg'] as const).map((s, i) => (
          <Avatar key={s} name={TEAM[i]!} size={s} />
        ))}
        <Avatar name="Broken Photo" src="/missing.png" size="md" />
      </div>
      <div className="flex items-center gap-2 text-[13px]">
        <AvatarStack people={TEAM.map((name) => ({ name }))} max={3} />
        <span className="text-muted-foreground">6 people edit this page</span>
      </div>
    </div>
  );
}

function BreadcrumbDemo() {
  const [at, setAt] = useState('Launch plan');
  const go = (l: string) => () => setAt(l);
  return (
    <div className="grid gap-3">
      <Breadcrumb items={[{ label: 'Workspace', icon: <Home />, onClick: go('Workspace') }, { label: 'Projects', onClick: go('Projects') }, { label: 'Launch plan' }]} />
      <Breadcrumb
        items={[
          { label: 'Workspace', icon: <Home />, onClick: go('Workspace') },
          { label: 'Clients', onClick: go('Clients') },
          { label: 'Acme', onClick: go('Acme') },
          { label: '2026', onClick: go('2026') },
          { label: 'Contracts', onClick: go('Contracts') },
          { label: 'A contract with a very long name for the renewal of the support plan' },
        ]}
      />
      <div className="text-[12px] text-faint">Last click: {at}</div>
    </div>
  );
}

function SheetDemo() {
  const [side, setSide] = useState<'right' | 'left' | 'bottom' | null>(null);
  const [name, setName] = useState('Acme design');
  const [mail, setMail] = useState(true);
  return (
    <div className="flex gap-2">
      <Button onClick={() => setSide('right')}>
        <Settings /> Settings (right)
      </Button>
      <Button onClick={() => setSide('left')}>Left</Button>
      <Button onClick={() => setSide('bottom')}>Bottom</Button>
      <Sheet
        open={side !== null}
        onOpenChange={(o) => !o && setSide(null)}
        side={side ?? 'right'}
        title="Workspace settings"
        description="Changes apply to everyone in the workspace."
        footer={
          <>
            <Button onClick={() => setSide(null)}>Cancel</Button>
            <Button variant="primary" onClick={() => setSide(null)}>
              Save
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div className="flex items-center justify-between text-[13px]">
            Email me a weekly summary
            <Switch checked={mail} onChange={setMail} label="Email me a weekly summary" />
          </div>
          <Callout tone="note">Members see the new name the next time they open the app.</Callout>
        </div>
      </Sheet>
    </div>
  );
}

function CollapsibleDemo() {
  return (
    <div className="max-w-xs rounded-md border border-border bg-sidebar p-1.5">
      <Collapsible
        title="Favourites"
        count={3}
        actions={
          <Button variant="ghost" size="icon-sm" aria-label="Add a favourite">
            <Plus />
          </Button>
        }
      >
        {['Launch plan', 'Roadmap', 'Reading list'].map((t) => (
          <div key={t} className="flex h-7 items-center rounded-md px-1 text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground">
            {t}
          </div>
        ))}
      </Collapsible>
      <Collapsible title="Archive" count={12} defaultOpen={false}>
        <div className="px-1 py-1 text-[12px] text-faint">12 archived pages</div>
      </Collapsible>
    </div>
  );
}

function CalloutDemo() {
  return (
    <div className="grid max-w-xl gap-2">
      <Callout tone="note">Members see changes the next time they open the app.</Callout>
      <Callout tone="tip" title="Type / for blocks">Callouts, code, columns and images are one keystroke away.</Callout>
      <Callout tone="warning" title="This deletes 12 rows">They go to the trash for 30 days.</Callout>
      <Callout tone="danger" title="Sync stopped" action={<Button size="sm">Retry</Button>}>
        The server did not answer. Your changes are safe on this device.
      </Callout>
    </div>
  );
}

export const primDemos: Record<string, () => ReactNode> = {
  'radio-group': RadioDemo,
  'toggle-group': ToggleDemo,
  slider: SliderDemo,
  progress: ProgressDemo,
  skeleton: SkeletonDemo,
  avatar: AvatarDemo,
  breadcrumb: BreadcrumbDemo,
  sheet: SheetDemo,
  collapsible: CollapsibleDemo,
  callout: CalloutDemo,
};

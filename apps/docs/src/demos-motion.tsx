import { ArrowDownAZ, CircleDot, Columns3, List, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { AnimatedHeight } from '@/components/ui/animated-height';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { AnimatedTabs } from '@/components/ui/animated-tabs';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { MotionList } from '@/components/ui/motion-list';
import { Progress } from '@/components/ui/progress';
import { Stat } from '@/components/ui/stat';
import { Switch } from '@/components/ui/switch';

/* Demos for the motion items. */

const Note = ({ children }: { children: ReactNode }) => <p className="text-[12px] text-faint">{children}</p>;

function NumberDemo() {
  const [open, setOpen] = useState(128);
  const [done, setDone] = useState(0.42);
  const [revenue, setRevenue] = useState(48210);
  const shake = () => {
    setOpen((n) => Math.max(0, n + Math.round((Math.random() - 0.4) * 60)));
    setDone(Math.round(Math.random() * 1000) / 1000);
    setRevenue((n) => n + Math.round((Math.random() - 0.3) * 9000));
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat icon={CircleDot} label="Open tasks" value={<AnimatedNumber value={open} />} />
        <Stat icon={CircleDot} label="Done" tone="text-green" value={<AnimatedNumber value={done} format={(n) => `${(n * 100).toFixed(1)}%`} />} />
        <Stat icon={CircleDot} label="Revenue, EUR" value={<AnimatedNumber value={revenue} />} />
      </div>
      <Progress value={done} aria-label="Done" />
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={shake}>
          <Shuffle /> New numbers
        </Button>
        <Note>Width stays put while it counts: the digits are tabular.</Note>
      </div>
    </div>
  );
}

interface Task {
  id: string;
  title: string;
  done: boolean;
}
const START: Task[] = [
  { id: 'a', title: 'Write the release notes', done: false },
  { id: 'b', title: 'Record the demo video', done: true },
  { id: 'c', title: 'Check the docs build', done: false },
  { id: 'd', title: 'Answer the design review', done: false },
  { id: 'e', title: 'Book the launch room', done: true },
];
const MORE = ['Tag the release', 'Update the changelog', 'Send the newsletter', 'Close old issues', 'Archive the sprint board'];

function ListDemo() {
  const [tasks, setTasks] = useState(START);
  const [hideDone, setHideDone] = useState(false);
  const [n, setN] = useState(0);
  const visible = hideDone ? tasks.filter((t) => !t.done) : tasks;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={() => {
            setTasks((all) => [{ id: `n${n}`, title: MORE[n % MORE.length] ?? 'New task', done: false }, ...all]);
            setN(n + 1);
          }}
        >
          <Plus /> Add
        </Button>
        <Button size="sm" onClick={() => setTasks((all) => [...all].sort((x, y) => x.title.localeCompare(y.title)))}>
          <ArrowDownAZ /> Sort A–Z
        </Button>
        <Button size="sm" onClick={() => setTasks((all) => [...all].sort(() => Math.random() - 0.5))}>
          <Shuffle /> Shuffle
        </Button>
        <div className="ml-auto">
          <Switch checked={hideDone} onChange={setHideDone} label="Hide done" />
        </div>
      </div>
      <div className="rounded-lg border border-border">
        <MotionList
          items={visible}
          getId={(t) => t.id}
          itemClassName="border-b border-border last:border-b-0"
          renderItem={(t) => (
            <div className="group flex h-8 items-center gap-2 bg-card px-2.5 text-[13px]">
              <Checkbox checked={t.done} onCheckedChange={(v) => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: v === true } : x)))} aria-label={`Done: ${t.title}`} />
              <span className={t.done ? 'flex-1 truncate text-faint line-through' : 'flex-1 truncate'}>{t.title}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`Delete ${t.title}`} className="opacity-0 group-hover:opacity-100" onClick={() => setTasks((all) => all.filter((x) => x.id !== t.id))}>
                <Trash2 />
              </Button>
            </div>
          )}
        />
        {visible.length === 0 && <div className="p-4 text-center text-[12.5px] text-faint">Nothing left to do.</div>}
      </div>
    </div>
  );
}

function HeightDemo() {
  const [advanced, setAdvanced] = useState(false);
  const [name, setName] = useState('');
  const error = name.length > 0 && name.length < 3 ? 'Use at least 3 characters.' : '';
  return (
    <div className="max-w-md space-y-3">
      <Field label="Project name">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Type one or two letters" />
      </Field>
      <AnimatedHeight>{error && <p className="-mt-1 pb-1 text-[12px] text-red">{error}</p>}</AnimatedHeight>
      <Switch checked={advanced} onChange={setAdvanced} label="Advanced settings" />
      <AnimatedHeight>
        {advanced && (
          <div className="space-y-3 pt-1">
            <Field label="Slug">
              <Input placeholder="launch-plan" />
            </Field>
            <Field label="Webhook URL">
              <Input placeholder="https://" />
            </Field>
          </div>
        )}
      </AnimatedHeight>
      <Note>The fields below move down smoothly instead of jumping.</Note>
    </div>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState('all');
  const [view, setView] = useState('list');
  return (
    <div className="space-y-5">
      <AnimatedTabs
        value={tab}
        onValueChange={setTab}
        aria-label="Filter"
        items={[
          { value: 'all', label: 'All', count: 128 },
          { value: 'mine', label: 'Assigned to me', count: 12 },
          { value: 'review', label: 'In review', count: 4 },
          { value: 'done', label: 'Done', count: 96 },
        ]}
      />
      <AnimatedTabs
        variant="segmented"
        value={view}
        onValueChange={setView}
        aria-label="View"
        items={[
          { value: 'list', label: 'List', icon: <List /> },
          { value: 'board', label: 'Board', icon: <Columns3 /> },
        ]}
      />
      <Note>Arrow keys move between tabs, as in Tabs.</Note>
    </div>
  );
}

export const motionDemos: Record<string, () => ReactNode> = {
  'animated-number': NumberDemo,
  'motion-list': ListDemo,
  'animated-height': HeightDemo,
  'animated-tabs': TabsDemo,
};

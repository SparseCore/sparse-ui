import { ArrowDown, ArrowDownAZ, ArrowUp, CalendarClock, ListTodo, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { MotionList } from '@/components/ui/motion-list';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { day } from '@/lib/utils';

interface Task {
  id: string;
  title: string;
  done: boolean;
  due: string;
}

const TASKS: Task[] = [
  { id: 'a', title: 'Write the release notes', done: false, due: '2026-12-18' },
  { id: 'b', title: 'Record the demo video', done: true, due: '2026-12-12' },
  { id: 'c', title: 'Check the docs build', done: false, due: '2026-12-16' },
  { id: 'd', title: 'Answer the design review', done: false, due: '2026-12-21' },
  { id: 'e', title: 'Book the launch room', done: true, due: '2026-12-14' },
];

/** Add and remove
 * New rows fade in, removed rows fade out and the rest slide up to close the gap. Removing asks first. */
export function AddRemove() {
  const confirm = useConfirm();
  const [tasks, setTasks] = useState(TASKS.slice(0, 3));
  const [title, setTitle] = useState('');
  const add = () => {
    if (!title.trim()) return;
    setTasks((all) => [{ id: String(Date.now()), title: title.trim(), done: false, due: '2026-12-20' }, ...all]);
    setTitle('');
  };
  const remove = async (t: Task) => {
    if (await confirm({ title: `Delete "${t.title}"?`, body: 'The task is deleted for everyone on the project.', action: 'Delete task' })) setTasks((all) => all.filter((x) => x.id !== t.id));
  };
  return (
    <div className="w-96 space-y-2">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task" aria-label="New task" />
        <Button type="submit" size="md">
          <Plus /> Add
        </Button>
      </form>
      <div className="rounded-lg border border-border">
        <MotionList
          items={tasks}
          getId={(t) => t.id}
          itemClassName="border-b border-border last:border-b-0"
          renderItem={(t) => (
            <div className="group flex h-8 items-center gap-2 bg-card px-2.5 text-[13px]">
              <span className="min-w-0 flex-1 truncate">{t.title}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`Delete ${t.title}`} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => void remove(t)}>
                <Trash2 />
              </Button>
            </div>
          )}
        />
        {tasks.length === 0 && (
          <Empty icon={ListTodo} title="No tasks">
            Type a task above and press Enter.
          </Empty>
        )}
      </div>
    </div>
  );
}

/** Sort
 * Rows slide to their new place when the order changes, so the eye can follow each one. */
export function Sort() {
  const [by, setBy] = useState('due');
  const sorted = [...TASKS].sort((a, b) => (by === 'title' ? a.title.localeCompare(b.title) : a.due.localeCompare(b.due)));
  return (
    <div className="w-96 space-y-2">
      <ToggleGroup
        aria-label="Sort by"
        value={by}
        onValueChange={(v) => v && setBy(v)}
        items={[
          { value: 'due', label: 'Due date', icon: <CalendarClock />, showLabel: true },
          { value: 'title', label: 'Title', icon: <ArrowDownAZ />, showLabel: true },
        ]}
      />
      <div className="rounded-lg border border-border">
        <MotionList
          items={sorted}
          getId={(t) => t.id}
          itemClassName="border-b border-border last:border-b-0"
          renderItem={(t) => (
            <div className="flex h-8 items-center gap-2 bg-card px-2.5 text-[13px]">
              <span className="min-w-0 flex-1 truncate">{t.title}</span>
              <span className="shrink-0 text-[12px] tabular-nums text-faint">{day(t.due)}</span>
            </div>
          )}
        />
      </div>
    </div>
  );
}

/** Filter
 * Rows that leave the filter fade out and the list closes up; they come back where they were. */
export function Filter() {
  const [tasks, setTasks] = useState(TASKS);
  const [hideDone, setHideDone] = useState(false);
  const visible = hideDone ? tasks.filter((t) => !t.done) : tasks;
  const setDone = (id: string, done: boolean) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done } : t)));
  return (
    <div className="w-96 space-y-2">
      <label className="flex h-7 items-center gap-2 text-[13px]">
        <Switch checked={hideDone} onChange={setHideDone} label="Hide done" />
        Hide done
      </label>
      <div className="rounded-lg border border-border">
        <MotionList
          items={visible}
          getId={(t) => t.id}
          itemClassName="border-b border-border last:border-b-0"
          renderItem={(t) => (
            <label className="flex h-8 items-center gap-2 bg-card px-2.5 text-[13px]">
              <Checkbox checked={t.done} onCheckedChange={(v) => setDone(t.id, v)} aria-label={`Done: ${t.title}`} />
              <span className={t.done ? 'min-w-0 flex-1 truncate text-faint line-through' : 'min-w-0 flex-1 truncate'}>{t.title}</span>
            </label>
          )}
        />
        {visible.length === 0 && (
          <Empty icon={ListTodo} title="All done">
            Turn off "Hide done" to see finished tasks.
          </Empty>
        )}
      </div>
    </div>
  );
}

/** Move up and down
 * Buttons that reorder: the row and its neighbour swap places in view. Also the keyboard way for a list you can drag. */
export function Reorder() {
  const [steps, setSteps] = useState(['Draft the outline', 'Collect screenshots', 'Write the first pass', 'Ask for review', 'Publish']);
  const move = (i: number, by: number) =>
    setSteps((all) => {
      const next = [...all];
      const [step] = next.splice(i, 1);
      next.splice(i + by, 0, step!);
      return next;
    });
  return (
    <div className="w-96 rounded-lg border border-border">
      <MotionList
        items={steps}
        getId={(s) => s}
        itemClassName="border-b border-border last:border-b-0"
        renderItem={(s, i) => (
          <div className="group flex h-8 items-center gap-2 bg-card px-2.5 text-[13px]">
            <span className="w-4 shrink-0 text-[11.5px] tabular-nums text-faint">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate">{s}</span>
            <Button variant="ghost" size="icon-sm" aria-label={`Move ${s} up`} disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label={`Move ${s} down`} disabled={i === steps.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown />
            </Button>
          </div>
        )}
      />
    </div>
  );
}

import { CircleCheck, Plane, Plus, Receipt, Stethoscope, Trash2, Undo2, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { ContextMenu, ContextMenuItem, ContextMenuSeparator } from '@/components/ui/context-menu';
import { MonthCalendar, isoDay, type CalItem } from '@/components/ui/month-calendar';
import { useToast } from '@/components/ui/toast';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { day } from '@/lib/utils';

/** A date n days from today, as YYYY-MM-DD. */
function inDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

const TASKS: CalItem[] = [
  { id: '1', date: inDays(0), title: 'Write the brief', tone: 'bg-blue-soft text-blue' },
  { id: '2', date: inDays(2), title: 'Design review', tone: 'bg-purple-soft text-purple' },
  { id: '3', date: inDays(2), title: 'Dentist', tone: 'bg-gray-soft text-muted-foreground' },
  { id: '4', date: inDays(-3), title: 'Fix date filter', done: true, tone: 'bg-green-soft text-green' },
  { id: '5', date: inDays(6), title: 'Lease renewal', tone: 'bg-red-soft text-red' },
  { id: '6', date: inDays(-8), title: 'Quarterly taxes', done: true, tone: 'bg-amber-soft text-amber' },
];

/** Basic
 * Items sit on their date; today is the signal dot. onOpen runs when an item is clicked. */
export function Basic() {
  const toast = useToast();
  return <MonthCalendar items={TASKS} onOpen={(it) => toast(`Opened "${it.title}"`)} />;
}

/** Reschedule and add
 * onMove makes items draggable to another day; onAdd shows a + on the hovered day. */
export function Editable() {
  const [items, setItems] = useState(TASKS);
  const toast = useToast();
  return (
    <MonthCalendar
      compact
      items={items}
      onOpen={(it) => toast(`Opened "${it.title}"`)}
      onMove={(it, date) => {
        setItems((all) => all.map((x) => (x.id === it.id ? { ...x, date } : x)));
        toast(`Moved "${it.title}" to ${day(date)}`);
      }}
      onAdd={(date) => setItems((all) => [...all, { id: crypto.randomUUID(), date, title: 'New task', tone: 'bg-blue-soft text-blue' }])}
    />
  );
}

const BUSY: CalItem[] = [
  { id: 'b1', date: inDays(1), title: 'Standup', tone: 'bg-teal-soft text-teal' },
  { id: 'b2', date: inDays(1), title: 'Hiring sync', tone: 'bg-pink-soft text-pink' },
  { id: 'b3', date: inDays(1), title: 'Design review', tone: 'bg-purple-soft text-purple' },
  { id: 'b4', date: inDays(1), title: 'Board prep', tone: 'bg-blue-soft text-blue' },
  { id: 'b5', date: inDays(1), title: 'Team dinner', tone: 'bg-gray-soft text-muted-foreground' },
  { id: 'b6', date: inDays(3), title: 'Standup', tone: 'bg-teal-soft text-teal' },
];

/** Compact
 * compact shortens the cells and shows two items a day; "+n more" opens the rest in place. */
export function Compact() {
  const toast = useToast();
  return <MonthCalendar compact items={BUSY} onOpen={(it) => toast(`Opened "${it.title}"`)} />;
}

/** Header actions
 * header puts your controls on the right of the month title: a filter and the one primary action. */
export function HeaderActions() {
  const [items, setItems] = useState(TASKS);
  const [show, setShow] = useState('open');
  const toast = useToast();
  return (
    <MonthCalendar
      compact
      items={show === 'open' ? items.filter((it) => !it.done) : items}
      onOpen={(it) => toast(`Opened "${it.title}"`)}
      header={
        <>
          <ToggleGroup
            aria-label="Show"
            value={show}
            onValueChange={(v) => v && setShow(v)}
            items={[
              { value: 'open', label: 'Open' },
              { value: 'all', label: 'All' },
            ]}
          />
          <Button variant="primary" onClick={() => setItems((all) => [...all, { id: crypto.randomUUID(), date: inDays(0), title: 'New task', tone: 'bg-blue-soft text-blue' }])}>
            <Plus /> New task
          </Button>
        </>
      }
    />
  );
}

const TRIPS: CalItem[] = [
  { id: 't1', date: inDays(-2), title: 'Flight to Lisbon', icon: <Plane className="size-3 shrink-0" />, tone: 'bg-blue-soft text-blue', done: true },
  { id: 't2', date: inDays(1), title: 'Client workshop', icon: <Users className="size-3 shrink-0" />, tone: 'bg-purple-soft text-purple' },
  { id: 't3', date: inDays(4), title: 'Check-up', icon: <Stethoscope className="size-3 shrink-0" />, tone: 'bg-teal-soft text-teal' },
  { id: 't4', date: inDays(5), title: 'Submit expenses', icon: <Receipt className="size-3 shrink-0" />, tone: 'bg-amber-soft text-amber' },
];

/** Icons and done
 * icon goes before the title and says the kind at a glance; done items are struck through and faded. */
export function IconsAndDone() {
  const toast = useToast();
  return <MonthCalendar compact items={TRIPS} onOpen={(it) => toast(`Opened "${it.title}"`)} />;
}

/** Right-click menu
 * wrapItem wraps each chip, here in a context menu. Delete asks first. */
export function RightClick() {
  const [items, setItems] = useState(TASKS);
  const toast = useToast();
  const confirm = useConfirm();
  const toggleDone = (it: CalItem) => setItems((all) => all.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)));
  const remove = async (it: CalItem) => {
    if (!(await confirm({ title: `Delete "${it.title}"?`, body: 'The task is removed from every view.', action: 'Delete task' }))) return;
    setItems((all) => all.filter((x) => x.id !== it.id));
  };
  return (
    <MonthCalendar
      compact
      items={items}
      onOpen={(it) => toast(`Opened "${it.title}"`)}
      wrapItem={(it, chip) => (
        <ContextMenu
          content={
            <>
              <ContextMenuItem icon={it.done ? <Undo2 /> : <CircleCheck />} onSelect={() => toggleDone(it)}>
                {it.done ? 'Mark as not done' : 'Mark as done'}
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<Trash2 />} danger onSelect={() => remove(it)}>
                Delete
              </ContextMenuItem>
            </>
          }
        >
          {chip}
        </ContextMenu>
      )}
    />
  );
}

import { ArrowDownToLine, ArrowUpToLine, ListOrdered, Lock, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Menu, MenuItem } from '@/components/ui/menu';
import { SortableList, moveItem } from '@/components/ui/sortable-list';

interface Step {
  id: string;
  title: string;
  owner: string;
}

const STEPS: Step[] = [
  { id: 's1', title: 'Write the brief', owner: 'Mara' },
  { id: 's2', title: 'Sketch two directions', owner: 'Ivo' },
  { id: 's3', title: 'Review with the team', owner: 'Lena' },
  { id: 's4', title: 'Build the first slice', owner: 'Ivo' },
  { id: 's5', title: 'Ship it', owner: 'Sam' },
];

/** Sortable list
 * Drag a grip to reorder. A signal line shows where the item lands. */
export function Basic() {
  const [steps, setSteps] = useState(STEPS);
  return (
    <SortableList
      items={steps}
      getId={(s) => s.id}
      onReorder={setSteps}
      handleLabel={(s) => `Move ${s.title}`}
      renderItem={(s) => s.title}
      className="w-80"
      itemClassName="px-1 hover:bg-hover"
    />
  );
}

/** Rows with details
 * renderItem draws the whole row: position, title and owner. */
export function WithDetails() {
  const [steps, setSteps] = useState(STEPS);
  return (
    <SortableList
      items={steps}
      getId={(s) => s.id}
      onReorder={setSteps}
      handleLabel={(s) => `Move ${s.title}`}
      className="w-96 rounded-md border border-border"
      itemClassName="border-b border-border px-1 last:border-b-0"
      renderItem={(s, i) => (
        <div className="flex h-8 items-center gap-2 pr-1">
          <span className="w-4 text-right font-mono text-[11.5px] tabular-nums text-faint">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate">{s.title}</span>
          <span className="text-[12px] text-faint">{s.owner}</span>
        </div>
      )}
    />
  );
}

/** Keyboard
 * Tab to a grip and press ↑ / ↓. Focus stays on the grip; the move is announced. */
export function Keyboard() {
  const [steps, setSteps] = useState(STEPS.slice(0, 4));
  const [said, setSaid] = useState('Focus a grip, then press ↑ or ↓.');
  return (
    <div className="w-80 space-y-2">
      <SortableList
        items={steps}
        getId={(s) => s.id}
        onReorder={(next, { id, to }) => {
          setSteps(next);
          setSaid(`Moved "${steps.find((s) => s.id === id)?.title}" to position ${to + 1} of ${next.length}.`);
        }}
        handleLabel={(s) => `Move ${s.title}`}
        renderItem={(s) => s.title}
        itemClassName="px-1"
      />
      <div aria-live="polite" className="text-[11.5px] text-faint">
        {said}
      </div>
    </div>
  );
}

/** With a move menu
 * Every drag needs a second way: "Move to top" and "Move to bottom" in the row's ⋯ menu. */
export function WithMenu() {
  const [steps, setSteps] = useState(STEPS);
  const move = (from: number, to: number) => setSteps((all) => moveItem(all, from, to));
  return (
    <SortableList
      items={steps}
      getId={(s) => s.id}
      onReorder={setSteps}
      handleLabel={(s) => `Move ${s.title}`}
      className="w-96 rounded-md border border-border py-1"
      itemClassName="group px-1 hover:bg-hover"
      renderItem={(s, i) => (
        <div className="flex h-8 items-center gap-2">
          <span className="min-w-0 flex-1 truncate">{s.title}</span>
          <Menu
            align="end"
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.title}`} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                <MoreHorizontal />
              </Button>
            }
          >
            <MenuItem icon={<ArrowUpToLine />} disabled={i === 0} onSelect={() => move(i, 0)}>
              Move to top
            </MenuItem>
            <MenuItem icon={<ArrowDownToLine />} disabled={i === steps.length - 1} onSelect={() => move(i, steps.length - 1)}>
              Move to bottom
            </MenuItem>
          </Menu>
        </div>
      )}
    />
  );
}

/** Add and remove
 * New items go to the end. Removing asks first; an empty list shows Empty. */
export function AddRemove() {
  const confirm = useConfirm();
  const [steps, setSteps] = useState(STEPS.slice(0, 3));
  const [draft, setDraft] = useState('');
  const add = () => {
    if (!draft.trim()) return;
    setSteps((all) => [...all, { id: crypto.randomUUID(), title: draft.trim(), owner: 'You' }]);
    setDraft('');
  };
  const remove = async (s: Step) => {
    if (await confirm({ title: `Remove "${s.title}"?`, body: 'The step leaves this checklist.', action: 'Remove step' })) setSteps((all) => all.filter((x) => x.id !== s.id));
  };
  return (
    <div className="w-96 space-y-2">
      <div className="rounded-md border border-border py-1">
        {steps.length ? (
          <SortableList
            items={steps}
            getId={(s) => s.id}
            onReorder={setSteps}
            handleLabel={(s) => `Move ${s.title}`}
            itemClassName="group px-1 hover:bg-hover"
            renderItem={(s) => (
              <div className="flex h-8 items-center gap-2">
                <span className="min-w-0 flex-1 truncate">{s.title}</span>
                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${s.title}`} className="opacity-0 hover:text-red group-hover:opacity-100 focus-visible:opacity-100" onClick={() => void remove(s)}>
                  <Trash2 />
                </Button>
              </div>
            )}
          />
        ) : (
          <Empty icon={ListOrdered} title="No steps">
            Add the first step below.
          </Empty>
        )}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New step" aria-label="New step" />
        <Button type="submit" size="md" disabled={!draft.trim()}>
          <Plus /> Add
        </Button>
      </form>
    </div>
  );
}

/** Locked
 * disabled hides the grips, for an order the user cannot change right now. */
export function Locked() {
  return (
    <div className="w-80 space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11.5px] text-faint">
        <Lock className="size-3" /> The order is locked while the release runs.
      </div>
      <SortableList items={STEPS.slice(0, 3)} getId={(s) => s.id} onReorder={() => {}} disabled renderItem={(s) => s.title} itemClassName="px-2" />
    </div>
  );
}

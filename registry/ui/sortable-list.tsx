'use client';
import { GripVertical } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* A list the user reorders by dragging the grip, or with the keyboard: focus the grip and press
   ArrowUp / ArrowDown. A signal line shows where the item lands. Native drag and drop, no library.
   <SortableList items={tasks} getId={(t) => t.id} onReorder={setTasks} renderItem={(t) => t.title} /> */

/** A copy of `list` with the item at `from` moved to index `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  const [it] = out.splice(from, 1);
  out.splice(to, 0, it!);
  return out;
}

export interface SortableListProps<T> {
  items: T[];
  getId(item: T): string;
  onReorder(items: T[], moved: { id: string; from: number; to: number }): void;
  renderItem(item: T, index: number): ReactNode;
  /** Accessible name of each grip, e.g. (t) => `Move ${t.title}`. */
  handleLabel?(item: T): string;
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
}

export function SortableList<T>({ items, getId, onReorder, renderItem, handleLabel, disabled, className, itemClassName }: SortableListProps<T>) {
  const [dragging, setDragging] = useState<number | null>(null);
  // `gap` is the slot the item lands in: 0 = above the first row, items.length = below the last.
  const [gap, setGap] = useState<number | null>(null);
  const [armed, setArmed] = useState<number | null>(null);

  const commit = (from: number, gapIndex: number) => {
    const to = gapIndex > from ? gapIndex - 1 : gapIndex;
    if (to !== from) onReorder(moveItem(items, from, to), { id: getId(items[from]!), from, to });
  };
  const end = () => (setDragging(null), setGap(null), setArmed(null));

  return (
    <div role="list" className={cn('flex flex-col', className)}>
      {items.map((item, i) => {
        const id = getId(item);
        return (
          <div
            key={id}
            role="listitem"
            draggable={!disabled && armed === i}
            onDragStart={(e) => {
              setDragging(i);
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', id);
            }}
            onDragEnd={end}
            onDragOver={(e) => {
              if (dragging === null) return;
              e.preventDefault();
              const r = e.currentTarget.getBoundingClientRect();
              const g = e.clientY < r.top + r.height / 2 ? i : i + 1;
              if (g !== gap) setGap(g);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragging !== null && gap !== null) commit(dragging, gap);
              end();
            }}
            className={cn('group relative flex min-h-8 items-center gap-1.5 rounded-md text-[13px]', dragging === i && 'opacity-40', itemClassName)}
          >
            {gap === i && dragging !== null && gap !== dragging && gap !== dragging + 1 && <span className="pointer-events-none absolute inset-x-0 -top-px h-0.5 rounded bg-signal" />}
            {gap === i + 1 && i === items.length - 1 && dragging !== null && dragging !== i && <span className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 rounded bg-signal" />}
            {!disabled && (
              <button
                type="button"
                aria-label={handleLabel?.(item) ?? 'Move'}
                title="Drag to move, or use the arrow keys"
                onPointerDown={() => setArmed(i)}
                onPointerUp={() => dragging === null && setArmed(null)}
                onKeyDown={(e) => {
                  const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
                  if (to < 0 || to >= items.length) return;
                  e.preventDefault();
                  onReorder(moveItem(items, i, to), { id, from: i, to });
                  // Keep focus on the grip of the moved item after React re-renders the list.
                  const list = e.currentTarget.closest('[role=list]');
                  requestAnimationFrame(() => list?.querySelectorAll<HTMLElement>('[role=listitem] > button')[to]?.focus());
                }}
                className="flex h-6 w-4 shrink-0 cursor-grab items-center justify-center rounded text-faint outline-none hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 active:cursor-grabbing"
              >
                <GripVertical className="size-3.5" />
              </button>
            )}
            <div className="min-w-0 flex-1">{renderItem(item, i)}</div>
          </div>
        );
      })}
    </div>
  );
}

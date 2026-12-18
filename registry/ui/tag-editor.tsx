'use client';
import { Plus, Tag } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useMemo, useState } from 'react';
import { TagPill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* Tags on a record: #pills (click one to filter by it), × to remove, and "Add tag" with suggestions.
   Keys in the picker: ↑/↓ move, Enter adds, Backspace on an empty box removes the last tag. */

/** "  #My Tag! " → "my-tag": lower case, dashes for spaces, letters, digits, - _ / only, 40 max. */
export function normalizeTag(t: string) {
  return t
    .trim()
    .replace(/^#+/, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}_/-]/gu, '')
    .replace(/^[-/]+|[-/]+$/g, '')
    .slice(0, 40);
}

export interface TagSuggestion {
  name: string;
  /** How many records have it, shown faint on the right. */
  count?: number;
}

export function TagEditor({
  tags,
  onChange,
  suggestions = [],
  onTagClick,
  onRemove,
  readOnly,
  className,
}: {
  tags: string[];
  onChange(tags: string[]): void;
  /** Tags that already exist elsewhere, offered while typing. */
  suggestions?: TagSuggestion[];
  /** Click on a pill, e.g. to show everything with that tag. */
  onTagClick?(tag: string): void;
  /** Ask before removing (e.g. with useConfirm). Return false to keep the tag. Default: remove. */
  onRemove?(tag: string): boolean | Promise<boolean>;
  readOnly?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const norm = normalizeTag(q);
  const shown = useMemo(() => suggestions.filter((t) => !tags.includes(t.name) && (!norm || t.name.includes(norm))).slice(0, 8), [suggestions, tags, norm]);
  const canCreate = !!norm && !tags.includes(norm) && !suggestions.some((t) => t.name === norm);
  const items: { name: string; create?: boolean; count?: number }[] = [...shown, ...(canCreate ? [{ name: norm, create: true }] : [])];

  const add = (name: string) => {
    if (!name || tags.includes(name)) return;
    onChange([...tags, name]);
    setQ('');
    setHi(0);
  };
  const remove = async (t: string) => {
    if (!onRemove || (await onRemove(t))) onChange(tags.filter((x) => x !== t));
  };

  if (readOnly && !tags.length) return null;
  return (
    <div className={cn('flex min-h-7 flex-wrap items-center gap-1', className)}>
      <Tag className="mr-0.5 size-3.5 shrink-0 text-faint" aria-hidden />
      {tags.map((t) => (
        <TagPill key={t} tag={t} onClick={onTagClick && (() => onTagClick(t))} onRemove={readOnly ? undefined : () => void remove(t)} />
      ))}
      {!readOnly && (
        <Popover.Root
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) (setQ(''), setHi(0));
          }}
        >
          <Popover.Trigger className="flex h-6 items-center gap-1 rounded-md px-1.5 text-[13px] text-faint outline-none hover:bg-hover hover:text-muted-foreground data-[state=open]:bg-hover">
            <Plus className="size-3.5" /> {tags.length ? 'Tag' : 'Add tag'}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="start" sideOffset={4} collisionPadding={8} className="z-50 w-64 rounded-xl border border-border bg-popover p-1 text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
              <input
                autoFocus
                aria-label="Tag name"
                value={q}
                onChange={(e) => (setQ(e.target.value), setHi(0))}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') (e.preventDefault(), setHi((h) => Math.min(h + 1, items.length - 1)));
                  else if (e.key === 'ArrowUp') (e.preventDefault(), setHi((h) => Math.max(h - 1, 0)));
                  else if (e.key === 'Enter') {
                    e.preventDefault();
                    const it = items[hi];
                    if (it) add(it.name);
                  } else if (e.key === 'Backspace' && !q && tags.length) void remove(tags[tags.length - 1]!);
                }}
                placeholder="Find or create a tag"
                className="mb-1 h-8 w-full rounded-lg border border-input bg-card px-2 outline-none placeholder:text-faint focus:border-ring"
              />
              <div className="max-h-64 overflow-auto">
                {items.map((it, i) => (
                  <button
                    type="button"
                    key={`${it.name}-${it.create ? 'new' : 'old'}`}
                    onMouseEnter={() => setHi(i)}
                    onClick={() => add(it.name)}
                    className={cn('flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left', i === hi && 'bg-hover')}
                  >
                    {it.create && <span className="text-muted-foreground">Create</span>}
                    <TagPill tag={it.name} />
                    {it.count !== undefined && <span className="ml-auto text-[12px] tabular-nums text-faint">{it.count}</span>}
                  </button>
                ))}
                {!items.length && <div className="px-2 py-2 text-faint">{q ? 'Use letters, digits, - _ or /.' : 'No other tags yet. Type to create one.'}</div>}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </div>
  );
}

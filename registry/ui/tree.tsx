'use client';
import { ChevronRight } from 'lucide-react';
import { useMemo, useState, type DragEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* A sidebar tree (pages, folders, files): expand, select, and drag a row before, inside or after
   another. You own the data; the tree reports moves.
   <Tree
     nodes={pages}                       // flat, in sibling order: { id, parentId, title, icon? }
     selectedId={route.id} onSelect={(n) => go(n.id)}
     onMove={(id, parentId, index) => api.move(id, parentId, index)}
     actions={(n) => <ActionDropdown … />}  // shown on hover, right side
   /> */

export interface TreeNode {
  id: string;
  /** null for a top-level row. A parentId that is not in `nodes` also puts the row at the top. */
  parentId: string | null;
  title: string;
  icon?: ReactNode;
  /** false for leaves (a file, a database): nothing can be dropped inside. Default true. */
  canHaveChildren?: boolean;
}

type Where = 'before' | 'inside' | 'after';

export interface TreeProps {
  nodes: TreeNode[];
  selectedId?: string | null;
  onSelect?(node: TreeNode): void;
  /** `index` counts the new siblings without the moved row. Not called for a no-op or a cycle. */
  onMove?(id: string, parentId: string | null, index: number): void;
  /** Hover buttons on the right of a row (a ⋯ menu, an add button). */
  actions?(node: TreeNode): ReactNode;
  /** Wrap each row, e.g. in an ActionContextMenu. Must pass its child through (asChild). */
  wrapRow?(node: TreeNode, row: ReactNode): ReactNode;
  /** Controlled open set; omit to let the tree keep it. */
  open?: Set<string>;
  onOpenChange?(open: Set<string>): void;
  emptyText?: ReactNode;
  className?: string;
}

export function Tree({ nodes, selectedId, onSelect, onMove, actions, wrapRow, open: openProp, onOpenChange, emptyText = 'Nothing here yet.', className }: TreeProps) {
  const [ownOpen, setOwnOpen] = useState<Set<string>>(() => new Set());
  const open = openProp ?? ownOpen;
  const setOpen = (n: Set<string>) => (onOpenChange ? onOpenChange(n) : setOwnOpen(n));
  const toggle = (id: string, force?: boolean) => {
    const n = new Set(open);
    if (force ?? !n.has(id)) n.add(id);
    else n.delete(id);
    setOpen(n);
  };

  const [dragging, setDragging] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; where: Where } | null>(null);

  const { kids, byId } = useMemo(() => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const kids = new Map<string | null, TreeNode[]>();
    for (const n of nodes) {
      const key = n.parentId && byId.has(n.parentId) ? n.parentId : null;
      kids.set(key, [...(kids.get(key) ?? []), n]);
    }
    return { kids, byId };
  }, [nodes]);
  const parentOf = (n: TreeNode) => (n.parentId && byId.has(n.parentId) ? n.parentId : null);

  /** True when `id` is `ancestor` or sits somewhere below it. */
  const isInside = (id: string, ancestor: string) => {
    for (let cur = byId.get(id); cur; cur = cur.parentId ? byId.get(cur.parentId) : undefined) if (cur.id === ancestor) return true;
    return false;
  };

  const finish = (target: TreeNode, where: Where) => {
    const id = dragging;
    setDragging(null);
    setDrop(null);
    if (!id || !onMove || isInside(target.id, id)) return;
    if (where === 'inside') {
      const siblings = (kids.get(target.id) ?? []).filter((n) => n.id !== id);
      onMove(id, target.id, siblings.length);
      toggle(target.id, true);
      return;
    }
    const parent = parentOf(target);
    const siblings = (kids.get(parent) ?? []).filter((n) => n.id !== id);
    const i = siblings.findIndex((n) => n.id === target.id) + (where === 'after' ? 1 : 0);
    const old = (kids.get(parent) ?? []).findIndex((n) => n.id === id);
    if (old !== -1 && byId.get(id) && parentOf(byId.get(id)!) === parent && old === i) return;
    onMove(id, parent, i);
  };

  const row = (n: TreeNode, depth: number): ReactNode => {
    const children = kids.get(n.id) ?? [];
    const leaf = n.canHaveChildren === false;
    const isOpen = open.has(n.id);
    const d = drop?.id === n.id ? drop.where : null;
    const over = (e: DragEvent) => {
      if (!dragging || isInside(n.id, dragging)) return;
      e.preventDefault();
      const r = e.currentTarget.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      const where: Where = leaf ? (y < 0.5 ? 'before' : 'after') : y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'inside';
      if (d !== where) setDrop({ id: n.id, where });
    };
    const el = (
      <div
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={children.length ? isOpen : undefined}
        aria-selected={selectedId === n.id}
        draggable={!!onMove}
        onDragStart={(e) => {
          setDragging(n.id);
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', n.title);
        }}
        onDragEnd={() => (setDragging(null), setDrop(null))}
        onDragOver={over}
        onDragLeave={() => d && setDrop(null)}
        onDrop={(e) => (e.preventDefault(), d && finish(n, d))}
        className={cn(
          'group relative flex h-7 items-center rounded-md pr-1 text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground',
          selectedId === n.id && 'bg-hover font-medium text-foreground',
          d === 'inside' && 'bg-signal-soft ring-1 ring-signal/40',
          dragging === n.id && 'opacity-50',
        )}
        style={{ paddingLeft: 4 + depth * 14 }}
      >
        {d === 'before' && <span className="pointer-events-none absolute inset-x-1 top-0 h-0.5 rounded bg-signal" />}
        {d === 'after' && <span className="pointer-events-none absolute inset-x-1 bottom-0 h-0.5 rounded bg-signal" />}
        <button
          type="button"
          tabIndex={-1}
          aria-label={isOpen ? 'Collapse' : 'Expand'}
          onClick={() => toggle(n.id)}
          className={cn('flex size-5 shrink-0 items-center justify-center rounded text-faint hover:bg-accent hover:text-foreground', !children.length && 'invisible')}
        >
          <ChevronRight className={cn('size-3.5 transition-transform', isOpen && 'rotate-90')} />
        </button>
        <button
          type="button"
          onClick={() => onSelect?.(n)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' && children.length && !isOpen) (e.preventDefault(), toggle(n.id, true));
            if (e.key === 'ArrowLeft' && isOpen) (e.preventDefault(), toggle(n.id, false));
          }}
          title={n.title || 'Untitled'}
          className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {n.icon}
          <span className={cn('truncate', !n.title && 'text-faint')}>{n.title || 'Untitled'}</span>
        </button>
        {actions && <span className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 has-[:focus-visible]:opacity-100 has-[[data-state=open]]:opacity-100">{actions(n)}</span>}
      </div>
    );
    return (
      <div key={n.id} role="none">
        {wrapRow ? wrapRow(n, el) : el}
        {isOpen && children.length > 0 && <div role="group">{children.map((c) => row(c, depth + 1))}</div>}
      </div>
    );
  };

  const top = kids.get(null) ?? [];
  if (!top.length) return <div className="px-2 py-1 text-[12px] text-faint">{emptyText}</div>;
  return (
    <div role="tree" className={cn('space-y-px', className)}>
      {top.map((n) => row(n, 0))}
    </div>
  );
}

/** Apply a Tree move to a flat, sibling-ordered node list (for local state and demos). */
export function moveNode<T extends TreeNode>(nodes: T[], id: string, parentId: string | null, index: number): T[] {
  const moving = nodes.find((n) => n.id === id);
  if (!moving) return nodes;
  const rest = nodes.filter((n) => n.id !== id);
  const siblings = rest.filter((n) => (n.parentId ?? null) === parentId);
  const moved = { ...moving, parentId };
  const anchor = siblings[index];
  if (anchor) {
    const at = rest.indexOf(anchor);
    return [...rest.slice(0, at), moved, ...rest.slice(at)];
  }
  const last = siblings.at(-1);
  const at = last ? rest.indexOf(last) + 1 : rest.length;
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

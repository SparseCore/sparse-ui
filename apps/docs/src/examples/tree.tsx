import { ArrowUpToLine, Copy, Database, FileCode, FileText, Folder, FolderOpen, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ActionContextMenu, ActionDropdown, type MenuAction } from '@/components/ui/action-menu';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { Tree, moveNode, type TreeNode } from '@/components/ui/tree';
import { useToast } from '@/components/ui/toast';

const PAGES: TreeNode[] = [
  { id: 'projects', parentId: null, title: 'Projects', icon: <Folder /> },
  { id: 'launch', parentId: 'projects', title: 'Launch plan', icon: <FileText /> },
  { id: 'press', parentId: 'launch', title: 'Press kit', icon: <FileText /> },
  { id: 'roadmap', parentId: 'projects', title: 'Roadmap', icon: <Database />, canHaveChildren: false },
  { id: 'meetings', parentId: null, title: 'Meetings', icon: <Folder /> },
  { id: 'review', parentId: 'meetings', title: 'Design review notes', icon: <FileText /> },
  { id: 'reading', parentId: null, title: 'Reading list', icon: <FileText /> },
  { id: 'long', parentId: null, title: 'Quarterly planning notes for the whole design and engineering team', icon: <FileText /> },
];

/** Tree
 * A sidebar of nested pages. The tree keeps the open rows itself; you keep the selection. */
export function Basic() {
  const [selected, setSelected] = useState<string | null>('launch');
  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      <Tree nodes={PAGES} selectedId={selected} onSelect={(n) => setSelected(n.id)} />
    </div>
  );
}

/** Drag to move
 * Drop on the top or bottom edge of a row to put it before or after, on the middle to put it inside. moveNode applies the move. */
export function DragToMove() {
  const [nodes, setNodes] = useState(PAGES);
  const [open, setOpen] = useState(new Set(['projects', 'meetings']));
  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      <Tree nodes={nodes} open={open} onOpenChange={setOpen} onMove={(id, parentId, index) => setNodes((all) => moveNode(all, id, parentId, index))} />
    </div>
  );
}

/** With actions
 * Hover buttons on the right of a row: a ⋯ menu and an add button. Delete asks first; "Move to top level" is the way without a drag. */
export function WithActions() {
  const toast = useToast();
  const confirm = useConfirm();
  const [nodes, setNodes] = useState(PAGES);
  const [open, setOpen] = useState(new Set(['projects']));
  const [selected, setSelected] = useState<string | null>(null);

  const add = (parent: TreeNode) => {
    const id = `page-${Date.now()}`;
    setNodes((all) => [...all, { id, parentId: parent.id, title: '', icon: <FileText /> }]);
    setOpen((o) => new Set(o).add(parent.id));
    setSelected(id);
  };
  const remove = async (n: TreeNode) => {
    const ok = await confirm({ title: `Delete "${n.title || 'Untitled'}"?`, body: 'Its sub-pages go to the trash too. You can restore them for 30 days.', action: 'Move to trash' });
    if (!ok) return;
    const gone = new Set([n.id]);
    for (const x of nodes) if (x.parentId && gone.has(x.parentId)) gone.add(x.id);
    setNodes((all) => all.filter((x) => !gone.has(x.id)));
  };
  const actionsFor = (n: TreeNode): MenuAction[] => [
    { label: 'Rename', icon: Pencil, run: () => toast(`Rename "${n.title}"`) },
    { label: 'Duplicate', icon: Copy, run: () => setNodes((all) => [...all, { ...n, id: `${n.id}-copy-${Date.now()}`, title: `${n.title} (copy)` }]) },
    { label: 'Move to top level', icon: ArrowUpToLine, disabled: n.parentId === null, run: () => setNodes((all) => moveNode(all, n.id, null, 0)) },
    { label: 'Delete', icon: Trash2, danger: true, run: () => void remove(n) },
  ];

  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      <Tree
        nodes={nodes}
        open={open}
        onOpenChange={setOpen}
        selectedId={selected}
        onSelect={(n) => setSelected(n.id)}
        onMove={(id, parentId, index) => setNodes((all) => moveNode(all, id, parentId, index))}
        actions={(n) => (
          <>
            <ActionDropdown
              actions={actionsFor(n)}
              label={`More for ${n.title || 'Untitled'}`}
              align="end"
              className="flex size-5 items-center justify-center rounded text-faint outline-none hover:bg-accent hover:text-foreground"
            >
              <MoreHorizontal className="size-3.5" />
            </ActionDropdown>
            {n.canHaveChildren !== false && (
              <button
                type="button"
                aria-label={`Add a page inside ${n.title || 'Untitled'}`}
                title="Add a page inside"
                onClick={() => add(n)}
                className="flex size-5 items-center justify-center rounded text-faint hover:bg-accent hover:text-foreground"
              >
                <Plus className="size-3.5" />
              </button>
            )}
          </>
        )}
      />
    </div>
  );
}

/** Right-click menu
 * wrapRow wraps each row in an ActionContextMenu, so a right-click offers the same actions as the ⋯ menu. */
export function RightClickMenu() {
  const toast = useToast();
  const actionsFor = (n: TreeNode): MenuAction[] => [
    { label: 'Open in new tab', icon: FolderOpen, run: () => toast(`Opened "${n.title}" in a new tab`) },
    { label: 'Copy link', icon: Copy, run: () => toast('Link copied') },
    { label: 'Rename', icon: Pencil, section: true, run: () => toast(`Rename "${n.title}"`) },
  ];
  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      <Tree nodes={PAGES} wrapRow={(n, row) => <ActionContextMenu actions={actionsFor(n)}>{row}</ActionContextMenu>} />
      <p className="px-2 pt-1.5 text-[11.5px] text-faint">Right-click a row.</p>
    </div>
  );
}

const FILES: TreeNode[] = [
  { id: 'src', parentId: null, title: 'src', icon: <Folder /> },
  { id: 'ui', parentId: 'src', title: 'components', icon: <Folder /> },
  { id: 'button', parentId: 'ui', title: 'button.tsx', icon: <FileCode />, canHaveChildren: false },
  { id: 'tree', parentId: 'ui', title: 'tree.tsx', icon: <FileCode />, canHaveChildren: false },
  { id: 'main', parentId: 'src', title: 'main.tsx', icon: <FileCode />, canHaveChildren: false },
  { id: 'readme', parentId: null, title: 'README.md', icon: <FileText />, canHaveChildren: false },
];

/** Files and folders
 * canHaveChildren: false makes a leaf: a file takes drops before and after it, never inside. */
export function LeafNodes() {
  const [nodes, setNodes] = useState(FILES);
  const [open, setOpen] = useState(new Set(['src', 'ui']));
  const [selected, setSelected] = useState<string | null>('tree');
  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      <Tree
        nodes={nodes}
        open={open}
        onOpenChange={setOpen}
        selectedId={selected}
        onSelect={(n) => setSelected(n.id)}
        onMove={(id, parentId, index) => setNodes((all) => moveNode(all, id, parentId, index))}
      />
    </div>
  );
}

/** Empty
 * With no nodes, show an Empty state with the next step instead of a blank panel. */
export function EmptyTree() {
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  return (
    <div className="w-64 rounded-lg border border-border bg-sidebar p-1.5">
      {nodes.length ? (
        <Tree nodes={nodes} />
      ) : (
        <Empty icon={FileText} title="No pages yet">
          <Button size="sm" className="mt-2" onClick={() => setNodes([{ id: 'first', parentId: null, title: 'Getting started', icon: <FileText /> }])}>
            <Plus /> New page
          </Button>
        </Empty>
      )}
    </div>
  );
}

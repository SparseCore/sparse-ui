import { Archive, Copy, FileText, Link2, MoreHorizontal, Pencil, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ActionContextMenu, ActionDropdown, type MenuAction } from '@/components/ui/action-menu';
import { buttonVariants } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

/** Action menu
 * One list of actions, shown as the row's "⋯" dropdown and as its right-click menu. Right-click the row. */
export function Basic() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    if (await confirm({ title: 'Delete "Launch plan"?', body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' }))
      toast('Moved to the trash');
  };
  const actions: MenuAction[] = [
    { label: 'Rename', icon: Pencil, run: () => toast('Rename') },
    { label: 'Duplicate', icon: Copy, run: () => toast('Duplicated "Launch plan"') },
    { label: 'Delete', icon: Trash2, danger: true, run: remove },
  ];
  return (
    <ActionContextMenu actions={actions}>
      <div className="group flex h-8 w-full max-w-sm items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
        <FileText className="size-3.5 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">Launch plan</span>
        <ActionDropdown actions={actions} label="More" align="end" className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100')}>
          <MoreHorizontal />
        </ActionDropdown>
      </div>
    </ActionContextMenu>
  );
}

interface Doc {
  id: string;
  title: string;
  starred: boolean;
}

const DOCS: Doc[] = [
  { id: 'd1', title: 'Lease agreement', starred: true },
  { id: 'd2', title: 'Car insurance', starred: false },
  { id: 'd3', title: 'Passport scan', starred: false },
];

/** In a list
 * Build the actions per row from its record, so labels follow its state. The delete asks first. */
export function List() {
  const [docs, setDocs] = useState(DOCS);
  const confirm = useConfirm();
  const toast = useToast();
  const actionsFor = (d: Doc): MenuAction[] => [
    { label: d.starred ? 'Remove from favourites' : 'Add to favourites', icon: Star, run: () => setDocs((all) => all.map((x) => (x.id === d.id ? { ...x, starred: !x.starred } : x))) },
    { label: 'Copy link', icon: Link2, run: () => toast('Link copied') },
    {
      label: 'Delete',
      icon: Trash2,
      danger: true,
      run: async () => {
        if (!(await confirm({ title: `Delete "${d.title}"?`, body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' }))) return;
        setDocs((all) => all.filter((x) => x.id !== d.id));
      },
    },
  ];
  if (docs.length === 0) return <Empty icon={FileText} title="No documents">Add a document to see its actions here.</Empty>;
  return (
    <div className="w-full max-w-sm">
      {docs.map((d) => (
        <ActionContextMenu key={d.id} actions={actionsFor(d)}>
          <div className="group flex h-8 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
            <FileText className="size-3.5 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{d.title}</span>
            {d.starred && <Star className="size-3.5 fill-current text-amber" />}
            <ActionDropdown actions={actionsFor(d)} label={`More for ${d.title}`} align="end" className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100')}>
              <MoreHorizontal />
            </ActionDropdown>
          </div>
        </ActionContextMenu>
      ))}
    </div>
  );
}

/** Sections and disabled
 * Set section for a line above an item, and disabled to keep an item in place when it does not apply. */
export function Sections() {
  const confirm = useConfirm();
  const toast = useToast();
  const actions: MenuAction[] = [
    { label: 'Rename', icon: Pencil, run: () => toast('Rename') },
    { label: 'Duplicate', icon: Copy, run: () => toast('Duplicated') },
    { label: 'Copy link', icon: Link2, section: true, run: () => toast('Link copied') },
    { label: 'Archive', icon: Archive, disabled: true, run: () => {} },
    {
      label: 'Delete',
      icon: Trash2,
      danger: true,
      run: async () => {
        if (await confirm({ title: 'Delete "Team offsite"?', body: 'It goes to the trash, with its sub-pages.', action: 'Move to trash' })) toast('Moved to the trash');
      },
    },
  ];
  return (
    <ActionDropdown actions={actions} label="Page actions" className={buttonVariants({ variant: 'default' })}>
      <MoreHorizontal /> Page actions
    </ActionDropdown>
  );
}

/** Right-click only
 * An area such as a canvas or a card grid, where a "⋯" button has no place. Right-click the box. */
export function ContextOnly() {
  const toast = useToast();
  const actions: MenuAction[] = [
    { label: 'Paste', icon: Copy, run: () => toast('Pasted') },
    { label: 'New note', icon: FileText, run: () => toast('New note') },
  ];
  return (
    <ActionContextMenu actions={actions}>
      <div className="flex h-32 w-full max-w-sm items-center justify-center rounded-lg border border-dashed border-border text-[12.5px] text-faint">Right-click here</div>
    </ActionContextMenu>
  );
}

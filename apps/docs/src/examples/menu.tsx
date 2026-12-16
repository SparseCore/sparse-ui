import { ArrowDownUp, Copy, Eye, Folder, FolderInput, Link2, MoreHorizontal, Pencil, Redo2, Scissors, Share2, Star, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Menu, MenuCheckItem, MenuItem, MenuLabel, MenuSeparator, MenuSub } from '@/components/ui/menu';
import { useToast } from '@/components/ui/toast';
import { modKey } from '@/lib/utils';

/** Menu
 * The "⋯" menu of a record. Icons on the left, the delete last and red, and it asks first. */
export function Basic() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    if (await confirm({ title: 'Delete "Launch plan"?', body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' }))
      toast('Moved to the trash');
  };
  return (
    <Menu
      trigger={
        <Button variant="ghost" size="icon" aria-label="More">
          <MoreHorizontal />
        </Button>
      }
    >
      <MenuItem icon={<Pencil />} onSelect={() => toast('Rename')}>
        Rename
      </MenuItem>
      <MenuItem icon={<Copy />} onSelect={() => toast('Duplicated "Launch plan"')}>
        Duplicate
      </MenuItem>
      <MenuItem icon={<Link2 />} onSelect={() => toast('Link copied')}>
        Copy link
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Trash2 />} danger onSelect={remove}>
        Delete
      </MenuItem>
    </Menu>
  );
}

/** With shortcuts
 * Show the key on the right of each item that has one, so the menu teaches it. */
export function Shortcuts() {
  const toast = useToast();
  return (
    <Menu trigger={<Button>Edit</Button>}>
      <MenuItem icon={<Undo2 />} shortcut={`${modKey}+Z`} onSelect={() => toast('Undone')}>
        Undo
      </MenuItem>
      <MenuItem icon={<Redo2 />} shortcut={`${modKey}+Shift+Z`} disabled>
        Redo
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Scissors />} shortcut={`${modKey}+X`}>
        Cut
      </MenuItem>
      <MenuItem icon={<Copy />} shortcut={`${modKey}+C`}>
        Copy
      </MenuItem>
      <MenuItem icon={<Pencil />} shortcut="F2">
        Rename
      </MenuItem>
    </Menu>
  );
}

/** Check items
 * Settings that toggle in place. The menu stays open, so several can change in one go. */
export function CheckItems() {
  const [show, setShow] = useState({ completed: true, subtasks: false, dates: true });
  return (
    <Menu
      trigger={
        <Button>
          <Eye /> View
        </Button>
      }
    >
      <MenuLabel>Show</MenuLabel>
      <MenuCheckItem checked={show.completed} onCheckedChange={(v) => setShow({ ...show, completed: v })}>
        Completed tasks
      </MenuCheckItem>
      <MenuCheckItem checked={show.subtasks} onCheckedChange={(v) => setShow({ ...show, subtasks: v })}>
        Subtasks
      </MenuCheckItem>
      <MenuCheckItem checked={show.dates} onCheckedChange={(v) => setShow({ ...show, dates: v })}>
        Due dates
      </MenuCheckItem>
    </Menu>
  );
}

const SORTS = ['Last edited', 'Created', 'Title', 'Due date'];

/** One of several
 * A sort order: check items where picking one clears the others. The trigger names the current choice. */
export function SortBy() {
  const [sort, setSort] = useState('Last edited');
  return (
    <Menu
      trigger={
        <Button variant="ghost">
          <ArrowDownUp /> {sort}
        </Button>
      }
    >
      <MenuLabel>Sort by</MenuLabel>
      {SORTS.map((s) => (
        <MenuCheckItem key={s} checked={sort === s} onCheckedChange={() => setSort(s)}>
          {s}
        </MenuCheckItem>
      ))}
    </Menu>
  );
}

const FOLDERS = ['Personal', 'Work', 'Travel', 'Archive'];

/** Submenu
 * Group a choice that has its own list, such as a destination, under one item. */
export function Submenu() {
  const toast = useToast();
  return (
    <Menu
      trigger={
        <Button>
          <MoreHorizontal /> Actions
        </Button>
      }
    >
      <MenuItem icon={<Star />}>Add to favourites</MenuItem>
      <MenuSub icon={<FolderInput />} label="Move to">
        {FOLDERS.map((f) => (
          <MenuItem key={f} icon={<Folder />} onSelect={() => toast(`Moved to ${f}`)}>
            {f}
          </MenuItem>
        ))}
      </MenuSub>
      <MenuSub icon={<Share2 />} label="Share">
        <MenuItem icon={<Link2 />} onSelect={() => toast('Link copied')}>
          Copy link
        </MenuItem>
        <MenuItem onSelect={() => toast('Shared with the workspace')}>With the workspace</MenuItem>
      </MenuSub>
    </Menu>
  );
}

/** Groups
 * Labels split a long menu into sections, separators between them. */
export function Groups() {
  return (
    <Menu
      trigger={
        <Button variant="ghost" size="icon" aria-label="Page options">
          <MoreHorizontal />
        </Button>
      }
    >
      <MenuLabel>Page</MenuLabel>
      <MenuItem icon={<Pencil />}>Rename</MenuItem>
      <MenuItem icon={<Copy />}>Duplicate</MenuItem>
      <MenuSeparator />
      <MenuLabel>Share</MenuLabel>
      <MenuItem icon={<Link2 />}>Copy link</MenuItem>
      <MenuItem icon={<Share2 />} disabled>
        Publish to web
      </MenuItem>
    </Menu>
  );
}

/** Alignment and side
 * align="end" for a trigger at the right edge of a row; side="top" for a trigger near the bottom of the screen. */
export function Placement() {
  const items = (
    <>
      <MenuItem icon={<Pencil />}>Rename</MenuItem>
      <MenuItem icon={<Copy />}>Duplicate</MenuItem>
    </>
  );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Menu trigger={<Button>Start</Button>}>{items}</Menu>
      <Menu align="center" trigger={<Button>Center</Button>}>
        {items}
      </Menu>
      <Menu align="end" trigger={<Button>End</Button>}>
        {items}
      </Menu>
      <Menu side="top" trigger={<Button>Top</Button>}>
        {items}
      </Menu>
      <Menu side="right" trigger={<Button>Right</Button>}>
        {items}
      </Menu>
    </div>
  );
}

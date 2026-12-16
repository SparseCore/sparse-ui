import { Archive, Copy, FileText, FolderInput, Grid3x3, Link, Magnet, MoreHorizontal, Pencil, Ruler, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { ContextMenu, ContextMenuCheckItem, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuSub } from '@/components/ui/context-menu';
import { Empty } from '@/components/ui/empty';
import { Menu, MenuItem, MenuSeparator } from '@/components/ui/menu';
import { useToast } from '@/components/ui/toast';

/** Context menu
 * Right-click the box. Wrap the thing the menu belongs to. */
export function Basic() {
  const toast = useToast();
  return (
    <ContextMenu
      content={
        <>
          <ContextMenuItem icon={<Copy />} onSelect={() => toast('Copied')}>
            Copy
          </ContextMenuItem>
          <ContextMenuItem icon={<Link />} onSelect={() => toast('Link copied')}>
            Copy link
          </ContextMenuItem>
          <ContextMenuItem icon={<Star />} onSelect={() => toast('Added to favourites')}>
            Add to favourites
          </ContextMenuItem>
        </>
      }
    >
      <div className="flex h-28 w-72 items-center justify-center rounded-lg border border-dashed border-border text-[13px] text-muted-foreground">Right-click here</div>
    </ContextMenu>
  );
}

/** Label, shortcuts and danger
 * A faint label names the thing; shortcuts sit on the right; delete is red, last, and asks first. */
export function Shortcuts() {
  const toast = useToast();
  const confirm = useConfirm();
  const remove = async () => {
    if (await confirm({ title: 'Delete "Roadmap 2031"?', body: 'The page and its 4 sub-pages go to the trash for 30 days.', action: 'Delete page' })) toast('Deleted "Roadmap 2031"');
  };
  return (
    <ContextMenu
      content={
        <>
          <ContextMenuLabel>Roadmap 2031</ContextMenuLabel>
          <ContextMenuItem icon={<Pencil />} shortcut="F2" onSelect={() => toast('Rename')}>
            Rename
          </ContextMenuItem>
          <ContextMenuItem icon={<Copy />} shortcut="Ctrl D" onSelect={() => toast('Duplicated "Roadmap 2031"')}>
            Duplicate
          </ContextMenuItem>
          <ContextMenuItem icon={<Archive />} disabled>
            Archive
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem icon={<Trash2 />} shortcut="Del" danger onSelect={() => void remove()}>
            Delete
          </ContextMenuItem>
        </>
      }
    >
      <div className="flex h-8 w-72 items-center gap-2 rounded-md border border-border px-2 text-[13px]">
        <FileText className="size-4 text-muted-foreground" />
        Roadmap 2031
      </div>
    </ContextMenu>
  );
}

/** Submenu
 * A "Move to" list opens to the side. */
export function Submenu() {
  const toast = useToast();
  const [folder, setFolder] = useState('Inbox');
  return (
    <ContextMenu
      content={
        <ContextMenuSub icon={<FolderInput />} label="Move to">
          {['Inbox', 'Projects', 'Archive', 'Personal'].map((f) => (
            <ContextMenuItem key={f} disabled={f === folder} onSelect={() => (setFolder(f), toast(`Moved to ${f}`))}>
              {f}
            </ContextMenuItem>
          ))}
        </ContextMenuSub>
      }
    >
      <div className="flex h-8 w-72 items-center gap-2 rounded-md border border-border px-2 text-[13px]">
        <FileText className="size-4 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">Invoice March.pdf</span>
        <span className="text-[11.5px] text-faint">{folder}</span>
      </div>
    </ContextMenu>
  );
}

/** Check items
 * Settings that toggle in place. The menu stays open so several can change. */
export function CheckItems() {
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(false);
  const [rulers, setRulers] = useState(false);
  return (
    <ContextMenu
      content={
        <>
          <ContextMenuLabel>Canvas</ContextMenuLabel>
          <ContextMenuCheckItem icon={<Grid3x3 />} checked={grid} onCheckedChange={setGrid}>
            Show grid
          </ContextMenuCheckItem>
          <ContextMenuCheckItem icon={<Magnet />} checked={snap} onCheckedChange={setSnap}>
            Snap to grid
          </ContextMenuCheckItem>
          <ContextMenuCheckItem icon={<Ruler />} checked={rulers} onCheckedChange={setRulers}>
            Rulers
          </ContextMenuCheckItem>
        </>
      }
    >
      <div className="flex h-28 w-72 flex-col items-center justify-center gap-1 rounded-lg border border-border bg-muted text-[12px] text-muted-foreground">
        <span>Right-click the canvas</span>
        <span className="text-[11.5px] text-faint">
          Grid {grid ? 'on' : 'off'} · snap {snap ? 'on' : 'off'} · rulers {rulers ? 'on' : 'off'}
        </span>
      </div>
    </ContextMenu>
  );
}

const FILES = ['Q4 budget.xlsx', 'Brand guide.pdf', 'Team photo.jpg'];

/** With a visible menu
 * Right-click is invisible: offer the same actions in a ⋯ button on the row. */
export function WithMenuButton() {
  const toast = useToast();
  const confirm = useConfirm();
  const [files, setFiles] = useState(FILES);
  const remove = async (f: string) => {
    if (await confirm({ title: `Delete "${f}"?`, body: 'The file goes to the trash for 30 days.', action: 'Delete file' })) setFiles((all) => all.filter((x) => x !== f));
  };
  const rename = (f: string) => toast(`Rename ${f}`);
  const duplicate = (f: string) => toast(`Duplicated ${f}`);
  if (!files.length)
    return (
      <div className="w-80 rounded-md border border-border">
        <Empty icon={FileText} title="No files">
          <Button size="sm" onClick={() => setFiles(FILES)}>
            Restore the examples
          </Button>
        </Empty>
      </div>
    );
  return (
    <div className="w-80 divide-y divide-border rounded-md border border-border">
      {files.map((f) => (
        <ContextMenu
          key={f}
          content={
            <>
              <ContextMenuItem icon={<Pencil />} onSelect={() => rename(f)}>
                Rename
              </ContextMenuItem>
              <ContextMenuItem icon={<Copy />} onSelect={() => duplicate(f)}>
                Duplicate
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<Trash2 />} danger onSelect={() => void remove(f)}>
                Delete
              </ContextMenuItem>
            </>
          }
        >
          <div className="group flex h-8 items-center gap-2 px-2 text-[13px] hover:bg-hover">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{f}</span>
            <Menu
              align="end"
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${f}`} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                  <MoreHorizontal />
                </Button>
              }
            >
              <MenuItem icon={<Pencil />} onSelect={() => rename(f)}>
                Rename
              </MenuItem>
              <MenuItem icon={<Copy />} onSelect={() => duplicate(f)}>
                Duplicate
              </MenuItem>
              <MenuSeparator />
              <MenuItem icon={<Trash2 />} danger onSelect={() => void remove(f)}>
                Delete
              </MenuItem>
            </Menu>
          </div>
        </ContextMenu>
      ))}
    </div>
  );
}

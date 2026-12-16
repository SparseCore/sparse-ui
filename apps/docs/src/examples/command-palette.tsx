import { Command } from 'cmdk';
import { Archive, Bot, Clock, Copy, FileText, FolderOpen, Link2, Moon, Pencil, Plus, Search, Settings, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CommandPalette, paletteGroupClass, paletteItemClass, type PaletteCommand } from '@/components/ui/command-palette';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { Kbd } from '@/components/ui/kbd';
import { useToast } from '@/components/ui/toast';
import { cn, modKey } from '@/lib/utils';

/** Basic
 * A list of commands with icons. Render the palette once near the app root; it binds Ctrl/⌘K itself. */
export function Basic() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const commands: PaletteCommand[] = [
    { id: 'new-page', keywords: 'create add document', label: 'New page', icon: Plus, run: () => toast('Page created') },
    { id: 'upload', keywords: 'import files add', label: 'Upload files', icon: Upload, run: () => toast('Choose files to upload') },
    { id: 'ask-ai', keywords: 'assistant chat question', label: 'Ask AI', icon: Bot, run: () => toast('Assistant opened') },
    { id: 'settings', keywords: 'preferences options account', label: 'Settings', icon: Settings, run: () => toast('Settings opened') },
  ];
  return (
    <div className="flex items-center gap-2">
      <Button onClick={() => setOpen(true)}>
        <Search /> Open palette
      </Button>
      <span className="flex items-center gap-1 text-[11.5px] text-faint">
        or <Kbd>{modKey}</Kbd>
        <Kbd>K</Kbd> in your app
      </span>
      {open && <CommandPalette open={open} setOpen={setOpen} commands={commands} />}
    </div>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="ml-auto flex items-center gap-0.5">
      {keys.map((k) => (
        <Kbd key={k}>{k}</Kbd>
      ))}
    </span>
  );
}

/** With shortcuts
 * label takes any node: show the key that runs the command without the palette, so people learn it. */
export function WithShortcuts() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const commands: PaletteCommand[] = [
    {
      id: 'new-page',
      keywords: 'new page create add',
      label: (
        <>
          New page <Keys keys={[modKey, 'N']} />
        </>
      ),
      icon: Plus,
      run: () => toast('Page created'),
    },
    {
      id: 'copy-link',
      keywords: 'copy link share url',
      label: (
        <>
          Copy link <Keys keys={[modKey, 'L']} />
        </>
      ),
      icon: Link2,
      run: () => toast('Link copied'),
    },
    {
      id: 'theme',
      keywords: 'toggle dark mode theme light',
      label: (
        <>
          Toggle dark mode <Keys keys={[modKey, 'Shift', 'D']} />
        </>
      ),
      icon: Moon,
      run: () => toast('Theme changed'),
    },
    {
      id: 'settings',
      keywords: 'settings preferences',
      label: (
        <>
          Settings <Keys keys={[modKey, ',']} />
        </>
      ),
      icon: Settings,
      run: () => toast('Settings opened'),
    },
  ];
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open palette</Button>
      {open && <CommandPalette open={open} setOpen={setOpen} commands={commands} />}
    </>
  );
}

interface Page {
  id: string;
  title: string;
  space: string;
}

const PAGES: Page[] = [
  { id: 'p1', title: 'Q3 launch plan', space: 'Marketing' },
  { id: 'p2', title: 'Onboarding checklist', space: 'People' },
  { id: 'p3', title: 'Pricing experiments', space: 'Growth' },
  { id: 'p4', title: 'Incident review 14 Nov', space: 'Engineering' },
  { id: 'p5', title: 'Brand guidelines', space: 'Design' },
  { id: 'p6', title: 'Hiring plan 2027', space: 'People' },
];

/** Search records
 * results renders your own groups above the commands: recent pages while the query is empty, matches once the user types. */
export function SearchRecords() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const openPage = (p: Page) => {
    setOpen(false);
    toast(`Opened "${p.title}"`);
  };
  const commands: PaletteCommand[] = [{ id: 'new-page', keywords: 'new page create add', label: 'New page', icon: Plus, run: () => toast('Page created') }];
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Search /> Search pages
      </Button>
      {open && (
        <CommandPalette
          open={open}
          setOpen={setOpen}
          commands={commands}
          results={(q) => {
            const query = q.trim().toLowerCase();
            const hits = query ? PAGES.filter((p) => `${p.title} ${p.space}`.toLowerCase().includes(query)) : PAGES.slice(0, 3);
            if (!hits.length) return null;
            return (
              <Command.Group heading={query ? 'Pages' : 'Recent'} className={paletteGroupClass}>
                {hits.map((p) => (
                  <Command.Item key={p.id} value={p.id} onSelect={() => openPage(p)} className={paletteItemClass}>
                    {query ? <FileText /> : <Clock />}
                    <span className="min-w-0 flex-1 truncate">{p.title}</span>
                    <span className="text-[11.5px] text-faint">{p.space}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            );
          }}
        />
      )}
    </>
  );
}

/** Commands for the selection
 * Build the list from what is selected, so the palette acts on it. A delete still asks first. */
export function ForSelection() {
  const [open, setOpen] = useState(false);
  const [pages, setPages] = useState(PAGES.slice(0, 4));
  const [selected, setSelected] = useState(PAGES[0]!.id);
  const toast = useToast();
  const confirm = useConfirm();
  const page = pages.find((p) => p.id === selected);
  const commands: PaletteCommand[] = page
    ? [
        { id: 'rename', keywords: 'rename title edit', label: `Rename "${page.title}"`, icon: Pencil, run: () => toast('Rename started') },
        { id: 'duplicate', keywords: 'duplicate copy', label: 'Duplicate', icon: Copy, run: () => toast(`Duplicated "${page.title}"`) },
        { id: 'move', keywords: 'move space folder', label: 'Move to another space', icon: FolderOpen, run: () => toast('Pick a space') },
        { id: 'archive', keywords: 'archive hide', label: 'Archive', icon: Archive, run: () => toast(`Archived "${page.title}"`) },
        {
          id: 'delete',
          keywords: 'delete remove trash',
          label: 'Move to trash',
          icon: Trash2,
          run: async () => {
            if (!(await confirm({ title: `Delete "${page.title}"?`, body: 'It moves to the trash for 30 days.', action: 'Move to trash' }))) return;
            setPages((all) => all.filter((p) => p.id !== page.id));
            toast(`Moved "${page.title}" to the trash`);
          },
        },
      ]
    : [];
  return (
    <div className="flex max-w-md flex-col gap-2">
      <div className="rounded-lg border border-border bg-background p-1">
        {pages.length === 0 ? (
          <Empty icon={FileText} title="No pages left">
            Create a page from the sidebar.
          </Empty>
        ) : (
          pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              className={cn('flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] hover:bg-hover', p.id === selected && 'bg-signal-soft hover:bg-signal-soft')}
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{p.title}</span>
              <span className="text-[11.5px] text-faint">{p.space}</span>
            </button>
          ))
        )}
      </div>
      <div>
        <Button disabled={!page} onClick={() => setOpen(true)}>
          Actions for selection
        </Button>
      </div>
      {open && <CommandPalette open={open} setOpen={setOpen} commands={commands} />}
    </div>
  );
}

/** Search field trigger
 * A field-shaped button in a header that opens the palette, with the shortcut on its right. */
export function SearchTrigger() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const commands: PaletteCommand[] = [
    { id: 'new-page', keywords: 'new page create add', label: 'New page', icon: Plus, run: () => toast('Page created') },
    { id: 'ask-ai', keywords: 'ask ai assistant', label: 'Ask AI', icon: Bot, run: () => toast('Assistant opened') },
  ];
  return (
    <div className="flex h-12 items-center gap-3 rounded-lg border border-border bg-background px-4">
      <span className="font-heading text-[14px] font-bold">Pages</span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ml-auto flex h-8 w-64 items-center gap-2 rounded-md border border-border bg-card px-2 text-[13px] text-faint shadow-xs hover:text-muted-foreground"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search</span>
        <Kbd>{modKey}</Kbd>
        <Kbd>K</Kbd>
      </button>
      {open && <CommandPalette open={open} setOpen={setOpen} commands={commands} />}
    </div>
  );
}

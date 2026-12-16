import { Copy, Database, FileText, Folder, FolderInput, MoreHorizontal, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { ActionContextMenu, ActionDropdown, type MenuAction } from '@/components/ui/action-menu';
import { DropZone, FileDrop, MB } from '@/components/ui/drop-zone';
import { SortableList } from '@/components/ui/sortable-list';
import { Tree, moveNode, type TreeNode } from '@/components/ui/tree';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Combobox, type ComboOption } from '@/components/ui/combobox';
import { useConfirm } from '@/components/ui/confirm';
import { ContextMenu, ContextMenuCheckItem, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuSub } from '@/components/ui/context-menu';
import { Editor, type EditorHandle, type PageLink } from '@/components/ui/editor';
import { MarkdownView } from '@/components/ui/markdown-view';
import { PdfViewer } from '@/components/ui/pdf-viewer';
import { Tabs } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

/* Demos for the app-level components added after the Quire ports. */

const PAGES: PageLink[] = [
  { id: 'p1', title: 'Launch plan', detail: 'Projects' },
  { id: 'p2', title: 'Design review notes', detail: 'Meetings' },
  { id: 'p3', title: 'Release checklist', detail: 'Docs' },
  { id: 'p4', title: 'Lisbon trip', detail: 'Personal' },
];

const KNOWN = new Set(PAGES.map((p) => p.title.toLowerCase()));

const SAMPLE = `# Launch plan

Ship **sparse-ui 0.2** with the editor, *combobox* and drag-and-drop. See [[page:p3|Release checklist]] and [[Design review notes]].

- [x] Port the editor @2026-12-14 #docs
- [ ] Record the demo video @2026-12-18 !high
- [ ] Write the release notes

{% callout type="tip" title="Try it" %}
Click into this callout to edit its source. Type **/** on an empty line for blocks, or select text for the format bar.
{% /callout %}

{% grid %}
{% column %}
**Before** — copy files by hand, ==guess the props==.
{% /column %}
{% column %}
**After** — \`sparse-ui add editor\`, read \`docs editor\`.
{% /column %}
{% /grid %}

\`\`\`ts
export function greet(name: string): string {
  return \`Hello, \${name}\`; // a template string
}
\`\`\`

\`\`\`svg width=240
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60"><rect width="240" height="60" rx="10" fill="#e8590c"/><text x="120" y="37" font-family="monospace" font-size="18" fill="#fff" text-anchor="middle">sparse-ui</text></svg>
\`\`\`

> A quote: dense, calm, exact.

| Item | Owner |
| --- | --- |
| Editor | Mara |
| Combobox | Ivo |
`;

function EditorDemo() {
  const [text, setText] = useState(SAMPLE);
  const [mode, setMode] = useState('edit');
  const ref = useRef<EditorHandle>(null);
  const toast = useToast();
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Tabs
          variant="segmented"
          value={mode}
          onValueChange={setMode}
          items={[
            { value: 'edit', label: 'Editor' },
            { value: 'view', label: 'MarkdownView' },
          ]}
        />
        <span className="text-[12px] text-faint">{text.length.toLocaleString()} characters</span>
        <Button className="ml-auto" size="sm" onClick={() => (setText(SAMPLE), ref.current?.setValue(SAMPLE))}>
          Reset text
        </Button>
      </div>
      <div className="h-[560px] overflow-auto rounded-md border border-border bg-background px-8 py-6">
        {mode === 'edit' ? (
          <Editor
            ref={ref}
            value={text}
            onChange={setText}
            placeholder="Type / for blocks"
            knownTitles={KNOWN}
            searchPages={async (q) => PAGES.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))}
            onCreatePage={async (title) => ({ id: `p${Date.now()}`, title: title || 'Untitled' })}
            onOpenLink={(kind, id) => toast(`Open ${kind} "${PAGES.find((p) => p.id === id)?.title ?? id}"`)}
            onFiles={async (files) => files.map((f) => `[[file:${encodeURIComponent(f.name)}|${f.name}]]`).join(' ')}
          />
        ) : (
          <MarkdownView source={text} onOpenLink={(kind, id) => toast(`Open ${kind} "${PAGES.find((p) => p.id === id)?.title ?? id}"`)} />
        )}
      </div>
    </div>
  );
}

const PEOPLE: ComboOption[] = [
  { value: 'mara', label: 'Mara Quist', detail: 'Design', group: 'Team' },
  { value: 'ivo', label: 'Ivo Brandt', detail: 'Engineering', group: 'Team' },
  { value: 'lena', label: 'Lena Okafor', detail: 'Engineering', group: 'Team' },
  { value: 'sam', label: 'Sam Reyes', detail: 'Support', group: 'Team' },
  { value: 'ana', label: 'Ana Lund', detail: 'Client', group: 'Guests', keywords: ['acme'] },
  { value: 'tom', label: 'Tom Hale', detail: 'Client', group: 'Guests', keywords: ['acme'] },
  { value: 'old', label: 'Former member', group: 'Guests', disabled: true },
];

function ComboboxDemo() {
  const [owner, setOwner] = useState<string | null>('mara');
  const [tags, setTags] = useState<ComboOption[]>([
    { value: 'design', label: 'design' },
    { value: 'launch', label: 'launch' },
    { value: 'research', label: 'research' },
    { value: 'bug', label: 'bug' },
  ]);
  const [chosen, setChosen] = useState<string[]>(['design', 'launch']);
  return (
    <div className="grid max-w-md gap-4">
      <label className="grid gap-1.5">
        <span className="text-[12px] text-muted-foreground">Owner · one value</span>
        <Combobox options={PEOPLE} value={owner} onChange={setOwner} placeholder="Choose an owner" searchPlaceholder="Search people" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[12px] text-muted-foreground">Tags · several values, type a new one to create it</span>
        <Combobox
          multiple
          options={tags}
          value={chosen}
          onChange={setChosen}
          placeholder="Add tags"
          searchPlaceholder="Find or create a tag"
          onCreate={(q) => {
            const t = { value: q.toLowerCase(), label: q.toLowerCase() };
            setTags((all) => [...all, t]);
            return t;
          }}
        />
      </label>
    </div>
  );
}

const FILES = ['Lease agreement.pdf', 'Q4 budget.xlsx', 'Launch notes.md'];

function PdfViewerDemo() {
  return <PdfViewer src="/sample.pdf" fileName="Sample invoice.pdf" className="h-[520px]" />;
}

function ContextMenuDemo() {
  const toast = useToast();
  const confirm = useConfirm();
  const [starred, setStarred] = useState<Set<string>>(new Set(['Q4 budget.xlsx']));
  return (
    <div className="max-w-md">
      <p className="mb-2 text-[12px] text-muted-foreground">Right-click a file.</p>
      <div className="rounded-md border border-border">
        {FILES.map((f) => (
          <ContextMenu
            key={f}
            content={
              <>
                <ContextMenuLabel>{f}</ContextMenuLabel>
                <ContextMenuItem icon={<Pencil />} shortcut="F2" onSelect={() => toast(`Rename ${f}`)}>
                  Rename
                </ContextMenuItem>
                <ContextMenuItem icon={<Copy />} shortcut="Ctrl D" onSelect={() => toast(`Duplicated ${f}`)}>
                  Duplicate
                </ContextMenuItem>
                <ContextMenuSub icon={<FolderInput />} label="Move to">
                  {['Projects', 'Archive', 'Personal'].map((d) => (
                    <ContextMenuItem key={d} onSelect={() => toast(`Moved to ${d}`)}>
                      {d}
                    </ContextMenuItem>
                  ))}
                </ContextMenuSub>
                <ContextMenuCheckItem icon={<Star />} checked={starred.has(f)} onCheckedChange={(v) => setStarred((s) => { const n = new Set(s); if (v) n.add(f); else n.delete(f); return n; })}>
                  Starred
                </ContextMenuCheckItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  icon={<Trash2 />}
                  danger
                  onSelect={async () => {
                    if (await confirm({ title: `Delete "${f}"?`, body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' })) toast('Moved to the trash');
                  }}
                >
                  Delete
                </ContextMenuItem>
              </>
            }
          >
            <div className="flex h-8 cursor-default items-center gap-2 border-b border-border px-3 text-[13px] last:border-b-0 hover:bg-hover data-[state=open]:bg-hover">
              <FileText className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{f}</span>
              {starred.has(f) && <Star className="size-3.5 fill-amber text-amber" />}
            </div>
          </ContextMenu>
        ))}
      </div>
    </div>
  );
}

function SortableDemo() {
  const [steps, setSteps] = useState([
    { id: 's1', title: 'Write the brief', owner: 'Mara' },
    { id: 's2', title: 'Sketch two directions', owner: 'Ivo' },
    { id: 's3', title: 'Review with the team', owner: 'Lena' },
    { id: 's4', title: 'Build the first slice', owner: 'Ivo' },
    { id: 's5', title: 'Ship it', owner: 'Sam' },
  ]);
  return (
    <div className="max-w-md">
      <p className="mb-2 text-[12px] text-muted-foreground">Drag a grip, or focus it and press ↑ / ↓.</p>
      <SortableList
        items={steps}
        getId={(s) => s.id}
        onReorder={setSteps}
        handleLabel={(s) => `Move ${s.title}`}
        itemClassName="border-b border-border px-1 last:border-b-0"
        className="rounded-md border border-border"
        renderItem={(s, i) => (
          <div className="flex h-8 items-center gap-2">
            <span className="w-4 text-right font-mono text-[11.5px] text-faint">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate">{s.title}</span>
            <span className="text-[12px] text-faint">{s.owner}</span>
          </div>
        )}
      />
    </div>
  );
}

type Node = TreeNode & { kind: 'folder' | 'page' | 'database' };
const ICON = { folder: <Folder />, page: <FileText />, database: <Database /> };
const START: Node[] = [
  { id: 'n1', parentId: null, title: 'Projects', kind: 'folder' },
  { id: 'n2', parentId: 'n1', title: 'Launch plan', kind: 'page' },
  { id: 'n3', parentId: 'n2', title: 'Press kit', kind: 'page' },
  { id: 'n4', parentId: 'n1', title: 'Roadmap', kind: 'database' },
  { id: 'n5', parentId: null, title: 'Meetings', kind: 'folder' },
  { id: 'n6', parentId: 'n5', title: 'Design review notes', kind: 'page' },
  { id: 'n7', parentId: null, title: 'Reading list', kind: 'page' },
  { id: 'n8', parentId: null, title: 'A page with a very long title that does not fit the sidebar', kind: 'page' },
];

function TreeDemo() {
  const toast = useToast();
  const confirm = useConfirm();
  const [nodes, setNodes] = useState<Node[]>(START);
  const [open, setOpen] = useState(new Set(['n1', 'n2']));
  const [sel, setSel] = useState<string | null>('n2');
  const view = nodes.map((n) => ({ ...n, icon: ICON[n.kind], canHaveChildren: n.kind !== 'database' }));
  const actionsFor = (n: TreeNode): MenuAction[] => [
    { label: 'Rename', icon: Pencil, run: () => toast(`Rename ${n.title}`) },
    { label: 'Duplicate', icon: Copy, run: () => toast(`Duplicated ${n.title}`) },
    {
      label: 'Delete',
      icon: Trash2,
      danger: true,
      run: async () => {
        if (await confirm({ title: `Delete "${n.title}"?`, body: 'Its sub-pages go to the trash too.', action: 'Move to trash' })) setNodes((all) => all.filter((x) => x.id !== n.id && x.parentId !== n.id));
      },
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-[260px_1fr]">
      <div className="rounded-md border border-border bg-sidebar p-1.5">
        <Tree
          nodes={view}
          open={open}
          onOpenChange={setOpen}
          selectedId={sel}
          onSelect={(n) => setSel(n.id)}
          onMove={(id, parentId, index) => setNodes((all) => moveNode(all, id, parentId, index))}
          wrapRow={(n, row) => <ActionContextMenu actions={actionsFor(n)}>{row}</ActionContextMenu>}
          actions={(n) => (
            <>
              <ActionDropdown actions={actionsFor(n)} label={`More for ${n.title}`} className="flex size-5 items-center justify-center rounded text-faint outline-none hover:bg-accent hover:text-foreground">
                <MoreHorizontal className="size-3.5" />
              </ActionDropdown>
              {n.canHaveChildren !== false && (
                <button
                  aria-label={`Add a page inside ${n.title}`}
                  onClick={() => {
                    const id = `n${Date.now()}`;
                    setNodes((all) => [...all, { id, parentId: n.id, title: 'Untitled', kind: 'page' }]);
                    setOpen((o) => new Set(o).add(n.id));
                    setSel(id);
                  }}
                  className="flex size-5 items-center justify-center rounded text-faint hover:bg-accent hover:text-foreground"
                >
                  <Plus className="size-3.5" />
                </button>
              )}
            </>
          )}
        />
      </div>
      <p className="text-[12px] text-muted-foreground">
        Drag a row onto the top or bottom edge of another to put it before or after; onto the middle to put it inside. Roadmap is a database, so nothing goes inside it. A folder cannot go into its own sub-page.
      </p>
    </div>
  );
}

function DropZoneDemo() {
  const toast = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const add = (f: File[]) => setFiles((all) => [...all, ...f]);
  return (
    <div className="grid max-w-xl gap-4">
      <DropZone accept="image/*,.pdf" maxSize={5 * MB} multiple onFiles={add} onReject={(r) => toast(r.map((x) => x.reason).join(' '), 'error')} />
      <FileDrop multiple onFiles={add} label="Drop to attach to this note">
        <div className="rounded-md border border-border p-4 text-[13px]">
          <div className="font-medium">A note</div>
          <p className="mt-1 text-muted-foreground">Drag files from your desktop over this box: an overlay shows only while you drag.</p>
          {files.length > 0 && (
            <ul className="mt-3 space-y-1">
              {files.map((f, i) => (
                <li key={i} className="flex h-7 items-center gap-2 rounded-md bg-muted px-2 text-[12px]">
                  <FileText className="size-3.5 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span className="text-faint">{Math.ceil(f.size / 1024)} KB</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </FileDrop>
    </div>
  );
}

export const moreDemos: Record<string, () => ReactNode> = {
  'sortable-list': SortableDemo,
  tree: TreeDemo,
  'drop-zone': DropZoneDemo,
  editor: EditorDemo,
  combobox: ComboboxDemo,
  'context-menu': ContextMenuDemo,
  'pdf-viewer': PdfViewerDemo,
};

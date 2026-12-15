import { Copy, FileText, FolderInput, Pencil, Star, Trash2 } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Combobox, type ComboOption } from '@/components/ui/combobox';
import { useConfirm } from '@/components/ui/confirm';
import { ContextMenu, ContextMenuCheckItem, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuSub } from '@/components/ui/context-menu';
import { Editor, type EditorHandle, type PageLink } from '@/components/ui/editor';
import { MarkdownView } from '@/components/ui/markdown-view';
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
        <Combobox options={PEOPLE} value={owner} onChange={setOwner} placeholder="Choose an owner" searchPlaceholder="Search people…" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[12px] text-muted-foreground">Tags · several values, type a new one to create it</span>
        <Combobox
          multiple
          options={tags}
          value={chosen}
          onChange={setChosen}
          placeholder="Add tags"
          searchPlaceholder="Find or create a tag…"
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
                  Rename…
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

export const moreDemos: Record<string, () => ReactNode> = {
  editor: EditorDemo,
  combobox: ComboboxDemo,
  'context-menu': ContextMenuDemo,
};

import { Check, Columns2, Info, Loader2, RotateCcw, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Editor, type EditorHandle, type PageLink } from '@/components/ui/editor';
import { MarkdownView } from '@/components/ui/markdown-view';
import { Pill } from '@/components/ui/pill';
import { useToast } from '@/components/ui/toast';
import { relative } from '@/lib/utils';

/** Editor
 * Markdown with a live preview: marks hide away from the cursor. Type / for blocks, select text for the format bar. */
export function Basic() {
  const [text, setText] = useState('# Weekly notes\n\nShipped the **board view** and fixed the *date filter*.\n\n- [x] Review the brief\n- [ ] Book the launch room\n');
  return (
    <div className="h-64 overflow-auto rounded-lg border border-border bg-background px-6 py-4">
      <Editor value={text} onChange={setText} placeholder="Type / for blocks" />
    </div>
  );
}

const PAGES: PageLink[] = [
  { id: 'p1', title: 'Launch plan', detail: 'Projects' },
  { id: 'p2', title: 'Design review notes', detail: 'Meetings' },
  { id: 'p3', title: 'Release checklist', detail: 'Docs' },
  { id: 'p4', title: 'Lisbon trip', detail: 'Personal' },
];

const KNOWN_TITLES = new Set(PAGES.map((p) => p.title.toLowerCase()));

/** Page links
 * Type [[ to pick a page. searchPages feeds the picker, onCreatePage adds "New page", onOpenLink opens a chip. */
export function PageLinks() {
  const toast = useToast();
  const [pages, setPages] = useState(PAGES);
  const [text, setText] = useState('Follow up on [[page:p2|Design review notes]] before the [[Launch plan]].\n\nAlso see [[Budget 2027]], which has no page yet.\n');
  return (
    <div className="h-56 overflow-auto rounded-lg border border-border bg-background px-6 py-4">
      <Editor
        value={text}
        onChange={setText}
        placeholder="Type [[ to link a page"
        knownTitles={KNOWN_TITLES}
        searchPages={async (q) => pages.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))}
        onCreatePage={async (title) => {
          const page = { id: `p${Date.now()}`, title: title || 'Untitled', detail: 'New' };
          setPages((all) => [...all, page]);
          return page;
        }}
        onOpenLink={(kind, id) => toast(`Open ${kind} "${pages.find((p) => p.id === id)?.title ?? id}"`)}
      />
    </div>
  );
}

/** Reads a file as a data: URL. A real app stores it and returns `![name](asset:id)`, resolved by `assetUrl`. */
function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Images and files
 * Paste, drop or pick files ("Attach file" in the / menu). onFiles stores them and returns the Markdown to insert. */
export function Uploads() {
  const toast = useToast();
  const [text, setText] = useState('Paste a screenshot, or drop an image or a PDF on this text.\n\nImages get a resize handle on their bottom-right corner.\n');
  return (
    <div className="h-72 overflow-auto rounded-lg border border-border bg-background px-6 py-4">
      <Editor
        value={text}
        onChange={setText}
        onOpenLink={(kind, id) => toast(`Open ${kind} "${decodeURIComponent(id)}"`)}
        onFiles={async (files) => {
          const parts = await Promise.all(
            files.map(async (f) => {
              if (f.size > 5 * 1024 * 1024) {
                toast(`"${f.name}" is over 5 MB. Pick a smaller file.`, 'error');
                return '';
              }
              return f.type.startsWith('image/') ? `![${f.name}](${await readAsDataUrl(f)})` : `[[file:${encodeURIComponent(f.name)}|${f.name}]]`;
            }),
          );
          return parts.filter(Boolean).join('\n');
        }}
      />
    </div>
  );
}

const NOTES = `## Release 0.9

The editor now draws **callouts**, columns and tables. See [[page:p3|Release checklist]].

- [x] Board drag between lanes
- [ ] CSV import mapping

{% callout type="warning" title="Breaking change" %}
\`onRowsChange\` now gets every changed row at once.
{% /callout %}

| Area | Owner |
| --- | --- |
| Editor | Mara |
| Database | Ivo |
`;

/** Read-only view
 * MarkdownView renders the same Markdown and Markdoc with no editor: release notes, comments, AI answers. */
export function ReadOnly() {
  const toast = useToast();
  return (
    <div className="rounded-lg border border-border bg-background px-6 py-4">
      <MarkdownView source={NOTES} onOpenLink={(kind, id) => toast(`Open ${kind} ${id}`)} />
    </div>
  );
}

const BLOCKS = `{% callout type="tip" title="Click to edit" %}
The source shows when the cursor enters a block.
{% /callout %}

{% grid %}
{% column %}
**Before**: copy files by hand.
{% /column %}
{% column %}
**After**: run \`sparse-ui add editor\`.
{% /column %}
{% /grid %}
`;

/** Callouts and columns
 * Markdoc blocks draw rendered until the cursor enters them. insertBlock puts one on its own line. */
export function Blocks() {
  const ref = useRef<EditorHandle>(null);
  const [text, setText] = useState(BLOCKS);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        <Button size="sm" onClick={() => ref.current?.insertBlock('{% callout type="note" %}\nWrite the note here.\n{% /callout %}')}>
          <Info /> Note
        </Button>
        <Button size="sm" onClick={() => ref.current?.insertBlock('{% callout type="danger" title="Do not ship" %}\nThe migration is not reversible.\n{% /callout %}')}>
          <TriangleAlert /> Danger
        </Button>
        <Button size="sm" onClick={() => ref.current?.insertBlock('{% grid %}\n{% column %}\nLeft\n{% /column %}\n{% column %}\nRight\n{% /column %}\n{% /grid %}')}>
          <Columns2 /> Columns
        </Button>
      </div>
      <div className="h-80 overflow-auto rounded-lg border border-border bg-background px-6 py-4">
        <Editor ref={ref} value={text} onChange={setText} />
      </div>
    </div>
  );
}

/** Stands in for the server: resolves after a short wait. */
function saveNote(text: string) {
  return new Promise<string>((resolve) => setTimeout(() => resolve(text), 600));
}

/** Autosave
 * The app owns the text: save a moment after typing stops, show the state, and put back the last save with setValue. */
export function Autosave() {
  const toast = useToast();
  const ref = useRef<EditorHandle>(null);
  const [text, setText] = useState('Meeting with the Lisbon venue on Friday. Ask about the projector.\n');
  const [saved, setSaved] = useState({ text, at: new Date().toISOString() });
  const [saving, setSaving] = useState(false);
  const dirty = text !== saved.text;

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      setSaving(true);
      saveNote(text)
        .then((t) => setSaved({ text: t, at: new Date().toISOString() }))
        .catch(() => toast('Could not save the note. Check your connection and try again.', 'error'))
        .finally(() => setSaving(false));
    }, 800);
    return () => clearTimeout(timer);
  }, [text, dirty, toast]);

  return (
    <div className="space-y-2">
      <div className="flex h-7 items-center gap-2">
        {saving ? (
          <Pill tone="blue" icon={Loader2} spin>
            Saving
          </Pill>
        ) : dirty ? (
          <Pill tone="amber">Unsaved changes</Pill>
        ) : (
          <Pill tone="green" icon={Check}>
            Saved {relative(saved.at)}
          </Pill>
        )}
        <span className="text-[11.5px] tabular-nums text-faint">{text.length.toLocaleString()} characters</span>
        <Button className="ml-auto" size="sm" variant="ghost" disabled={!dirty} onClick={() => ref.current?.setValue(saved.text)}>
          <RotateCcw /> Revert
        </Button>
      </div>
      <div className="h-48 overflow-auto rounded-lg border border-border bg-background px-6 py-4">
        <Editor ref={ref} value={text} onChange={setText} placeholder="Write a note" />
      </div>
    </div>
  );
}

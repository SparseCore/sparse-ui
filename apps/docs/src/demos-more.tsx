import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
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

export const moreDemos: Record<string, () => ReactNode> = {
  editor: EditorDemo,
};

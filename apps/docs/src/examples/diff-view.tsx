import { GitCommitHorizontal, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '@/components/ui/code-editor';
import { DiffView, unifiedDiff } from '@/components/ui/diff-view';
import { cn } from '@/lib/utils';

/** Before and after
 * Give two strings and DiffView computes the diff, with old and new line numbers. */
export function BeforeAfter() {
  const before = 'region: eu-central\nreplicas: 2\nimage: ghcr.io/acme/api:1.14.1\nhealth:\n  path: /healthz\n  interval: 10s\n';
  const after = 'region: eu-central\nreplicas: 3\nimage: ghcr.io/acme/api:1.14.2\nhealth:\n  path: /healthz\n  interval: 10s\n  timeout: 2s\n';
  return <DiffView className="max-w-xl" before={before} after={after} />;
}

/** From git diff
 * Pass the text of git diff as is: file headers stay faint, each hunk restarts the line numbers. */
export function GitPatch() {
  const patch = `diff --git a/src/billing/invoice.ts b/src/billing/invoice.ts
index 3f2a1c4..9b7e0d2 100644
--- a/src/billing/invoice.ts
+++ b/src/billing/invoice.ts
@@ -12,6 +12,6 @@ export interface Invoice {
   customer: string;
   total: number;
-  due: string;
+  dueDate: Date;
   status: 'open' | 'paid' | 'overdue';
 }

@@ -41,3 +41,5 @@ export function isOverdue(inv: Invoice, now: Date): boolean {
   if (inv.status === 'paid') return false;
-  return new Date(inv.due) < now;
+  // A day of grace: payments made on the due date often land the next morning.
+  const grace = 24 * 60 * 60 * 1000;
+  return inv.dueDate.getTime() + grace < now.getTime();
 }`;
  return <DiffView className="max-w-xl" diff={patch} />;
}

/** Unsaved changes
 * Edit on the left; the right side shows what Save would write, against the saved text. */
export function Unsaved() {
  const [saved, setSaved] = useState('[server]\nhost = "0.0.0.0"\nport = 8080\n\n[log]\nlevel = "info"\nformat = "text"\n');
  const [draft, setDraft] = useState('[server]\nhost = "0.0.0.0"\nport = 9090\n\n[log]\nlevel = "debug"\nformat = "text"\n');
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <CodeEditor aria-label="config.toml" className="h-52" language="toml" value={draft} onChange={setDraft} onSave={() => setSaved(draft)} />
        <DiffView className="h-52" before={saved} after={draft} empty="No unsaved changes" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" disabled={draft === saved} onClick={() => setDraft(saved)}>
          <RotateCcw /> Revert
        </Button>
        <Button variant="primary" disabled={draft === saved} onClick={() => setSaved(draft)}>
          Save
        </Button>
      </div>
    </div>
  );
}

const history = [
  { id: 'a41c9e2', message: 'Raise replicas for the March launch', author: 'Mara Quill', date: '14 Mar 2031', before: 'replicas: 2\nmemory: 512Mi\n', after: 'replicas: 4\nmemory: 512Mi\n' },
  { id: '7d03b18', message: 'Give the worker more memory', author: 'Ivo Brandt', date: '9 Mar 2031', before: 'replicas: 2\nmemory: 256Mi\n', after: 'replicas: 2\nmemory: 512Mi\n' },
  { id: '19fe5a0', message: 'Add the deploy config', author: 'Lena Park', date: '2 Mar 2031', before: '', after: 'replicas: 2\nmemory: 256Mi\n' },
];

/** File history
 * Commits on the left, the selected commit's diff on the right. unifiedDiff names the two sides. */
export function FileHistory() {
  const [selected, setSelected] = useState(history[0]!.id);
  const commit = history.find((c) => c.id === selected)!;
  return (
    <div className="grid grid-cols-[260px_1fr] gap-2">
      <ul className="flex flex-col gap-0.5 rounded-lg border border-border p-1">
        {history.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setSelected(c.id)}
              className={cn('flex w-full flex-col items-start gap-0.5 rounded-md px-2 py-1.5 text-left hover:bg-hover', c.id === selected && 'bg-signal-soft hover:bg-signal-soft')}
            >
              <span className="w-full truncate text-[13px]" title={c.message}>
                {c.message}
              </span>
              <span className="flex w-full items-center gap-1 text-[11.5px] text-faint">
                <GitCommitHorizontal className="size-3 shrink-0" />
                <span className="font-mono">{c.id}</span>
                <span className="min-w-0 flex-1 truncate">{c.author}</span>
                <span className="shrink-0 tabular-nums">{c.date}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <DiffView diff={unifiedDiff(commit.before, commit.after, { from: `a/deploy.yaml`, to: `b/deploy.yaml` })} />
    </div>
  );
}

/** No changes
 * When both sides match, DiffView says so. empty changes the words. */
export function NoChanges() {
  const text = 'replicas: 3\nmemory: 512Mi\n';
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <DiffView before={text} after={text} />
      <DiffView before={text} after={text} empty="This commit only changed file permissions" />
    </div>
  );
}

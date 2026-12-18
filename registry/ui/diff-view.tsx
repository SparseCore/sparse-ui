'use client';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

/* PRIMITIVE. A unified diff with old and new line numbers: what a commit changed, what a save will write,
   two versions of a config. Give it the text of `git diff`, or two strings and it computes the diff.
   <DiffView diff={patch} />   <DiffView before={saved} after={draft} /> */

type Row =
  | { kind: 'file'; text: string }
  | { kind: 'hunk'; text: string }
  | { kind: 'add' | 'del' | 'same'; text: string; old?: number; new?: number };

/** A unified diff of two texts (line by line), with `context` unchanged lines around each change. */
export function unifiedDiff(before: string, after: string, { context = 3, from = 'before', to = 'after' }: { context?: number; from?: string; to?: string } = {}): string {
  // A file's last newline ends its last line; it does not start an empty one.
  const a = before.replace(/\n$/, '').split('\n');
  const b = after.replace(/\n$/, '').split('\n');
  const ops = diffLines(a, b);
  if (ops.every((o) => o.op === ' ')) return '';
  const out = [`--- ${from}`, `+++ ${to}`];
  // Group the operations into hunks: each change with `context` lines on both sides.
  let i = 0;
  while (i < ops.length) {
    while (i < ops.length && ops[i]!.op === ' ') i++;
    if (i >= ops.length) break;
    const start = Math.max(0, i - context);
    let end = i;
    for (let j = i; j < ops.length; j++) {
      if (ops[j]!.op !== ' ') end = j;
      else if (j - end > context * 2) break;
    }
    const stop = Math.min(ops.length, end + context + 1);
    const hunk = ops.slice(start, stop);
    const first = ops[start]!;
    const oldLen = hunk.filter((o) => o.op !== '+').length;
    const newLen = hunk.filter((o) => o.op !== '-').length;
    out.push(`@@ -${first.a + (oldLen ? 1 : 0)},${oldLen} +${first.b + (newLen ? 1 : 0)},${newLen} @@`);
    for (const o of hunk) out.push(o.op + o.text);
    i = stop;
  }
  return out.join('\n');
}

/** Line operations from the longest common subsequence. `a`/`b`: lines of each side before this one. */
function diffLines(a: string[], b: string[]): { op: ' ' | '-' | '+'; text: string; a: number; b: number }[] {
  // Trim the common head and tail first: most edits touch a few lines of a long text.
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const x = a.slice(head, a.length - tail);
  const y = b.slice(head, b.length - tail);
  const ops: { op: ' ' | '-' | '+'; text: string; a: number; b: number }[] = [];
  for (let k = 0; k < head; k++) ops.push({ op: ' ', text: a[k]!, a: k, b: k });
  let ia = head;
  let ib = head;
  if (x.length * y.length > 4_000_000) {
    // Too large for the table: show the middle as replaced.
    for (const t of x) ops.push({ op: '-', text: t, a: ia++, b: ib });
    for (const t of y) ops.push({ op: '+', text: t, a: ia, b: ib++ });
  } else {
    const w = y.length + 1;
    const lcs = new Uint32Array((x.length + 1) * w);
    for (let i = x.length - 1; i >= 0; i--)
      for (let j = y.length - 1; j >= 0; j--) lcs[i * w + j] = x[i] === y[j] ? lcs[(i + 1) * w + j + 1]! + 1 : Math.max(lcs[(i + 1) * w + j]!, lcs[i * w + j + 1]!);
    let i = 0;
    let j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        ops.push({ op: ' ', text: x[i]!, a: ia++, b: ib++ });
        i++;
        j++;
      } else if (i < x.length && (j >= y.length || lcs[(i + 1) * w + j]! >= lcs[i * w + j + 1]!)) {
        // On a tie, the removal comes first: "- old" above "+ new" reads as a replacement.
        ops.push({ op: '-', text: x[i++]!, a: ia++, b: ib });
      } else {
        ops.push({ op: '+', text: y[j++]!, a: ia, b: ib++ });
      }
    }
  }
  for (let k = a.length - tail; k < a.length; k++) ops.push({ op: ' ', text: a[k]!, a: ia++, b: ib++ });
  return ops;
}

function parse(diff: string): Row[] {
  const rows: Row[] = [];
  let o = 0;
  let n = 0;
  for (const line of diff.replace(/\n$/, '').split('\n')) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      o = Number(hunk[1]);
      n = Number(hunk[2]);
      rows.push({ kind: 'hunk', text: line });
    } else if (/^(diff |index |--- |\+\+\+ |new file|deleted file|similarity|rename |old mode|new mode)/.test(line)) rows.push({ kind: 'file', text: line });
    else if (line.startsWith('+')) rows.push({ kind: 'add', text: line.slice(1), new: n++ });
    else if (line.startsWith('-')) rows.push({ kind: 'del', text: line.slice(1), old: o++ });
    else if (line.startsWith('\\')) rows.push({ kind: 'file', text: line });
    else rows.push({ kind: 'same', text: line.slice(1), old: o++, new: n++ });
  }
  return rows;
}

type Source = { diff: string; before?: never; after?: never } | { diff?: never; before: string; after: string };

export function DiffView({ className, empty = 'No changes', ...src }: Source & { className?: string; empty?: string }) {
  const diff = src.diff ?? unifiedDiff(src.before ?? '', src.after ?? '');
  const rows = useMemo(() => parse(diff), [diff]);
  const added = rows.filter((r) => r.kind === 'add').length;
  const removed = rows.filter((r) => r.kind === 'del').length;

  if (!diff.trim()) return <div className={cn('rounded-lg border border-border px-3 py-6 text-center text-[13px] text-muted-foreground', className)}>{empty}</div>;
  return (
    <div className={cn('min-w-0 overflow-auto rounded-lg border border-border bg-code', className)} role="region" aria-label={`Diff: ${added} added, ${removed} removed`}>
      <table className="w-full border-collapse font-mono text-[12px] leading-[1.55]">
        <tbody>
          {rows.map((r, i) =>
            r.kind === 'file' || r.kind === 'hunk' ? (
              <tr key={i} className={r.kind === 'hunk' ? 'bg-blue-soft/60 text-blue' : 'text-faint'}>
                <td colSpan={4} className="whitespace-pre px-3 py-0.5">
                  {r.text}
                </td>
              </tr>
            ) : (
              <tr key={i} className={cn(r.kind === 'add' && 'bg-green-soft', r.kind === 'del' && 'bg-red-soft')}>
                <td className="w-px select-none whitespace-nowrap pl-3 pr-2 text-right tabular-nums text-faint">{r.old ?? ''}</td>
                <td className="w-px select-none whitespace-nowrap pr-2 text-right tabular-nums text-faint">{r.new ?? ''}</td>
                <td className={cn('w-px select-none pr-2', r.kind === 'add' ? 'text-green' : r.kind === 'del' ? 'text-red' : 'text-faint')} aria-label={r.kind === 'add' ? 'Added' : r.kind === 'del' ? 'Removed' : undefined}>
                  {r.kind === 'add' ? '+' : r.kind === 'del' ? '-' : ' '}
                </td>
                <td className={cn('whitespace-pre pr-3', r.kind === 'add' && 'text-green', r.kind === 'del' && 'text-red')}>{r.text || ' '}</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

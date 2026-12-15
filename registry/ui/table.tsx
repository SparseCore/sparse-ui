'use client';
import { ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine, ArrowUpToLine, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ActionContextMenu, ActionDropdown, type MenuAction } from '@/components/ui/action-menu';
import { useConfirm } from '@/components/ui/confirm';
import { cn } from '@/lib/utils';

/* Simple tables, like Notion's: text in cells, no column types (use `database` for typed columns).
   - <Table>: read-only, for showing data.
   - <EditableTable>: type in cells; add, insert and delete rows and columns from hover buttons,
     the "⋯" menus or a right-click. Enter goes down (adding a row at the end), Shift+Enter is a line
     break, ↑/↓ move between rows, Esc leaves the cell. Deletes ask first (needs ConfirmProvider).
   parseMarkdownTable / writeMarkdownTable read and write a GFM table, if you store it as Markdown. */

export interface Grid {
  header: string[];
  rows: string[][];
}

const cellText = 'px-2 py-1.5 text-[13px] leading-[1.45]';

/** Read-only table: muted header row, hairline grid, 13px cells. Cells can be any node. */
export function Table({ header, rows, className, align }: { header: ReactNode[]; rows: ReactNode[][]; className?: string; align?: ('start' | 'end')[] }) {
  return (
    <div className={cn('overflow-x-auto rounded-lg border border-border', className)}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-muted/60">
            {header.map((h, c) => (
              <th key={c} className={cn(cellText, 'h-8 border-b border-border text-left text-[12px] font-medium text-muted-foreground [&:not(:first-child)]:border-l', align?.[c] === 'end' && 'text-right')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="hover:bg-hover/50">
              {row.map((v, c) => (
                <td key={c} className={cn(cellText, 'border-t border-border align-top [&:not(:first-child)]:border-l', align?.[c] === 'end' && 'text-right tabular-nums')}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EditableTable({ value, onChange, onDelete, className }: { value: Grid; onChange(g: Grid): void; /** "Delete table" in the menus; omit to hide it. */ onDelete?(): void; className?: string }) {
  const g = value;
  const n = g.header.length;
  const box = useRef<HTMLDivElement>(null);
  const confirm = useConfirm();

  const setCell = (r: number, c: number, v: string) => onChange(r < 0 ? { ...g, header: g.header.map((x, i) => (i === c ? v : x)) } : { ...g, rows: g.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) });
  const addRow = (at = g.rows.length) => onChange({ ...g, rows: [...g.rows.slice(0, at), Array<string>(n).fill(''), ...g.rows.slice(at)] });
  const addCol = (at = n) => onChange({ header: [...g.header.slice(0, at), `Column ${n + 1}`, ...g.header.slice(at)], rows: g.rows.map((row) => [...row.slice(0, at), '', ...row.slice(at)]) });
  const delTable = async () => {
    if (onDelete && (await confirm({ title: 'Delete this table?', body: 'The whole table and its cells go away.', action: 'Delete table' }))) onDelete();
  };
  const delRow = async (r: number) => {
    if (await confirm({ title: 'Delete this row?', body: 'The row and its cells go away.', action: 'Delete row' })) onChange({ ...g, rows: g.rows.filter((_, i) => i !== r) });
  };
  const delCol = async (c: number) => {
    if (n <= 1) return delTable();
    if (!(await confirm({ title: `Delete the column "${g.header[c] || `Column ${c + 1}`}"?`, body: 'The column and its cells go away.', action: 'Delete column' }))) return;
    onChange({ header: g.header.filter((_, i) => i !== c), rows: g.rows.map((row) => row.filter((_, i) => i !== c)) });
  };

  const colActions = (c: number): MenuAction[] => [
    { label: 'Insert column left', icon: ArrowLeftToLine, run: () => addCol(c) },
    { label: 'Insert column right', icon: ArrowRightToLine, run: () => addCol(c + 1) },
    { label: 'Delete column', icon: Trash2, danger: true, disabled: n <= 1 && !onDelete, run: () => void delCol(c) },
  ];
  const rowActions = (r: number): MenuAction[] => [
    { label: 'Insert row above', icon: ArrowUpToLine, run: () => addRow(r) },
    { label: 'Insert row below', icon: ArrowDownToLine, run: () => addRow(r + 1) },
    { label: 'Delete row', icon: Trash2, danger: true, run: () => void delRow(r) },
  ];
  /** Right-click on a body cell: its row's and its column's actions. */
  const cellActions = (r: number, c: number): MenuAction[] => [
    { label: 'Insert row above', icon: ArrowUpToLine, run: () => addRow(r) },
    { label: 'Insert row below', icon: ArrowDownToLine, run: () => addRow(r + 1) },
    { label: 'Insert column left', icon: ArrowLeftToLine, section: true, run: () => addCol(c) },
    { label: 'Insert column right', icon: ArrowRightToLine, run: () => addCol(c + 1) },
    { label: 'Delete row', icon: Trash2, danger: true, run: () => void delRow(r) },
    { label: 'Delete column', icon: Trash2, danger: true, disabled: n <= 1 && !onDelete, run: () => void delCol(c) },
  ];

  const focus = (r: number, c: number) => box.current?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`)?.focus();
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>, r: number, c: number) => {
    e.stopPropagation();
    const multi = e.currentTarget.value.includes('\n');
    if (e.key === 'Enter' && e.shiftKey) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && multi) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.currentTarget.blur();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (r === g.rows.length - 1) addRow();
      requestAnimationFrame(() => focus(r + 1, c));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focus(r + (e.key === 'ArrowDown' ? 1 : -1), c);
    }
  };

  const menuButton = 'absolute right-1 top-1.5 flex size-5 items-center justify-center rounded text-faint opacity-0 outline-none hover:bg-hover hover:text-foreground focus-visible:opacity-100 data-[state=open]:opacity-100';
  return (
    <div ref={box} className={cn('group/table relative', className)}>
      <div className="flex">
        <div className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/60">
                {g.header.map((h, c) => (
                  <ActionContextMenu key={c} actions={colActions(c)}>
                    <th className="group/th relative border-b border-border p-0 text-left [&:not(:first-child)]:border-l">
                      <Cell label={`Header ${c + 1}`} at={`-1-${c}`} value={h} onChange={(v) => setCell(-1, c, v)} onKey={(e) => onKey(e, -1, c)} className="text-[12px] font-medium text-muted-foreground" />
                      <ActionDropdown actions={colActions(c)} label={`Column ${c + 1} actions`} align="end" className={cn(menuButton, 'group-hover/th:opacity-100')}>
                        <MoreHorizontal className="size-3.5" />
                      </ActionDropdown>
                    </th>
                  </ActionContextMenu>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.rows.map((row, r) => (
                <tr key={r} className="group/tr">
                  {row.map((v, c) => (
                    <ActionContextMenu key={c} actions={cellActions(r, c)}>
                      <td className="relative border-t border-border p-0 align-top [&:not(:first-child)]:border-l">
                        <Cell label={`Row ${r + 1}, ${g.header[c] || `column ${c + 1}`}`} at={`${r}-${c}`} value={v} onChange={(x) => setCell(r, c, x)} onKey={(e) => onKey(e, r, c)} />
                        {c === n - 1 && (
                          <ActionDropdown actions={rowActions(r)} label={`Row ${r + 1} actions`} align="end" className={cn(menuButton, 'group-hover/tr:opacity-100')}>
                            <MoreHorizontal className="size-3.5" />
                          </ActionDropdown>
                        )}
                      </td>
                    </ActionContextMenu>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" aria-label="Add a column" title="Add a column" onClick={() => addCol()} className="ml-1 flex w-6 items-center justify-center rounded-md text-faint opacity-0 hover:bg-hover hover:text-foreground focus:opacity-100 group-hover/table:opacity-100">
          <Plus className="size-3.5" />
        </button>
      </div>
      <button type="button" onClick={() => addRow()} className="mt-1 flex h-6 w-[calc(100%-28px)] items-center justify-center gap-1 rounded-md text-[12px] text-faint opacity-0 hover:bg-hover hover:text-foreground focus:opacity-100 group-hover/table:opacity-100">
        <Plus className="size-3.5" /> Row
      </button>
    </div>
  );
}

/** A cell is a borderless textarea that grows with its lines; focus shows a ring inside the cell. */
function Cell({ label, at, value, onChange, onKey, className }: { label: string; at: string; value: string; onChange(v: string): void; onKey(e: KeyboardEvent<HTMLTextAreaElement>): void; className?: string }) {
  return (
    <textarea
      aria-label={label}
      data-cell={at}
      value={value}
      rows={Math.max(1, value.split('\n').length)}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKey}
      className={cn(cellText, 'block min-h-8 w-full min-w-24 resize-none bg-transparent pr-7 outline-none focus:bg-card focus:ring-1 focus:ring-inset focus:ring-ring', className)}
    />
  );
}

/* Markdown (GFM) ----------------------------------------------------------- */

function splitRow(line: string): string[] {
  const inner = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const out: string[] = [];
  let cur = '';
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i]!;
    if (c === '\\' && inner[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (c === '|') {
      out.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  out.push(cur.trim());
  // `<br>` is a line break inside a cell (Markdown tables keep each row on one line).
  return out.map((c) => c.replace(/<br\s*\/?>/gi, '\n'));
}

/** `| a | b |\n| --- | --- |\n| 1 | 2 |` → { header: ['a','b'], rows: [['1','2']] }. */
export function parseMarkdownTable(text: string): Grid {
  const lines = text.split('\n').filter((l) => l.trim());
  const header = splitRow(lines[0] ?? '| |');
  const rows = lines.slice(2).map(splitRow);
  const n = Math.max(header.length, ...rows.map((r) => r.length), 1);
  const pad = (r: string[]) => [...r, ...Array<string>(Math.max(0, n - r.length)).fill('')].slice(0, n);
  return { header: pad(header), rows: rows.map(pad) };
}

const esc = (s: string) => s.replace(/\r?\n/g, '<br>').replace(/\|/g, '\\|');

export function writeMarkdownTable(g: Grid): string {
  const n = Math.max(g.header.length, 1);
  const line = (r: string[]) => `| ${Array.from({ length: n }, (_, i) => esc(r[i] ?? '')).join(' | ')} |`;
  return [line(g.header), `| ${Array(n).fill('---').join(' | ')} |`, ...g.rows.map(line)].join('\n');
}

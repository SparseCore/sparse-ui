import { CheckCircle2, CircleAlert, Clock, Plus, Table2 } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Pill } from '@/components/ui/pill';
import { EditableTable, Table, parseMarkdownTable, writeMarkdownTable, type Grid } from '@/components/ui/table';

/** Table
 * Read-only data: a muted header row, hairlines, 13px cells. */
export function Basic() {
  return (
    <Table
      className="max-w-xl"
      header={['Shortcut', 'Action']}
      rows={[
        ['Ctrl K', 'Open the command palette'],
        ['Ctrl N', 'New page'],
        ['Ctrl Shift L', 'Switch between light and dark'],
        ['Esc', 'Close the top layer'],
      ]}
    />
  );
}

/** Numbers on the right
 * align 'end' right-aligns a column and makes its digits tabular, so they line up. */
export function Numbers() {
  return (
    <Table
      className="max-w-xl"
      header={['Plan', 'Seats', 'Price / month', 'Total']}
      align={['start', 'end', 'end', 'end']}
      rows={[
        ['Team', '5', '€12.00', '€60.00'],
        ['Business', '18', '€24.00', '€432.00'],
        ['Guests', '41', '€0.00', '€0.00'],
      ]}
    />
  );
}

/** Rich cells
 * A cell can be any node: a pill with an icon for status, an avatar for a person. */
export function RichCells() {
  const status = {
    done: <Pill tone="green" icon={CheckCircle2}>Done</Pill>,
    review: <Pill tone="amber" icon={Clock}>In review</Pill>,
    blocked: <Pill tone="red" icon={CircleAlert}>Blocked</Pill>,
  };
  const person = (name: string) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={name} size="xs" />
      {name}
    </span>
  );
  return (
    <Table
      className="max-w-xl"
      header={['Task', 'Owner', 'Status']}
      rows={[
        ['Fix the date filter', person('Lena Okafor'), status.done],
        ['Write release notes', person('Sam Reyes'), status.review],
        ['Migrate old invoices', person('Ivo Brandt'), status.blocked],
      ]}
    />
  );
}

/** Empty
 * With no rows, show Empty in the same box, with the next step. */
export function EmptyRows() {
  const [rows, setRows] = useState<string[][]>([]);
  if (!rows.length)
    return (
      <div className="max-w-xl rounded-lg border border-border">
        <Empty icon={Table2} title="No invoices yet">
          <p className="mb-3">Invoices show here after your first payment.</p>
          <Button size="sm" onClick={() => setRows([['INV-0001', '14 Mar 2031', '€60.00']])}>
            <Plus /> Add a test invoice
          </Button>
        </Empty>
      </div>
    );
  return <Table className="max-w-xl" header={['Number', 'Date', 'Amount']} align={['start', 'start', 'end']} rows={rows} />;
}

/** Editable
 * Type in the cells. Enter goes down (and adds a row at the end), hover for ⋯ menus, right-click a cell for more. */
export function Editable() {
  const [grid, setGrid] = useState<Grid>({
    header: ['Item', 'Owner', 'Due'],
    rows: [
      ['Book the venue', 'Mara', '2 Apr'],
      ['Send invites', 'Ivo', '9 Apr'],
      ['Order catering', '', ''],
    ],
  });
  return <EditableTable value={grid} onChange={setGrid} className="max-w-xl" />;
}

const MARKDOWN = `| Region | Lead | Q1 |
| --- | --- | --- |
| North | Mara | 120 |
| South | Ivo | 95 |`;

/** Stored as Markdown
 * parseMarkdownTable reads a GFM table, writeMarkdownTable writes it back after each edit. */
export function Markdown() {
  const [text, setText] = useState(MARKDOWN);
  return (
    <div className="grid max-w-xl gap-3">
      <EditableTable value={parseMarkdownTable(text)} onChange={(g) => setText(writeMarkdownTable(g))} />
      <pre className="mr-7 overflow-x-auto rounded-md bg-muted p-3 font-mono text-[11.5px] leading-relaxed text-muted-foreground">{text}</pre>
    </div>
  );
}

/** Deletable
 * onDelete adds "Delete table" to the menus; it asks first. */
export function Deletable() {
  const fresh: Grid = { header: ['Name', 'Notes'], rows: [['Kickoff', 'Agenda in the shared doc']] };
  const [grid, setGrid] = useState<Grid | null>(fresh);
  if (!grid)
    return (
      <div className="max-w-xl rounded-lg border border-border">
        <Empty icon={Table2} title="No table">
          <Button size="sm" onClick={() => setGrid(fresh)}>
            <Plus /> Add a table
          </Button>
        </Empty>
      </div>
    );
  return <EditableTable value={grid} onChange={setGrid} onDelete={() => setGrid(null)} className="max-w-xl" />;
}

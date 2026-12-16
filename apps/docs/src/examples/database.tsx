import { Copy, Download, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Database, useDatabaseState } from '@/components/ui/database';
import type { DbRow, PropDef, PropValue } from '@/components/ui/database-values';
import { useToast } from '@/components/ui/toast';

const SCHEMA: PropDef[] = [
  {
    id: 'status',
    name: 'Status',
    kind: 'status',
    options: [
      { name: 'Todo', color: 'gray' },
      { name: 'Doing', color: 'blue' },
      { name: 'Review', color: 'purple' },
      { name: 'Done', color: 'green' },
    ],
  },
  {
    id: 'priority',
    name: 'Priority',
    kind: 'select',
    options: [
      { name: 'Low', color: 'teal' },
      { name: 'Medium', color: 'amber' },
      { name: 'High', color: 'red' },
    ],
  },
  { id: 'due', name: 'Due', kind: 'date', options: [] },
  { id: 'points', name: 'Points', kind: 'number', options: [] },
  { id: 'owner', name: 'Owner', kind: 'person', options: [] },
  { id: 'billable', name: 'Billable', kind: 'checkbox', options: [] },
];

/** A date `days` from today as YYYY-MM-DD, so the calendar always has something this month. */
function inDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function task(id: string, title: string, icon: string | null, props: Record<string, PropValue>): DbRow {
  return { id, title, icon, props };
}

const TASKS: DbRow[] = [
  task('1', 'Write the brief', 'rocket:signal', { status: 'Doing', priority: 'High', due: inDays(0), points: 3, owner: 'Mara', billable: true }),
  task('2', 'Sketch the board view', 'palette:pink', { status: 'Review', priority: 'Medium', due: inDays(2), points: 5, owner: 'Ivo', billable: true }),
  task('3', 'Sync engine spike', 'zap:amber', { status: 'Todo', priority: 'High', due: inDays(5), points: 8, owner: 'Ivo', billable: false }),
  task('4', 'Release notes for 0.9', 'notebook', { status: 'Todo', priority: 'Low', due: inDays(9), points: 1, owner: 'Mara', billable: false }),
  task('5', 'Fix date filter off-by-one', 'bug:red', { status: 'Done', priority: 'High', due: inDays(-3), points: 2, owner: 'Ivo', billable: true }),
  task('6', 'CSV import mapping', 'package', { status: 'Doing', priority: 'Medium', due: inDays(12), points: 5, owner: null, billable: true }),
  task('7', 'Empty states copy', 'pen-line', { status: 'Review', priority: 'Low', due: inDays(4), points: 1, owner: 'Mara', billable: false }),
  task('8', 'Keyboard shortcuts sheet', null, { status: 'Todo', priority: null, due: null, points: null, owner: 'Mara', billable: false }),
];

/** Table
 * The default layout: edit cells in place, resize and sort columns, select rows to delete them. */
export function TableView() {
  const db = useDatabaseState({ schema: SCHEMA, rows: TASKS, view: { layout: 'table' } });
  return <Database {...db} title="Sprint tasks" maxHeight="360px" />;
}

/** Board
 * Lanes come from a status or select column; drag a card to another lane to change it. */
export function BoardView() {
  const db = useDatabaseState({ schema: SCHEMA, rows: TASKS, view: { layout: 'board', group_by: 'status' } });
  return <Database {...db} layouts={['board', 'table']} />;
}

/** Calendar
 * Rows placed on a month by a date column. Drag a row to another day, or click a day to add one. */
export function CalendarView() {
  const db = useDatabaseState({ schema: SCHEMA, rows: TASKS, view: { layout: 'calendar', date_prop: 'due' } });
  return <Database {...db} layouts={['calendar', 'table']} />;
}

/** Frozen column and totals
 * Keep the name in place while the other columns scroll, and show a total under each number column. */
export function FrozenAndTotals() {
  const db = useDatabaseState({
    schema: SCHEMA,
    rows: TASKS,
    view: { layout: 'table', freeze_cols: 1, calcs: { points: 'sum', due: 'earliest', billable: 'percent_checked' }, widths: { title: 260 } },
  });
  return <Database {...db} layouts={['table']} maxHeight="360px" className="max-w-2xl" />;
}

/** 5,000 generated rows, the way a real table would load them. */
function makeRows(count: number): DbRow[] {
  const statuses = ['Todo', 'Doing', 'Review', 'Done'];
  const owners = ['Mara', 'Ivo', 'Lena', null];
  return Array.from({ length: count }, (_, i) => ({
    id: `r${i + 1}`,
    title: `Invoice ${String(10_000 + i)}`,
    props: {
      status: statuses[i % 4]!,
      priority: ['Low', 'Medium', 'High'][i % 3]!,
      due: inDays((i % 60) - 20),
      points: (i * 7) % 13,
      owner: owners[i % 4]!,
      billable: i % 3 !== 0,
    },
  }));
}

const MANY = makeRows(5000);

/** Many rows
 * 5,000 rows in pages of 20. Search, filters, sort and totals still apply to every row, not just the page. */
export function ManyRows() {
  const db = useDatabaseState({ schema: SCHEMA, rows: MANY, view: { layout: 'table', page_size: 20, calcs: { points: 'sum' } } });
  return <Database {...db} title="Invoices" layouts={['table', 'list']} maxHeight="420px" />;
}

/** Saved view with row actions
 * Start from a saved filter, sort and hidden columns; add your own row actions and toolbar buttons. */
export function SavedView() {
  const toast = useToast();
  const db = useDatabaseState({
    schema: SCHEMA,
    rows: TASKS,
    view: { layout: 'table', filters: [{ prop: 'status', op: 'is_not', value: 'Done' }], sort: { prop: 'due', desc: false }, hidden: ['billable', 'points'] },
  });
  const titleOf = (id: string) => db.rows.find((r) => r.id === id)?.title || 'Untitled';
  return (
    <Database
      {...db}
      title="Open tasks"
      layouts={['table', 'list']}
      maxHeight="360px"
      onOpen={(id) => toast(`Opened "${titleOf(id)}"`)}
      rowActions={(r) => [
        { label: 'Duplicate', icon: Copy, run: () => void db.onAddRow({ ...r.props }) },
        { label: 'Copy link', icon: Link, run: () => toast('Link copied') },
      ]}
      toolbar={
        <Button variant="ghost" size="sm" onClick={() => toast(`Exported ${db.rows.length} rows`)}>
          <Download /> Export
        </Button>
      }
    />
  );
}

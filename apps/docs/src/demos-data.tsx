import { Copy, FileText, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ActionContextMenu, ActionDropdown, type MenuAction } from '@/components/ui/action-menu';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Database, useDatabaseState } from '@/components/ui/database';
import type { DbRow, PropDef } from '@/components/ui/database-values';
import { IconPicker, NamedIcon } from '@/components/ui/icon-picker';
import { MonthCalendar, type CalItem } from '@/components/ui/month-calendar';
import { EditableTable, Table, writeMarkdownTable, type Grid } from '@/components/ui/table';
import { TagEditor } from '@/components/ui/tag-editor';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { useToast } from '@/components/ui/toast';

/* Demos for the components ported from Quire. */

/** Dates around today, so the calendar layouts have something to show this month. */
const at = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const SCHEMA: PropDef[] = [
  { id: 'status', name: 'Status', kind: 'status', options: [{ name: 'Todo', color: 'gray' }, { name: 'Doing', color: 'blue' }, { name: 'Review', color: 'purple' }, { name: 'Done', color: 'green' }] },
  { id: 'priority', name: 'Priority', kind: 'select', options: [{ name: 'Low', color: 'teal' }, { name: 'Medium', color: 'amber' }, { name: 'High', color: 'red' }] },
  { id: 'due', name: 'Due', kind: 'date', options: [] },
  { id: 'points', name: 'Points', kind: 'number', options: [] },
  { id: 'owner', name: 'Owner', kind: 'person', options: [] },
  { id: 'tags', name: 'Tags', kind: 'multi_select', options: [{ name: 'design', color: 'pink' }, { name: 'backend', color: 'blue' }, { name: 'docs', color: 'teal' }] },
  { id: 'billable', name: 'Billable', kind: 'checkbox', options: [] },
];

const ROWS: DbRow[] = [
  ['Write the brief', 'rocket:signal', 'Doing', 'High', 0, 3, 'Mara', ['docs'], true],
  ['Sketch the database view', 'palette:pink', 'Review', 'Medium', 2, 5, 'Ivo', ['design'], true],
  ['Sync engine spike', 'zap:amber', 'Todo', 'High', 5, 8, 'Ivo', ['backend'], false],
  ['Release notes for 0.9', 'notebook', 'Todo', 'Low', 9, 1, 'Mara', ['docs'], false],
  ['Fix date filter off-by-one', 'bug:red', 'Done', 'High', -3, 2, 'Ivo', ['backend'], true],
  ['Board drag between lanes', 'kanban:blue', 'Doing', 'Medium', 1, 3, 'Mara', ['design', 'backend'], true],
  ['Column resize handle', null, 'Done', 'Low', -6, 1, 'Ivo', ['design'], false],
  ['CSV import mapping', 'package', 'Todo', 'Medium', 12, 5, null, ['backend'], true],
  ['Empty states copy', 'pen-line', 'Review', 'Low', 4, 1, 'Mara', ['docs', 'design'], false],
  ['Freeze rows and columns', 'flag:purple', 'Done', 'Medium', -1, 3, 'Ivo', ['design'], true],
  ['Totals under the table', 'target:green', 'Todo', null, 7, 2, null, [], false],
  ['Keyboard shortcuts sheet', null, 'Todo', 'Low', null, null, 'Mara', ['docs'], false],
].map(([title, icon, status, priority, due, points, owner, tags, billable], i) => ({
  id: String(i + 1),
  title: title as string,
  icon: icon as string | null,
  props: { status: status as string, priority: priority as string | null, due: due === null ? null : at(due as number), points: points as number | null, owner: owner as string | null, tags: tags as string[], billable: billable as boolean },
}));

/** 2,000 rows made from the 12 above, to show that long tables render only what is near the view. */
const MANY: DbRow[] = Array.from({ length: 2000 }, (_, i) => {
  const r = ROWS[i % ROWS.length]!;
  return { ...r, id: `m${i + 1}`, title: `${r.title} #${i + 1}` };
});

function DatabaseDemo() {
  const [size, setSize] = useState('12');
  return (
    <div className="space-y-2">
      <ToggleGroup value={size} onValueChange={setSize} aria-label="Rows" items={[{ value: '12', label: '12 rows' }, { value: '2000', label: '2,000 rows' }]} />
      <DatabaseSample key={size} rows={size === '12' ? ROWS : MANY} />
    </div>
  );
}

function DatabaseSample({ rows }: { rows: DbRow[] }) {
  const db = useDatabaseState({ schema: SCHEMA, rows, view: { layout: 'table', calcs: { points: 'sum', billable: 'percent_checked' } } });
  const toast = useToast();
  return (
    <Database
      {...db}
      title="Sprint tasks"
      maxHeight="560px"
      onOpen={(id) => toast(`Open "${db.rows.find((r) => r.id === id)?.title || 'Untitled'}"`)}
      rowActions={(r) => [{ label: 'Duplicate', icon: Copy, run: () => void db.onAddRow({ ...r.props }) }]}
    />
  );
}

function TableDemo() {
  const [grid, setGrid] = useState<Grid | null>({
    header: ['Item', 'Room', 'Notes'],
    rows: [
      ['Desk lamp', 'Study', 'Warm white, 2700K'],
      ['Bookshelf', 'Living room', ''],
      ['Rug', 'Hall', 'Measure first'],
    ],
  });
  return (
    <div className="space-y-5">
      <Table
        header={['Plan', 'Seats', 'Price / month']}
        align={['start', 'end', 'end']}
        rows={[
          ['Personal', 1, '€0'],
          ['Team', 5, '€40'],
          ['Company', 50, '€320'],
        ]}
      />
      {grid ? (
        <>
          <EditableTable value={grid} onChange={setGrid} onDelete={() => setGrid(null)} />
          <pre className="overflow-x-auto rounded-md bg-code p-2 font-mono text-[11px] text-muted-foreground">{writeMarkdownTable(grid)}</pre>
        </>
      ) : (
        <Button onClick={() => setGrid({ header: ['Column 1', 'Column 2'], rows: [['', '']] })}>Add a table</Button>
      )}
    </div>
  );
}

function ConfirmDemo() {
  const confirm = useConfirm();
  const toast = useToast();
  return (
    <Button
      variant="danger"
      onClick={async () => {
        if (await confirm({ title: 'Delete "Lease agreement"?', body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' })) toast('Moved to the trash');
      }}
    >
      <Trash2 /> Delete…
    </Button>
  );
}

function ActionMenuDemo() {
  const toast = useToast();
  const actions: MenuAction[] = [
    { label: 'Rename…', icon: Pencil, run: () => toast('Rename') },
    { label: 'Duplicate', icon: Copy, run: () => toast('Duplicated') },
    { label: 'Delete', icon: Trash2, danger: true, run: () => toast('Deleted') },
  ];
  return (
    <div className="max-w-sm rounded-md border border-border">
      {['Quarterly plan', 'Reading list', 'Trip to Lisbon'].map((name) => (
        <ActionContextMenu key={name} actions={actions}>
          <div className="group flex h-8 items-center gap-2 border-b border-border px-2 text-[13px] last:border-b-0 hover:bg-hover">
            <FileText className="size-4 text-muted-foreground" />
            <span className="flex-1 truncate">{name}</span>
            <ActionDropdown actions={actions} label="More" align="end" className="flex size-6 items-center justify-center rounded text-faint opacity-0 outline-none hover:bg-hover hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100">
              <MoreHorizontal className="size-3.5" />
            </ActionDropdown>
          </div>
        </ActionContextMenu>
      ))}
      <div className="px-2 py-1.5 text-[11.5px] text-faint">Right-click a row, or use its ⋯ button.</div>
    </div>
  );
}

function TagDemo() {
  const [tags, setTags] = useState(['travel', 'identity']);
  return <TagEditor tags={tags} onChange={setTags} suggestions={[{ name: 'tax', count: 12 }, { name: 'home', count: 8 }, { name: 'legal', count: 3 }, { name: 'travel', count: 5 }]} />;
}

function IconDemo() {
  const [icon, setIcon] = useState<string | null>('rocket:signal');
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <IconPicker value={icon} onChange={setIcon}>
        <Button variant="ghost" size="icon" aria-label="Change icon">
          <NamedIcon icon={icon} />
        </Button>
      </IconPicker>
      <span className="font-mono text-[11.5px] text-muted-foreground">{icon ?? 'null'}</span>
    </div>
  );
}

function MonthDemo() {
  const toast = useToast();
  const [items, setItems] = useState<CalItem[]>([
    { id: '1', date: at(0), title: 'Write the brief', tone: 'bg-blue-soft text-blue' },
    { id: '2', date: at(2), title: 'Design review', tone: 'bg-purple-soft text-purple' },
    { id: '3', date: at(2), title: 'Dentist', tone: 'bg-gray-soft text-muted-foreground' },
    { id: '4', date: at(-3), title: 'Fix date filter', done: true, tone: 'bg-green-soft text-green' },
    { id: '5', date: at(6), title: 'Lease renewal', tone: 'bg-red-soft text-red' },
  ]);
  return (
    <MonthCalendar
      compact
      items={items}
      onOpen={(it) => toast(`Open "${it.title}"`)}
      onMove={(it, date) => setItems((all) => all.map((x) => (x.id === it.id ? { ...x, date } : x)))}
      onAdd={(date) => setItems((all) => [...all, { id: String(Date.now()), date, title: 'New item' }])}
    />
  );
}

function VirtualDemo() {
  return <p className="text-[13px] text-muted-foreground">A hook, used by the database table. Lists over 150 rows render only what is near the view; shorter lists render whole. See Usage below.</p>;
}

export const dataDemos: Record<string, () => ReactNode> = {
  database: DatabaseDemo,
  table: TableDemo,
  confirm: ConfirmDemo,
  'action-menu': ActionMenuDemo,
  'tag-editor': TagDemo,
  'icon-picker': IconDemo,
  'month-calendar': MonthDemo,
  'virtual-rows': VirtualDemo,
};

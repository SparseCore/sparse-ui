import {
  Bot,
  Calendar as CalendarIcon,
  CalendarClock,
  CalendarX2,
  CircleCheck,
  Columns3,
  Copy,
  FileText,
  Filter,
  FolderKanban,
  Hash,
  Home,
  Inbox,
  List,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Tag,
  Trash2,
  Type,
  User,
} from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { CommandPalette } from '@/components/ui/command-palette';
import { DataTable, type Column } from '@/components/ui/data-table';
import { DateField, DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogActions } from '@/components/ui/dialog';
import { Empty } from '@/components/ui/empty';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { Field } from '@/components/ui/field';
import { Highlight } from '@/components/ui/highlight';
import { HoverPreview } from '@/components/ui/hover-preview';
import { Input, Textarea } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { Menu, MenuCheckItem, MenuItem, MenuLabel, MenuSeparator, MenuSub } from '@/components/ui/menu';
import { PageFrame } from '@/components/ui/page-frame';
import { PeekPanel } from '@/components/ui/peek-panel';
import { Pill, TagPill } from '@/components/ui/pill';
import { Popover } from '@/components/ui/popover';
import { Prop } from '@/components/ui/prop';
import { SectionLabel } from '@/components/ui/section-label';
import { Select } from '@/components/ui/select';
import { NavItem, NavSection, Sidebar, WorkspaceHeader } from '@/components/ui/sidebar';
import { Stat } from '@/components/ui/stat';
import { Switch } from '@/components/ui/switch';
import { Tabs } from '@/components/ui/tabs';
import { ThemeSwitch, ThemeToggle } from '@/components/ui/theme-switch';
import { useToast } from '@/components/ui/toast';
import { Tip } from '@/components/ui/tooltip';
import { day, modKey, relative } from '@/lib/utils';

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;

/* Sample data, shared by the table, peek panel and hover card demos. */
interface Doc {
  id: string;
  title: string;
  owner: string;
  status: 'valid' | 'expiring' | 'expired';
  due: string;
  tags: string[];
}
const DOCS: Doc[] = [
  { id: '1', title: 'Passport', owner: 'Mara Quill', status: 'valid', due: '2031-03-14', tags: ['identity', 'travel'] },
  { id: '2', title: 'Driving licence', owner: 'Mara Quill', status: 'expiring', due: '2027-01-20', tags: ['identity'] },
  { id: '3', title: 'Tax return 2025', owner: 'Ivo Brandt', status: 'valid', due: '2026-04-15', tags: ['tax'] },
  { id: '4', title: 'Lease agreement', owner: 'Ivo Brandt', status: 'expired', due: '2026-09-30', tags: ['home', 'legal'] },
];
const STATUS = {
  valid: { tone: 'green', icon: CircleCheck, label: 'Valid' },
  expiring: { tone: 'amber', icon: CalendarClock, label: 'Expiring' },
  expired: { tone: 'red', icon: CalendarX2, label: 'Expired' },
} as const;
const columns: Column<Doc>[] = [
  {
    id: 'title',
    label: 'Name',
    icon: <Type />,
    width: 'minmax(200px,1fr)',
    render: (r) => (
      <>
        <FileText className="size-4 shrink-0 text-blue" />
        <span className="truncate">{r.title}</span>
      </>
    ),
  },
  { id: 'owner', label: 'Owner', icon: <User />, width: '130px', wide: true, render: (r) => <span className="truncate text-muted-foreground">{r.owner}</span> },
  {
    id: 'status',
    label: 'Status',
    icon: <CircleCheck />,
    width: '110px',
    render: (r) => (
      <Pill tone={STATUS[r.status].tone} icon={STATUS[r.status].icon}>
        {STATUS[r.status].label}
      </Pill>
    ),
  },
  { id: 'due', label: 'Expires', icon: <CalendarIcon />, width: '115px', render: (r) => <span className="tabular-nums text-muted-foreground">{day(r.due)}</span> },
  { id: 'tags', label: 'Tags', icon: <Hash />, width: '170px', wide: true, render: (r) => r.tags.map((t) => <TagPill key={t} tag={t} />) },
];

function ButtonDemo() {
  return (
    <div className="space-y-3">
      <Row>
        <Button variant="primary">
          <Plus /> Add files
        </Button>
        <Button>Cancel</Button>
        <Button variant="subtle">Subtle</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">
          <Trash2 /> Delete
        </Button>
        <Button disabled>Disabled</Button>
        <Button variant="primary" loading>
          Save
        </Button>
      </Row>
      <Row>
        <Button size="md">Size md (h-8)</Button>
        <Button size="sm">Size sm (h-7)</Button>
        <Button variant="ghost" size="icon" aria-label="More">
          <MoreHorizontal />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Copy">
          <Copy />
        </Button>
      </Row>
    </div>
  );
}

function InputDemo() {
  return (
    <div className="grid max-w-md gap-2">
      <Input placeholder="Filter" />
      <Input defaultValue="Disabled" disabled />
      <Textarea placeholder="Notes" rows={3} />
    </div>
  );
}

function FieldDemo() {
  return (
    <div className="grid max-w-sm gap-3">
      <Field label="Workspace name" hint="Shown in the sidebar and window title.">
        <Input defaultValue="Acme Docs" />
      </Field>
    </div>
  );
}

function SelectDemo() {
  const [v, setV] = useState('mara');
  return (
    <Select aria-label="Owner" className="w-48" value={v} onChange={(e) => setV(e.target.value)}>
      <option value="">Nobody</option>
      <option value="mara">Mara Quill</option>
      <option value="ivo">Ivo Brandt</option>
    </Select>
  );
}

function CheckboxDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <div className="space-y-2 text-[13px]">
      <label className="flex items-center gap-2">
        <Checkbox checked={a} onCheckedChange={setA} /> Remind me before it expires
      </label>
      <label className="flex items-center gap-2">
        <Checkbox checked={b} onCheckedChange={setB} /> Share with family
      </label>
      <label className="flex items-center gap-2">
        <Checkbox checked="indeterminate" onCheckedChange={() => {}} /> Some selected
      </label>
    </div>
  );
}

function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <Switch label="Sync on start" checked={on} onChange={setOn} /> Sync on start
    </label>
  );
}

function TooltipDemo() {
  return (
    <Row>
      <Tip label="Close (Esc)">
        <Button>Hover me</Button>
      </Tip>
      <Tip label="Edit" side="right">
        <Button variant="ghost" size="icon" aria-label="Edit">
          <Pencil />
        </Button>
      </Tip>
    </Row>
  );
}

function PillDemo() {
  const [active, setActive] = useState<string>();
  return (
    <div className="space-y-3">
      <Row>
        <Pill tone="green" icon={CircleCheck}>
          Valid
        </Pill>
        <Pill tone="amber" icon={CalendarClock}>
          Expiring
        </Pill>
        <Pill tone="red" icon={CalendarX2}>
          Expired
        </Pill>
        <Pill tone="blue" icon={Loader2} spin>
          Indexing
        </Pill>
        <Pill tone="purple" icon={Sparkles}>
          AI summary
        </Pill>
        <Pill tone="signal">Selected</Pill>
        <Pill>Draft</Pill>
      </Row>
      <Row>
        {['travel', 'identity', 'tax', 'home', 'legal'].map((t) => (
          <TagPill key={t} tag={t} active={active === t} onClick={() => setActive(active === t ? undefined : t)} />
        ))}
        <TagPill tag="removable" onRemove={() => {}} />
      </Row>
    </div>
  );
}

function DialogDemo() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename page</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename page" description="Links to this page keep working." width={420}>
        <Field label="Name">
          <Input autoFocus defaultValue="Quarterly plan" />
        </Field>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              setOpen(false);
              toast('Renamed');
            }}
          >
            Rename
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function MenuDemo() {
  const [pinned, setPinned] = useState(true);
  return (
    <Menu
      trigger={
        <Button>
          <MoreHorizontal /> Actions
        </Button>
      }
    >
      <MenuLabel>Page</MenuLabel>
      <MenuItem icon={<Pencil />} shortcut="F2">
        Rename
      </MenuItem>
      <MenuItem icon={<Copy />} shortcut={`${modKey}+D`}>
        Duplicate
      </MenuItem>
      <MenuCheckItem checked={pinned} onCheckedChange={setPinned}>
        Pinned
      </MenuCheckItem>
      <MenuSub icon={<FolderKanban />} label="Move to">
        <MenuItem>Personal</MenuItem>
        <MenuItem>Work</MenuItem>
      </MenuSub>
      <MenuSeparator />
      <MenuItem icon={<Trash2 />} danger>
        Delete
      </MenuItem>
    </Menu>
  );
}

function PopoverDemo() {
  const [s, setS] = useState({ valid: true, expiring: true, expired: false });
  return (
    <Popover
      trigger={
        <Button>
          <Filter /> Filter
        </Button>
      }
      className="w-60"
    >
      <SectionLabel>Status</SectionLabel>
      {(Object.keys(s) as (keyof typeof s)[]).map((k) => (
        <label key={k} className="flex h-8 items-center gap-2">
          <Checkbox checked={s[k]} onCheckedChange={(v) => setS({ ...s, [k]: v })} />
          <Pill tone={STATUS[k].tone} icon={STATUS[k].icon}>
            {STATUS[k].label}
          </Pill>
        </label>
      ))}
    </Popover>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState('all');
  const [view, setView] = useState('list');
  return (
    <div className="space-y-4">
      <Tabs
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'all', label: 'All', count: 128 },
          { value: 'mine', label: 'Mine', count: 12 },
          { value: 'shared', label: 'Shared', count: 4 },
        ]}
      />
      <Tabs
        variant="segmented"
        value={view}
        onValueChange={setView}
        items={[
          { value: 'list', label: 'List', icon: <List /> },
          { value: 'board', label: 'Board', icon: <Columns3 /> },
        ]}
      />
    </div>
  );
}

function DateDemo() {
  const [due, setDue] = useState<string | null>('2027-01-20');
  return (
    <Row>
      <DateField value={due} onChange={setDue} className="w-44" />
      <DatePicker value={due} onChange={setDue}>
        <button type="button" className="h-7 rounded-md px-1.5 text-[13px] tabular-nums hover:bg-hover">
          {due ? day(due) : 'Empty'}
        </button>
      </DatePicker>
    </Row>
  );
}

function CalendarDemo() {
  const [d, setD] = useState<Date | undefined>(new Date());
  return (
    <div className="inline-block rounded-lg border border-border bg-popover">
      <Calendar mode="single" selected={d} onSelect={setD} />
    </div>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <Row>
      <Button onClick={() => toast('Saved 3 files')}>Success toast</Button>
      <Button onClick={() => toast('Could not save "Lease.pdf": the folder is read-only. Pick another folder in Settings.', 'error')}>Error toast</Button>
    </Row>
  );
}

function Boom(): ReactNode {
  throw new Error('Cannot read properties of undefined (reading "title")');
}
function ErrorDemo() {
  const [broken, setBroken] = useState(false);
  return (
    <div className="h-56 rounded-md border border-border">
      <ErrorBoundary resetKey={String(broken)} onHome={() => setBroken(false)}>
        {broken ? (
          <Boom />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Button onClick={() => setBroken(true)}>Break this screen</Button>
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
}

function PaletteDemo() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Row>
        <Button onClick={() => setOpen(true)}>Open palette</Button>
        <span className="flex items-center gap-1 text-[11.5px] text-faint">
          or <Kbd>{modKey}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </Row>
      <CommandPalette
        open={open}
        setOpen={setOpen}
        commands={[
          { id: 'new', keywords: 'create add page', label: 'New page', icon: Plus, run: () => toast('New page') },
          { id: 'ai', keywords: 'ask assistant', label: 'Ask AI', icon: Bot, run: () => toast('Ask AI') },
          { id: 'settings', keywords: 'preferences theme', label: 'Settings', icon: Settings, run: () => toast('Settings') },
        ]}
      />
    </>
  );
}

function HoverDemo() {
  const doc = DOCS[1]!;
  return (
    <p className="text-[13px] text-muted-foreground">
      Renew your{' '}
      <HoverPreview
        card={() => (
          <>
            <div className="paper-bg flex h-36 items-center justify-center">
              <FileText className="size-10 text-faint" strokeWidth={1.25} />
            </div>
            <div className="space-y-2 p-3">
              <div className="font-heading text-[14px] font-bold">{doc.title}</div>
              <Pill tone="amber" icon={CalendarClock}>
                Expiring
              </Pill>
              <div className="grid grid-cols-[64px_1fr] gap-y-1 text-[12px]">
                <span className="text-faint">Owner</span>
                <span>{doc.owner}</span>
                <span className="text-faint">Expires</span>
                <span className="tabular-nums">{day(doc.due)}</span>
              </div>
            </div>
          </>
        )}
      >
        <button type="button" className="font-medium text-foreground underline decoration-border underline-offset-2 hover:decoration-foreground">
          {doc.title}
        </button>
      </HoverPreview>{' '}
      before the trip. Hover the name.
    </p>
  );
}

function StatDemo() {
  return (
    <div className="grid max-w-xl grid-cols-3 gap-2">
      <Stat icon={FileText} label="Documents" value={128} />
      <Stat icon={CalendarClock} label="Expiring" value={3} tone="text-amber" />
      <Stat icon={CalendarX2} label="Expired" value={1} tone="text-red" />
    </div>
  );
}

function TableDemo({ peekable = false }: { peekable?: boolean }) {
  const [peek, setPeek] = useState<string>();
  const [selected, setSelected] = useState(new Set<string>());
  return (
    <div className="flex h-72 flex-col overflow-hidden rounded-md border border-border bg-background pt-2">
      <DataTable label="Documents" rows={DOCS} columns={columns} peek={peekable ? peek : undefined} onPeek={peekable ? setPeek : () => {}} selected={selected} onSelect={setSelected} emptyIcon={FileText} emptyTitle="No documents yet" />
    </div>
  );
}

function SidebarDemo() {
  const [active, setActive] = useState('all');
  return (
    <div className="flex h-96 overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Acme Docs" detail="4 documents" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => {} }]} />}
        onSearch={() => {}}
        nav={
          <>
            <NavItem icon={<Home />} label="Home" active={active === 'home'} onClick={() => setActive('home')} />
            <NavItem icon={<Sparkles className="text-purple" />} label="Ask AI" active={active === 'ai'} onClick={() => setActive('ai')} />
            <NavItem icon={<FileText />} label="All documents" count={4} active={active === 'all'} onClick={() => setActive('all')} />
            <NavItem icon={<Inbox />} label="Inbox" onClick={() => setActive('inbox')} active={active === 'inbox'} trailing={<span className="rounded bg-signal-soft px-1 text-[11px] font-medium tabular-nums text-signal">3</span>} />
          </>
        }
        sections={
          <NavSection title="Status">
            <NavItem icon={<CalendarClock className="text-amber" />} label="Expiring soon" count={1} onClick={() => setActive('soon')} active={active === 'soon'} />
            <NavItem icon={<CalendarX2 className="text-red" />} label="Expired" count={1} onClick={() => setActive('expired')} active={active === 'expired'} />
          </NavSection>
        }
      />
      <div className="flex flex-1 items-center justify-center bg-background text-[13px] text-faint">main surface</div>
    </div>
  );
}

function PeekDemo() {
  const [peek, setPeek] = useState<string | undefined>('2');
  const cur = DOCS.find((d) => d.id === peek);
  const search = useRef<HTMLInputElement>(null);
  return (
    <div className="h-[420px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="All documents"
        actions={<Input ref={search} placeholder="Filter" className="w-40" />}
        side={
          cur && (
            <PeekPanel label={cur.title} onClose={() => setPeek(undefined)}>
              <div className="space-y-3 p-4">
                <div className="font-heading text-[16px] font-bold">{cur.title}</div>
                <SectionLabel>Properties</SectionLabel>
                <Prop icon={User} label="Owner">
                  {cur.owner}
                </Prop>
                <Prop icon={CircleCheck} label="Status">
                  <Pill tone={STATUS[cur.status].tone} icon={STATUS[cur.status].icon}>
                    {STATUS[cur.status].label}
                  </Pill>
                </Prop>
                <Prop icon={Hash} label="Tags">
                  {cur.tags.map((t) => (
                    <TagPill key={t} tag={t} />
                  ))}
                </Prop>
              </div>
            </PeekPanel>
          )
        }
      >
        <DataTable label="Documents" rows={DOCS} columns={columns} peek={peek} onPeek={setPeek} searchRef={search} emptyIcon={FileText} emptyTitle="No documents yet" />
      </PageFrame>
    </div>
  );
}

function PageFrameDemo() {
  return (
    <div className="h-48 overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Documents"
        actions={
          <>
            <Input placeholder="Filter" className="w-48" />
            <Button variant="primary">
              <Plus /> Add files
            </Button>
          </>
        }
      >
        <Empty icon={FileText} title="No documents yet">
          Drop files here or press Add files.
        </Empty>
      </PageFrame>
    </div>
  );
}

function UtilsDemo() {
  return (
    <div className="grid max-w-md grid-cols-[160px_1fr] gap-y-1 text-[13px]">
      <code className="font-mono text-[11.5px] text-muted-foreground">day('2031-03-14')</code>
      <span>{day('2031-03-14')}</span>
      <code className="font-mono text-[11.5px] text-muted-foreground">relative(10 min ago)</code>
      <span>{relative(new Date(Date.now() - 600_000).toISOString())}</span>
      <code className="font-mono text-[11.5px] text-muted-foreground">modKey</code>
      <span>{modKey}</span>
    </div>
  );
}

const SWATCHES = ['background', 'card', 'sidebar', 'muted', 'hover', 'border', 'foreground', 'muted-foreground', 'faint', 'signal'];
const HUES = ['green', 'amber', 'red', 'blue', 'purple', 'teal', 'pink'];
function StyleDemo() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {SWATCHES.map((s) => (
          <div key={s} className="space-y-1">
            <div className="h-10 rounded-md border border-border" style={{ background: `var(--${s})` }} />
            <div className="font-mono text-[11px] text-muted-foreground">{s}</div>
          </div>
        ))}
      </div>
      <Row>
        {HUES.map((h) => (
          <span key={h} className="inline-flex h-5 items-center rounded px-1.5 text-[12px] font-medium" style={{ background: `var(--${h}-soft)`, color: `var(--${h})` }}>
            {h}
          </span>
        ))}
      </Row>
      <div className="space-y-1">
        <div className="font-heading text-[22px] font-bold">Hero 22 Space Mono</div>
        <div className="font-heading text-[14px] font-bold">Page title 14 Space Mono</div>
        <div className="text-[13px]">Body 13 Inter — rows, buttons, inputs. 0123456789</div>
        <div className="text-[12.5px] text-muted-foreground">Cards and descriptions 12.5</div>
        <div className="text-[11.5px] font-medium text-faint">Section label 11.5 faint</div>
      </div>
    </div>
  );
}

function ThemeDemo() {
  return (
    <Row>
      <ThemeSwitch />
      <ThemeToggle />
    </Row>
  );
}

export const demos: Record<string, () => ReactNode> = {
  style: StyleDemo,
  utils: UtilsDemo,
  theme: ThemeDemo,
  button: ButtonDemo,
  input: InputDemo,
  field: FieldDemo,
  select: SelectDemo,
  checkbox: CheckboxDemo,
  switch: SwitchDemo,
  kbd: () => (
    <Row>
      <Kbd>{modKey}</Kbd>
      <Kbd>K</Kbd>
      <span className="w-4" />
      <Kbd>J</Kbd>
      <Kbd>K</Kbd>
      <span className="text-[11.5px] text-faint">move</span>
      <Kbd>Esc</Kbd>
    </Row>
  ),
  tooltip: TooltipDemo,
  pill: PillDemo,
  highlight: () => <Highlight className="text-[13px]" text="Driving licence renewal for Mara" terms={['licence', 'mara']} />,
  prop: () => (
    <div className="max-w-md">
      <Prop icon={User} label="Owner">
        Mara Quill
      </Prop>
      <Prop icon={Tag} label="Tags">
        <TagPill tag="identity" />
        <TagPill tag="travel" />
      </Prop>
      <Prop icon={CalendarIcon} label="Expires">
        <span className="tabular-nums">{day('2031-03-14')}</span>
      </Prop>
    </div>
  ),
  empty: () => (
    <Empty icon={Inbox} title="Inbox is empty">
      New files you drop on the window land here for review.
    </Empty>
  ),
  'section-label': () => (
    <div className="max-w-sm">
      <SectionLabel
        right={
          <Button variant="ghost" size="icon-sm" aria-label="Add">
            <Plus />
          </Button>
        }
      >
        Properties
      </SectionLabel>
    </div>
  ),
  dialog: DialogDemo,
  menu: MenuDemo,
  popover: PopoverDemo,
  tabs: TabsDemo,
  calendar: CalendarDemo,
  'date-picker': DateDemo,
  toast: ToastDemo,
  'error-boundary': ErrorDemo,
  'theme-switch': ThemeDemo,
  'command-palette': PaletteDemo,
  sidebar: SidebarDemo,
  'page-frame': PageFrameDemo,
  'hover-preview': HoverDemo,
  stat: StatDemo,
  'data-table': () => <TableDemo />,
  'peek-panel': PeekDemo,
};

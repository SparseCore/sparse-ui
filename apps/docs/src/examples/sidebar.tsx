import {
  Archive,
  Bot,
  CalendarClock,
  CalendarX2,
  FileText,
  Folder,
  FolderKanban,
  Home,
  Inbox,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CommandPalette, type PaletteCommand } from '@/components/ui/command-palette';
import { Empty } from '@/components/ui/empty';
import { PageHeader } from '@/components/ui/page-frame';
import { NavItem, NavSection, Sidebar, WorkspaceHeader } from '@/components/ui/sidebar';
import { useToast } from '@/components/ui/toast';
import { Tip } from '@/components/ui/tooltip';

function Main({ title }: { title: string }) {
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-background">
      <PageHeader title={title} />
      <Empty icon={FileText} title="Nothing here yet">
        Pages you add to {title} show up here.
      </Empty>
    </main>
  );
}

/** Basic
 * Workspace header, search, the top-level views, then one section of collections. */
export function Basic() {
  const [view, setView] = useState('home');
  const toast = useToast();
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Acme" detail="Mara Quill" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => toast('Settings opened') }]} />}
        onSearch={() => toast('Search opened')}
        nav={
          <>
            <NavItem icon={<Home />} label="Home" active={view === 'home'} onClick={() => setView('home')} />
            <NavItem icon={<Inbox />} label="Inbox" active={view === 'inbox'} onClick={() => setView('inbox')} />
            <NavItem icon={<FileText />} label="All pages" active={view === 'pages'} onClick={() => setView('pages')} />
          </>
        }
        sections={
          <NavSection title="Spaces">
            <NavItem icon={<Folder />} label="Marketing" active={view === 'marketing'} onClick={() => setView('marketing')} />
            <NavItem icon={<Folder />} label="Engineering" active={view === 'engineering'} onClick={() => setView('engineering')} />
          </NavSection>
        }
      />
      <Main title={{ home: 'Home', inbox: 'Inbox', pages: 'All pages', marketing: 'Marketing', engineering: 'Engineering' }[view] ?? 'Home'} />
    </div>
  );
}

/** Counts and badges
 * count shows a quiet total; trailing holds anything else, like an unread badge in signal. */
export function Counts() {
  const [view, setView] = useState('inbox');
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Acme Docs" detail="128 documents" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => {} }]} />}
        onSearch={() => {}}
        nav={
          <>
            <NavItem
              icon={<Inbox />}
              label="Inbox"
              active={view === 'inbox'}
              onClick={() => setView('inbox')}
              trailing={<span className="rounded bg-signal-soft px-1 text-[11px] font-medium tabular-nums text-signal">3</span>}
            />
            <NavItem icon={<FileText />} label="All documents" count={128} active={view === 'all'} onClick={() => setView('all')} />
            <NavItem icon={<Sparkles className="text-purple" />} label="Ask AI" active={view === 'ai'} onClick={() => setView('ai')} />
          </>
        }
        sections={
          <NavSection title="Status">
            <NavItem icon={<CalendarClock className="text-amber" />} label="Expiring soon" count={3} active={view === 'soon'} onClick={() => setView('soon')} />
            <NavItem icon={<CalendarX2 className="text-red" />} label="Expired" count={1} active={view === 'expired'} onClick={() => setView('expired')} />
            <NavItem icon={<Archive />} label="Archived" count={0} active={view === 'archived'} onClick={() => setView('archived')} />
          </NavSection>
        }
      />
      <Main title="Documents" />
    </div>
  );
}

/** Nested pages
 * depth indents an item 14px per level, for a short fixed hierarchy. For pages users arrange, use tree. */
export function Nested() {
  const [page, setPage] = useState('roadmap');
  const item = (id: string, label: string, depth: number, icon = <FileText />) => (
    <NavItem key={id} icon={icon} label={label} depth={depth} active={page === id} onClick={() => setPage(id)} />
  );
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Product" detail="12 pages" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => {} }]} />}
        onSearch={() => {}}
        nav={item('home', 'Home', 0, <Home />)}
        sections={
          <NavSection title="Pages">
            {item('planning', 'Planning', 0, <Folder />)}
            {item('roadmap', 'Roadmap 2027', 1)}
            {item('okrs', 'Team OKRs', 1)}
            {item('research', 'Research', 0, <Folder />)}
            {item('interviews', 'Interviews', 1, <Folder />)}
            {item('acme', 'Acme Corp, 3 Dec', 2)}
            {item('northwind', 'Northwind, 9 Dec', 2)}
          </NavSection>
        }
      />
      <Main title="Roadmap 2027" />
    </div>
  );
}

const PROJECTS = [
  { id: 'launch', name: 'Q3 launch', tone: 'text-blue', count: 14 },
  { id: 'site', name: 'Website refresh', tone: 'text-teal', count: 9 },
  { id: 'hiring', name: 'Hiring', tone: 'text-pink', count: 4 },
];

/** Collapsible sections
 * Click a section title to fold it; initiallyOpen={false} starts it folded. Groups keep a stable hue. */
export function Sections() {
  const [view, setView] = useState('launch');
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Acme" detail="Mara Quill" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => {} }]} />}
        onSearch={() => {}}
        nav={<NavItem icon={<Home />} label="Home" active={view === 'home'} onClick={() => setView('home')} />}
        sections={
          <>
            <NavSection title="Favorites">
              <NavItem icon={<Star />} label="Weekly sync notes" active={view === 'sync'} onClick={() => setView('sync')} />
            </NavSection>
            <NavSection title="Projects">
              {PROJECTS.map((p) => (
                <NavItem key={p.id} icon={<Folder className={p.tone} />} label={p.name} count={p.count} active={view === p.id} onClick={() => setView(p.id)} />
              ))}
            </NavSection>
            <NavSection title="Archive" initiallyOpen={false}>
              <NavItem icon={<Archive />} label="Q2 launch" onClick={() => setView('q2')} active={view === 'q2'} />
              <NavItem icon={<Archive />} label="Old website" onClick={() => setView('old')} active={view === 'old'} />
            </NavSection>
          </>
        }
      />
      <Main title={PROJECTS.find((p) => p.id === view)?.name ?? 'Home'} />
    </div>
  );
}

/** Custom footer
 * footer replaces the New button; the theme toggle stays on the right. */
export function Footer() {
  const [view, setView] = useState('home');
  const toast = useToast();
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={
          <WorkspaceHeader
            name="Acme"
            detail="Team plan"
            icon={FolderKanban}
            menu={[
              { label: 'Invite people', icon: UserPlus, onSelect: () => toast('Invite link copied') },
              { label: 'Settings', icon: Settings, onSelect: () => toast('Settings opened') },
              { label: 'Log out', icon: LogOut, onSelect: () => toast('Logged out') },
            ]}
          />
        }
        onSearch={() => {}}
        nav={
          <>
            <NavItem icon={<Home />} label="Home" active={view === 'home'} onClick={() => setView('home')} />
            <NavItem icon={<Users />} label="Members" count={8} active={view === 'members'} onClick={() => setView('members')} />
            <NavItem icon={<Trash2 />} label="Trash" active={view === 'trash'} onClick={() => setView('trash')} />
          </>
        }
        footer={
          <>
            <button type="button" className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-[13px] hover:bg-hover">
              <Avatar name="Mara Quill" size="xs" />
              <span className="truncate">Mara Quill</span>
            </button>
            <Tip label="Settings">
              <Button variant="ghost" size="icon" aria-label="Settings" onClick={() => toast('Settings opened')}>
                <Settings />
              </Button>
            </Tip>
          </>
        }
      />
      <Main title={{ home: 'Home', members: 'Members', trash: 'Trash' }[view] ?? 'Home'} />
    </div>
  );
}

/** Search opens the palette
 * The search row is a shortcut to the command palette, not a separate search box. */
export function WithPalette() {
  const [palette, setPalette] = useState(false);
  const [view, setView] = useState('home');
  const toast = useToast();
  const commands: PaletteCommand[] = [
    { id: 'home', keywords: 'go home start', label: 'Go to Home', icon: Home, run: () => setView('home') },
    { id: 'inbox', keywords: 'go inbox', label: 'Go to Inbox', icon: Inbox, run: () => setView('inbox') },
    { id: 'new', keywords: 'new page create add', label: 'New page', icon: Plus, run: () => toast('Page created') },
    { id: 'ai', keywords: 'ask ai assistant', label: 'Ask AI', icon: Bot, run: () => toast('Assistant opened') },
  ];
  return (
    <div className="flex h-[420px] overflow-hidden rounded-md border border-border">
      <Sidebar
        header={<WorkspaceHeader name="Acme" detail="Mara Quill" icon={FolderKanban} menu={[{ label: 'Settings', icon: Settings, onSelect: () => {} }]} />}
        onSearch={() => setPalette(true)}
        nav={
          <>
            <NavItem icon={<Home />} label="Home" active={view === 'home'} onClick={() => setView('home')} />
            <NavItem icon={<Inbox />} label="Inbox" active={view === 'inbox'} onClick={() => setView('inbox')} />
          </>
        }
      />
      <Main title={view === 'inbox' ? 'Inbox' : 'Home'} />
      {palette && <CommandPalette open={palette} setOpen={setPalette} commands={commands} />}
    </div>
  );
}

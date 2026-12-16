import { Calendar, Copy, FileText, Folder, Link2, MoreHorizontal, Plus, Share2, Star, Trash2, User } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Menu, MenuItem, MenuSeparator } from '@/components/ui/menu';
import { PageFrame, PageHeader } from '@/components/ui/page-frame';
import { Prop } from '@/components/ui/prop';
import { SectionLabel } from '@/components/ui/section-label';
import { Tabs } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { Tip } from '@/components/ui/tooltip';
import { day, relative } from '@/lib/utils';

/** Basic
 * A title, a filter and the one primary action, over a body that can be empty. */
export function Basic() {
  return (
    <div className="h-[260px] overflow-hidden rounded-md border border-border bg-background">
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

const NOTES = [
  { id: '1', title: 'Weekly sync, 9 Dec', edited: Date.now() - 12 * 60_000 },
  { id: '2', title: 'Pricing page copy', edited: Date.now() - 3 * 3_600_000 },
  { id: '3', title: 'Interview notes: Northwind', edited: Date.now() - 26 * 3_600_000 },
  { id: '4', title: 'Release checklist', edited: Date.now() - 3 * 86_400_000 },
  { id: '5', title: 'Hiring plan 2027', edited: Date.now() - 6 * 86_400_000 },
  { id: '6', title: 'Q3 retro', edited: Date.now() - 11 * 86_400_000 },
  { id: '7', title: 'Brand guidelines', edited: Date.now() - 19 * 86_400_000 },
  { id: '8', title: 'Onboarding checklist', edited: Date.now() - 24 * 86_400_000 },
];

/** Scrolling body
 * The header stays; give the body min-h-0 flex-1 overflow-y-auto so only it scrolls. */
export function ScrollingBody() {
  return (
    <div className="h-[260px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Notes"
        actions={
          <Button variant="primary">
            <Plus /> New note
          </Button>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
          {NOTES.map((n) => (
            <button key={n.id} type="button" className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] hover:bg-hover">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{n.title}</span>
              <span className="text-[11.5px] tabular-nums text-faint">{relative(new Date(n.edited).toISOString())}</span>
            </button>
          ))}
        </div>
      </PageFrame>
    </div>
  );
}

/** Breadcrumb title
 * title takes any node. A breadcrumb tells where a nested page sits; reset the heading font on it. */
export function BreadcrumbTitle() {
  const toast = useToast();
  return (
    <div className="h-[200px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title={
          <Breadcrumb
            className="font-sans font-normal"
            items={[
              { label: 'Marketing', icon: <Folder />, onClick: () => toast('Opened Marketing') },
              { label: 'Launches', onClick: () => toast('Opened Launches') },
              { label: 'Q3 launch plan' },
            ]}
          />
        }
        actions={
          <Button>
            <Share2 /> Share
          </Button>
        }
      >
        <div className="px-6 py-4 text-[13px] text-muted-foreground">The launch moves to 14 Mar. Owners update their sections by Friday.</div>
      </PageFrame>
    </div>
  );
}

/** Page actions
 * Icon buttons with tooltips for frequent actions, the rest in a ⋯ menu. Delete asks first. */
export function PageActions() {
  const [starred, setStarred] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const remove = async () => {
    if (!(await confirm({ title: 'Delete "Release checklist"?', body: 'The page moves to the trash for 30 days.', action: 'Move to trash' }))) return;
    setDeleted(true);
  };
  return (
    <div className="h-[200px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Release checklist"
        actions={
          <>
            <Tip label={starred ? 'Remove from favorites' : 'Add to favorites'}>
              <Button variant="ghost" size="icon" aria-label={starred ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={starred} onClick={() => setStarred(!starred)}>
                <Star className={starred ? 'fill-current text-amber' : undefined} />
              </Button>
            </Tip>
            <Tip label="Copy link">
              <Button variant="ghost" size="icon" aria-label="Copy link" onClick={() => toast('Link copied')}>
                <Link2 />
              </Button>
            </Tip>
            <Menu
              align="end"
              trigger={
                <Button variant="ghost" size="icon" aria-label="More actions">
                  <MoreHorizontal />
                </Button>
              }
            >
              <MenuItem icon={<Copy />} onSelect={() => toast('Page duplicated')}>
                Duplicate
              </MenuItem>
              <MenuSeparator />
              <MenuItem icon={<Trash2 />} danger onSelect={remove}>
                Delete
              </MenuItem>
            </Menu>
          </>
        }
      >
        {deleted ? (
          <Empty icon={Trash2} title="Page moved to the trash">
            Restore it from Trash within 30 days.
          </Empty>
        ) : (
          <div className="px-6 py-4 text-[13px] text-muted-foreground">Freeze the branch, run the smoke tests, then write the release notes.</div>
        )}
      </PageFrame>
    </div>
  );
}

/** With a side column
 * side sits to the right of the header and body, for details that stay open. Keep the body at least 440px wide. */
export function WithSide() {
  return (
    <div className="h-[260px] overflow-hidden rounded-md border border-border bg-background">
      <PageFrame
        title="Lease agreement"
        actions={<Button>Edit</Button>}
        side={
          <aside className="w-64 shrink-0 space-y-1 border-l border-border bg-sidebar p-3" aria-label="Details">
            <SectionLabel>Details</SectionLabel>
            <Prop icon={User} label="Owner">
              Ivo Brandt
            </Prop>
            <Prop icon={Calendar} label="Ends">
              <span className="tabular-nums">{day('2027-09-30')}</span>
            </Prop>
          </aside>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 text-[13px] text-muted-foreground">
          The tenant pays rent on the first working day of each month. Notice is three months, in writing.
        </div>
      </PageFrame>
    </div>
  );
}

/** Header with tabs
 * PageHeader alone, when the page lays out its own body: here a tab strip under the title. */
export function HeaderWithTabs() {
  const [tab, setTab] = useState('open');
  return (
    <div className="flex h-[260px] flex-col overflow-hidden rounded-md border border-border bg-background">
      <PageHeader title="Issues">
        <Button variant="primary">
          <Plus /> New issue
        </Button>
      </PageHeader>
      <Tabs
        aria-label="Issue status"
        className="px-6"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'open', label: 'Open', count: 0 },
          { value: 'closed', label: 'Closed', count: 42 },
        ]}
      />
      {tab === 'open' ? (
        <Empty icon={FileText} title="No open issues">
          New issues from the team land here.
        </Empty>
      ) : (
        <div className="px-6 py-4 text-[13px] text-muted-foreground">42 closed issues.</div>
      )}
    </div>
  );
}

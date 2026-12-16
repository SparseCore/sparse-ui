import { FileText, Folder, Home, MoreHorizontal, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumb, type Crumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';

const PATH = ['Workspace', 'Projects', 'Website relaunch', 'Launch plan'];

/** Breadcrumb
 * Where the page sits. Earlier crumbs go back up; the last one is the current page and not a link. */
export function Basic() {
  const [depth, setDepth] = useState(PATH.length);
  const items: Crumb[] = PATH.slice(0, depth).map((label, i) => ({ label, onClick: () => setDepth(i + 1) }));
  return <Breadcrumb items={items} />;
}

/** With icons
 * A 14px icon per crumb, when the path mixes kinds of things (a workspace, folders, a page). */
export function Icons() {
  return (
    <Breadcrumb
      items={[
        { label: 'Home', icon: <Home />, onClick: () => {} },
        { label: 'Contracts', icon: <Folder />, onClick: () => {} },
        { label: 'Lease agreement', icon: <FileText /> },
      ]}
    />
  );
}

const DEEP = ['Workspace', 'Clients', 'Northwind', '2027', 'Q1', 'Invoices', 'Invoice 0142'];

/** Long path
 * Past max crumbs the middle folds into a "⋯" menu. The first crumb and the last ones stay. */
export function LongPath() {
  const [depth, setDepth] = useState(DEEP.length);
  const items: Crumb[] = DEEP.slice(0, depth).map((label, i) => ({ label, icon: i === 0 ? <Home /> : undefined, onClick: () => setDepth(i + 1) }));
  return (
    <div className="space-y-2">
      <Breadcrumb items={items} max={4} />
      {depth < DEEP.length && (
        <Button variant="ghost" size="sm" onClick={() => setDepth(DEEP.length)}>
          Back to {DEEP[DEEP.length - 1]}
        </Button>
      )}
    </div>
  );
}

/** As links
 * Give href when each crumb is a real address, so it opens in a new tab with a middle click. */
export function Links() {
  return (
    <Breadcrumb
      items={[
        { label: 'Docs', href: '#breadcrumb' },
        { label: 'Components', href: '#breadcrumb' },
        { label: 'Breadcrumb' },
      ]}
    />
  );
}

/** In a page header
 * On the left of an h-12 header, page actions on the right. A long name truncates instead of wrapping. */
export function Header() {
  return (
    <div className="flex h-12 w-full max-w-xl items-center gap-2 border-b border-border px-3">
      <Breadcrumb
        className="flex-1"
        items={[
          { label: 'Projects', onClick: () => {} },
          { label: 'Website relaunch', onClick: () => {} },
          { label: 'Launch plan and checklist for the press day' },
        ]}
      />
      <Button>
        <Share2 /> Share
      </Button>
      <Button variant="ghost" size="icon" aria-label="More">
        <MoreHorizontal />
      </Button>
    </div>
  );
}

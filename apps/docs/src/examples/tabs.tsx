import { Activity, CalendarDays, Columns3, FileText, List, MessageSquare, Plus, Settings } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tabs';

/** Tabs
 * Switch between panels of one record. Tabs only hold the value; render the panel yourself. */
export function Basic() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="w-full max-w-md">
      <Tabs
        value={tab}
        onValueChange={setTab}
        aria-label="Project"
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'tasks', label: 'Tasks' },
          { value: 'files', label: 'Files' },
        ]}
      />
      <div className="py-3 text-[13px] text-muted-foreground">
        {tab === 'overview' && 'Website relaunch, owned by Mara Lind. Due 20 Jan 2027.'}
        {tab === 'tasks' && '8 open tasks, 3 due this week.'}
        {tab === 'files' && '14 files, last added 2 h ago.'}
      </div>
    </div>
  );
}

/** With counts
 * A faint count after each label. Tabs keep their width when the counts change. */
export function Counts() {
  const [tab, setTab] = useState('all');
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      aria-label="Documents"
      className="w-full max-w-md"
      items={[
        { value: 'all', label: 'All', count: 128 },
        { value: 'mine', label: 'Mine', count: 12 },
        { value: 'shared', label: 'Shared', count: 4 },
        { value: 'trash', label: 'Trash', count: 0 },
      ]}
    />
  );
}

/** With icons
 * A 14px icon before the label, when the icons help tell the tabs apart. */
export function Icons() {
  const [tab, setTab] = useState('notes');
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      aria-label="Record"
      className="w-full max-w-md"
      items={[
        { value: 'notes', label: 'Notes', icon: <FileText /> },
        { value: 'comments', label: 'Comments', icon: <MessageSquare />, count: 3 },
        { value: 'activity', label: 'Activity', icon: <Activity /> },
        { value: 'settings', label: 'Settings', icon: <Settings /> },
      ]}
    />
  );
}

/** Segmented
 * A small switch on a muted well for a view mode of the same data: list, board, calendar. */
export function Segmented() {
  const [view, setView] = useState('list');
  return (
    <Tabs
      variant="segmented"
      value={view}
      onValueChange={setView}
      aria-label="View"
      items={[
        { value: 'list', label: 'List', icon: <List /> },
        { value: 'board', label: 'Board', icon: <Columns3 /> },
        { value: 'calendar', label: 'Calendar', icon: <CalendarDays /> },
      ]}
    />
  );
}

/** Disabled tab
 * A tab that has nothing yet stays in place, dimmed, so the strip does not change shape. */
export function Disabled() {
  const [tab, setTab] = useState('details');
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      aria-label="Invoice"
      className="w-full max-w-md"
      items={[
        { value: 'details', label: 'Details' },
        { value: 'payments', label: 'Payments', count: 2 },
        { value: 'reminders', label: 'Reminders', disabled: true },
      ]}
    />
  );
}

/** In a panel toolbar
 * Tabs on the left of an h-9 toolbar, the panel's action on the right, on the same hairline. */
export function Toolbar() {
  const [tab, setTab] = useState('open');
  return (
    <div className="flex w-full max-w-lg items-stretch border-b border-border">
      <Tabs
        value={tab}
        onValueChange={setTab}
        aria-label="Tasks"
        className="border-b-0"
        items={[
          { value: 'open', label: 'Open', count: 8 },
          { value: 'done', label: 'Done', count: 21 },
        ]}
      />
      <div className="ml-auto flex items-center">
        <Button variant="ghost" size="sm">
          <Plus /> New task
        </Button>
      </div>
    </div>
  );
}

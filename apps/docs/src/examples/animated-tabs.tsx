import { CalendarDays, Columns3, List } from 'lucide-react';
import { useState } from 'react';
import { AnimatedTabs } from '@/components/ui/animated-tabs';

/** Line
 * The underline slides to the chosen tab. Counts sit next to the label and never change the tab's width. */
export function Line() {
  const [tab, setTab] = useState('all');
  return (
    <AnimatedTabs
      value={tab}
      onValueChange={setTab}
      aria-label="Filter issues"
      items={[
        { value: 'all', label: 'All', count: 128 },
        { value: 'mine', label: 'Assigned to me', count: 12 },
        { value: 'review', label: 'In review', count: 4 },
        { value: 'done', label: 'Done', count: 96 },
      ]}
    />
  );
}

/** Segmented view switch
 * The raised segment slides between view modes. Use it where the view switch is the main control of the page. */
export function Segmented() {
  const [view, setView] = useState('list');
  return (
    <AnimatedTabs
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

const INBOX = {
  unread: ['Invoice 10482 from Hetzner', 'Lease renewal reminder'],
  flagged: ['Passport expires in 60 days'],
  archived: ['Tax return 2025 filed', 'Insurance policy renewed', 'Dentist receipt'],
};

/** With a panel
 * Render the panel yourself from the value. Disable a tab that has nothing to show yet. */
export function WithPanel() {
  const [tab, setTab] = useState<keyof typeof INBOX>('unread');
  return (
    <div className="w-96 rounded-lg border border-border bg-card px-3">
      <AnimatedTabs
        value={tab}
        onValueChange={(v) => setTab(v as keyof typeof INBOX)}
        aria-label="Inbox"
        items={[
          { value: 'unread', label: 'Unread', count: INBOX.unread.length },
          { value: 'flagged', label: 'Flagged', count: INBOX.flagged.length },
          { value: 'archived', label: 'Archived', count: INBOX.archived.length },
          { value: 'spam', label: 'Spam', count: 0, disabled: true },
        ]}
      />
      <ul role="tabpanel" className="h-24 space-y-1 py-2.5 text-[12.5px]">
        {INBOX[tab].map((m) => (
          <li key={m} className="truncate">
            {m}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** In a toolbar
 * Two strips side by side keep their own indicators: each AnimatedTabs has its own layout group. */
export function InToolbar() {
  const [range, setRange] = useState('week');
  const [view, setView] = useState('list');
  return (
    <div className="flex w-[560px] items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2">
      <AnimatedTabs
        variant="segmented"
        value={range}
        onValueChange={setRange}
        aria-label="Range"
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <AnimatedTabs
        variant="segmented"
        value={view}
        onValueChange={setView}
        aria-label="View"
        items={[
          { value: 'list', label: 'List', icon: <List /> },
          { value: 'board', label: 'Board', icon: <Columns3 /> },
        ]}
      />
    </div>
  );
}

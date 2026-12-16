import { AlignCenter, AlignLeft, AlignRight, Bold, Calendar, Code, Italic, Kanban, List, Strikethrough, Underline } from 'lucide-react';
import { useState } from 'react';
import { ToggleGroup } from '@/components/ui/toggle-group';

/** Toggle group
 * Switch the view or mode of what is already on screen. For panels of different content, use Tabs. */
export function Basic() {
  const [range, setRange] = useState('week');
  return (
    <ToggleGroup
      value={range}
      onValueChange={setRange}
      aria-label="Range"
      items={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ]}
    />
  );
}

/** With icon and label
 * showLabel puts the words next to the icon, for a view switch in a toolbar. */
export function WithLabel() {
  const [view, setView] = useState('board');
  return (
    <ToggleGroup
      value={view}
      onValueChange={setView}
      aria-label="View"
      items={[
        { value: 'list', label: 'List', icon: <List />, showLabel: true },
        { value: 'board', label: 'Board', icon: <Kanban />, showLabel: true },
        { value: 'calendar', label: 'Calendar', icon: <Calendar />, showLabel: true },
      ]}
    />
  );
}

/** Icon only
 * The label becomes the accessible name and the tooltip. */
export function IconOnly() {
  const [align, setAlign] = useState('left');
  return (
    <ToggleGroup
      value={align}
      onValueChange={setAlign}
      aria-label="Text alignment"
      items={[
        { value: 'left', label: 'Align left', icon: <AlignLeft /> },
        { value: 'center', label: 'Align center', icon: <AlignCenter /> },
        { value: 'right', label: 'Align right', icon: <AlignRight /> },
      ]}
    />
  );
}

/** Multiple
 * Several can be on at once, like text marks. Clicking an active item turns it off. */
export function Multiple() {
  const [marks, setMarks] = useState<string[]>(['bold']);
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup
        multiple
        value={marks}
        onValueChange={setMarks}
        aria-label="Text style"
        items={[
          { value: 'bold', label: 'Bold', icon: <Bold /> },
          { value: 'italic', label: 'Italic', icon: <Italic /> },
          { value: 'underline', label: 'Underline', icon: <Underline /> },
          { value: 'strike', label: 'Strikethrough', icon: <Strikethrough /> },
          { value: 'code', label: 'Code', icon: <Code /> },
        ]}
      />
      <span className="text-[11.5px] text-faint">{marks.length ? marks.join(', ') : 'Plain text'}</span>
    </div>
  );
}

/** Disabled item
 * An option that does not apply right now stays in place, dimmed. */
export function DisabledItem() {
  const [view, setView] = useState('list');
  return (
    <ToggleGroup
      value={view}
      onValueChange={setView}
      aria-label="View"
      items={[
        { value: 'list', label: 'List', icon: <List />, showLabel: true },
        { value: 'board', label: 'Board', icon: <Kanban />, showLabel: true },
        { value: 'calendar', label: 'Calendar', icon: <Calendar />, showLabel: true, disabled: true },
      ]}
    />
  );
}

/** Controls what it shows
 * The choice changes the content below at once, with no Save button. */
export function Controlled() {
  const [unit, setUnit] = useState('c');
  const temps = [
    { city: 'Lisbon', c: 19 },
    { city: 'Oslo', c: 4 },
    { city: 'Tokyo', c: 12 },
  ];
  return (
    <div className="w-64 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11.5px] text-faint">Today</span>
        <ToggleGroup
          value={unit}
          onValueChange={setUnit}
          aria-label="Unit"
          items={[
            { value: 'c', label: '°C' },
            { value: 'f', label: '°F' },
          ]}
        />
      </div>
      <div className="divide-y divide-border rounded-md border border-border">
        {temps.map((t) => (
          <div key={t.city} className="flex h-8 items-center justify-between px-2 text-[13px]">
            <span>{t.city}</span>
            <span className="font-mono tabular-nums">{unit === 'c' ? `${t.c} °C` : `${Math.round((t.c * 9) / 5 + 32)} °F`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

import { Folder, SmilePlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { IconPicker, NamedIcon } from '@/components/ui/icon-picker';

/** Icon picker
 * Any button can open it. The value is a string like "rocket:blue", so it fits in any database column. */
export function Basic() {
  const [icon, setIcon] = useState<string | null>('rocket:signal');
  return (
    <div className="flex items-center gap-2">
      <IconPicker value={icon} onChange={setIcon}>
        <Button variant="ghost" size="icon" aria-label="Change icon">
          <NamedIcon icon={icon} />
        </Button>
      </IconPicker>
      <span className="font-mono text-[11.5px] text-muted-foreground">{icon ?? 'null'}</span>
    </div>
  );
}

/** Page title
 * Like a page header: a large icon before the title. Remove in the picker clears it and "Add icon" comes back. */
export function PageTitle() {
  const [icon, setIcon] = useState<string | null>('book-open:green');
  const [title, setTitle] = useState('Reading list');
  return (
    <div className="w-96 space-y-1">
      {!icon && (
        <IconPicker value={icon} onChange={setIcon}>
          <Button variant="ghost" size="sm" className="text-faint">
            <SmilePlus /> Add icon
          </Button>
        </IconPicker>
      )}
      <div className="flex items-center gap-2">
        {icon && (
          <IconPicker value={icon} onChange={setIcon}>
            <button type="button" aria-label="Change icon" className="flex size-9 items-center justify-center rounded-md hover:bg-hover">
              <NamedIcon icon={icon} className="size-6" />
            </button>
          </IconPicker>
        )}
        <input
          aria-label="Page title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
          className="min-w-0 flex-1 bg-transparent font-heading text-[22px] font-bold outline-none placeholder:text-faint"
        />
      </div>
    </div>
  );
}

interface Project {
  id: string;
  name: string;
  icon: string | null;
}

/** In a list
 * Each record keeps its own icon string. Click an icon to change it. */
export function InList() {
  const [projects, setProjects] = useState<Project[]>([
    { id: 'p1', name: 'Website relaunch', icon: 'globe:blue' },
    { id: 'p2', name: 'Hiring 2031', icon: 'users:purple' },
    { id: 'p3', name: 'Office move', icon: null },
  ]);
  const setIcon = (id: string, icon: string | null) => setProjects((all) => all.map((p) => (p.id === id ? { ...p, icon } : p)));
  return (
    <div className="w-72 rounded-md border border-border p-1">
      {projects.map((p) => (
        <div key={p.id} className="flex h-8 items-center gap-1.5 rounded-md px-1 text-[13px] hover:bg-hover">
          <IconPicker value={p.icon} onChange={(i) => setIcon(p.id, i)}>
            <button type="button" aria-label={`Change icon of ${p.name}`} className="flex size-6 items-center justify-center rounded hover:bg-card">
              <NamedIcon icon={p.icon} fallback={Folder} />
            </button>
          </IconPicker>
          <span className="min-w-0 flex-1 truncate">{p.name}</span>
        </div>
      ))}
    </div>
  );
}

/** Drawing a stored icon
 * NamedIcon draws the string anywhere. No icon, or an unknown name, falls back to a muted document (or the fallback you pass). */
export function Drawing() {
  const stored = ['rocket:signal', 'bug:red', 'lightbulb:amber', 'leaf:green', 'calendar', null, 'not-an-icon'];
  return (
    <div className="flex flex-wrap gap-3">
      {stored.map((icon, i) => (
        <div key={i} className="flex h-8 items-center gap-1.5 rounded-md border border-border px-2">
          <NamedIcon icon={icon} />
          <span className="font-mono text-[11.5px] text-muted-foreground">{icon ?? 'null'}</span>
        </div>
      ))}
    </div>
  );
}

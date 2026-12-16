import { ArrowRight, Bold, ChevronDown, Download, ExternalLink, Italic, Pencil, Plus, Settings, Trash2, Underline } from 'lucide-react';
import { useState } from 'react';
import { Button, ButtonGroup, buttonVariants } from '@/components/ui/button';
import { Menu, MenuItem } from '@/components/ui/menu';
import { Tip } from '@/components/ui/tooltip';

/** Variants
 * One primary per view. Default is the workhorse, ghost for toolbars, subtle for a quiet fill, danger for deletes. */
export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary">Create project</Button>
      <Button>Default</Button>
      <Button variant="subtle">Subtle</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
    </div>
  );
}

/** Sizes
 * sm (h-7) is the default; md (h-8) matches inputs in a form row. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="icon" aria-label="Settings">
        <Settings />
      </Button>
      <Button size="icon-sm" aria-label="Settings">
        <Settings />
      </Button>
    </div>
  );
}

/** With icon
 * Lucide icons size themselves (16px, 14px in icon-sm). Put a leading icon before the label, an arrow after it. */
export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary">
        <Plus /> New page
      </Button>
      <Button>
        <Download /> Export
      </Button>
      <Button variant="ghost">
        Continue <ArrowRight />
      </Button>
      <Button variant="danger">
        <Trash2 /> Delete
      </Button>
    </div>
  );
}

/** Icon only
 * Always give an aria-label, and a tooltip with the same words. */
export function IconOnly() {
  return (
    <div className="flex items-center gap-1">
      <Tip label="Edit">
        <Button variant="ghost" size="icon" aria-label="Edit">
          <Pencil />
        </Button>
      </Tip>
      <Tip label="Settings">
        <Button variant="ghost" size="icon" aria-label="Settings">
          <Settings />
        </Button>
      </Tip>
      <Tip label="Delete">
        <Button variant="ghost" size="icon" aria-label="Delete" className="hover:text-red">
          <Trash2 />
        </Button>
      </Tip>
    </div>
  );
}

/** Loading
 * The label stays, a spinner shows and the button is disabled until the server answers. */
export function Loading() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <div className="flex items-center gap-2">
      <Button variant="primary" loading={saving} onClick={save}>
        Save changes
      </Button>
      <Button loading>Syncing</Button>
    </div>
  );
}

/** Disabled
 * Prefer a tooltip that says why, over a silent disabled button. */
export function Disabled() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="primary" disabled>
        Publish
      </Button>
      <Tip label="Add a title first">
        <span tabIndex={0}>
          <Button disabled>Share</Button>
        </span>
      </Tip>
    </div>
  );
}

/** Button group
 * Joined buttons for a small toolbar or a split button. */
export function Group() {
  const [marks, setMarks] = useState<string[]>(['bold']);
  const toggle = (m: string) => setMarks((all) => (all.includes(m) ? all.filter((x) => x !== m) : [...all, m]));
  const on = (m: string) => (marks.includes(m) ? 'bg-hover text-foreground' : '');
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="Text style">
        <Button size="icon" aria-label="Bold" aria-pressed={marks.includes('bold')} className={on('bold')} onClick={() => toggle('bold')}>
          <Bold />
        </Button>
        <Button size="icon" aria-label="Italic" aria-pressed={marks.includes('italic')} className={on('italic')} onClick={() => toggle('italic')}>
          <Italic />
        </Button>
        <Button size="icon" aria-label="Underline" aria-pressed={marks.includes('underline')} className={on('underline')} onClick={() => toggle('underline')}>
          <Underline />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Pages">
        <Button>Previous</Button>
        <Button>1</Button>
        <Button className="bg-hover">2</Button>
        <Button>Next</Button>
      </ButtonGroup>
    </div>
  );
}

/** Split button
 * The main action, and a menu with the others. */
export function Split() {
  return (
    <ButtonGroup aria-label="Export">
      <Button>
        <Download /> Export
      </Button>
      <Menu
        trigger={
          <Button size="icon" aria-label="More export options">
            <ChevronDown />
          </Button>
        }
      >
        <MenuItem>Export as Markdown</MenuItem>
        <MenuItem>Export as PDF</MenuItem>
        <MenuItem>Export as CSV</MenuItem>
      </Menu>
    </ButtonGroup>
  );
}

/** As a link
 * buttonVariants gives a link the button look. Use it when the action opens a page. */
export function AsLink() {
  return (
    <a href="https://github.com/SparseCore/sparse-ui" target="_blank" rel="noreferrer" className={buttonVariants({ variant: 'default' })}>
      Open on GitHub <ExternalLink />
    </a>
  );
}

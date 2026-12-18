import { ArrowRight, Bold, Check, ChevronDown, Download, ExternalLink, Italic, Pencil, Plus, Send, Settings, Sparkles, Trash2, TriangleAlert, Underline, X } from 'lucide-react';
import { useState } from 'react';
import { Button, ButtonGroup, buttonVariants, type ButtonTone } from '@/components/ui/button';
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

/** Tones
 * tone colours a solid button for meaning: green approves, red deletes, blue sends, amber warns, purple is AI. */
export function Tones() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary">
        <Plus /> New
      </Button>
      <Button variant="primary" tone="green">
        <Check /> Approve
      </Button>
      <Button variant="primary" tone="blue">
        <Send /> Send
      </Button>
      <Button variant="primary" tone="amber">
        <TriangleAlert /> Force sync
      </Button>
      <Button variant="primary" tone="red">
        <Trash2 /> Delete
      </Button>
      <Button variant="primary" tone="purple">
        <Sparkles /> Summarize
      </Button>
      <Button variant="primary" tone="teal">
        Assign
      </Button>
      <Button variant="primary" tone="pink">
        Tag
      </Button>
    </div>
  );
}

const TONES: ButtonTone[] = ['signal', 'green', 'blue', 'amber', 'red', 'purple', 'teal', 'pink'];

/** Tone on every variant
 * The same tone works on each variant: a solid, a soft tint, a bordered button and a ghost. */
export function ToneVariants() {
  return (
    <div className="grid w-fit grid-cols-[auto_repeat(4,auto)] items-center gap-x-2 gap-y-1.5 text-[12px] text-muted-foreground">
      <span />
      <span>primary</span>
      <span>subtle</span>
      <span>default</span>
      <span>ghost</span>
      {TONES.map((t) => (
        <div key={t} className="contents">
          <span className="pr-2">{t}</span>
          <Button variant="primary" tone={t}>Save</Button>
          <Button variant="subtle" tone={t}>Save</Button>
          <Button tone={t}>Save</Button>
          <Button variant="ghost" tone={t}>Save</Button>
        </div>
      ))}
    </div>
  );
}

/** Approve or reject
 * A review row: the two outcomes carry their meaning in colour and in the label, so colour is never the only cue. */
export function ApproveReject() {
  const [state, setState] = useState<'open' | 'approved' | 'rejected'>('open');
  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border px-3 py-2 text-[13px]">
      <span className="min-w-0 flex-1 truncate">Expense: team dinner, Lisbon, €412</span>
      {state === 'open' ? (
        <>
          <Button variant="subtle" tone="red" onClick={() => setState('rejected')}>
            <X /> Reject
          </Button>
          <Button variant="primary" tone="green" onClick={() => setState('approved')}>
            <Check /> Approve
          </Button>
        </>
      ) : (
        <>
          <span className={state === 'approved' ? 'text-green' : 'text-red'}>{state === 'approved' ? 'Approved' : 'Rejected'}</span>
          <Button variant="ghost" onClick={() => setState('open')}>
            Undo
          </Button>
        </>
      )}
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

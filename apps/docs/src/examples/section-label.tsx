import { ChevronRight, FileText, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/section-label';
import { Tip } from '@/components/ui/tooltip';

/** Section label
 * A faint h-6 label above a group of rows. */
export function Default() {
  return (
    <div className="w-64">
      <SectionLabel>Properties</SectionLabel>
    </div>
  );
}

/** With action
 * right takes a small control, usually an icon-sm ghost button. */
export function WithAction() {
  return (
    <div className="w-64">
      <SectionLabel
        right={
          <Tip label="Add property">
            <Button variant="ghost" size="icon-sm" aria-label="Add property">
              <Plus />
            </Button>
          </Tip>
        }
      >
        Properties
      </SectionLabel>
    </div>
  );
}

/** With count
 * A tabular count on the right tells how many rows follow. */
export function WithCount() {
  return (
    <div className="w-64">
      <SectionLabel right={<span className="tabular-nums">12</span>}>Pages</SectionLabel>
    </div>
  );
}

const favorites = ['Launch plan', 'Weekly sync', 'Pricing research'];

/** Grouping a list
 * Label each group of a sidebar or a popover; the rows below are h-7. */
export function Grouped() {
  return (
    <div className="w-60 space-y-2 rounded-lg border border-border bg-sidebar p-2">
      <div>
        <SectionLabel>Favorites</SectionLabel>
        {favorites.map((f) => (
          <div key={f} className="flex h-7 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
            <Star className="size-3.5 text-muted-foreground" />
            <span className="truncate">{f}</span>
          </div>
        ))}
      </div>
      <div>
        <SectionLabel right={<span className="tabular-nums">2</span>}>Recent</SectionLabel>
        {['Design review notes', 'Hiring plan'].map((f) => (
          <div key={f} className="flex h-7 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
            <FileText className="size-3.5 text-muted-foreground" />
            <span className="truncate">{f}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Collapsible
 * Make the label a button with a chevron to fold its group away. */
export function Collapsible() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-60">
      <SectionLabel right={<span className="tabular-nums">{favorites.length}</span>}>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-1 hover:text-muted-foreground">
          <ChevronRight className={open ? 'size-3 rotate-90 transition-transform' : 'size-3 transition-transform'} />
          Favorites
        </button>
      </SectionLabel>
      {open &&
        favorites.map((f) => (
          <div key={f} className="flex h-7 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
            <Star className="size-3.5 text-muted-foreground" />
            <span className="truncate">{f}</span>
          </div>
        ))}
    </div>
  );
}

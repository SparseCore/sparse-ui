import { Copy, Pencil, Share2, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tip } from '@/components/ui/tooltip';

/** Tooltip
 * Shows after 350ms on hover or focus. The child must take a ref: a Button, a link or a span. */
export function Default() {
  return (
    <Tip label="Edit">
      <Button variant="ghost" size="icon" aria-label="Edit">
        <Pencil />
      </Button>
    </Tip>
  );
}

/** Sides
 * bottom is the default. Use top near the bottom edge, right in a left sidebar. */
export function Sides() {
  return (
    <div className="flex items-center gap-2">
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Tip key={side} label={`Shown on the ${side}`} side={side}>
          <Button>{side[0]!.toUpperCase() + side.slice(1)}</Button>
        </Tip>
      ))}
    </div>
  );
}

/** Icon toolbar
 * Every icon-only button gets a tooltip with the words of its aria-label. */
export function Toolbar() {
  const [starred, setStarred] = useState(false);
  return (
    <div className="flex items-center gap-0.5">
      <Tip label={starred ? 'Remove from favorites' : 'Add to favorites'}>
        <Button variant="ghost" size="icon" aria-label={starred ? 'Remove from favorites' : 'Add to favorites'} onClick={() => setStarred(!starred)}>
          <Star className={starred ? 'fill-current text-amber' : undefined} />
        </Button>
      </Tip>
      <Tip label="Copy link">
        <Button variant="ghost" size="icon" aria-label="Copy link">
          <Copy />
        </Button>
      </Tip>
      <Tip label="Share">
        <Button variant="ghost" size="icon" aria-label="Share">
          <Share2 />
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

/** On a disabled button
 * A disabled button fires no events, so wrap it in a focusable span and say why it is disabled. */
export function OnDisabled() {
  return (
    <Tip label="Only owners can publish">
      <span tabIndex={0}>
        <Button variant="primary" disabled>
          Publish
        </Button>
      </span>
    </Tip>
  );
}

/** Full text of a truncated value
 * When a name is cut off, the tooltip shows all of it. */
export function Truncated() {
  const name = 'Quarterly planning notes for the design and research teams.md';
  return (
    <Tip label={name}>
      <span tabIndex={0} className="block w-56 truncate rounded text-[13px]">
        {name}
      </span>
    </Tip>
  );
}

/** Two lines
 * label takes any content: a name and a faint detail. Keep it short. */
export function TwoLines() {
  return (
    <Tip
      label={
        <span className="block">
          <span className="block font-medium">Mara Quill</span>
          <span className="block opacity-70">Edited 3 min ago</span>
        </span>
      }
    >
      <span tabIndex={0} className="inline-flex rounded-full">
        <Avatar name="Mara Quill" />
      </span>
    </Tip>
  );
}

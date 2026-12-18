'use client';
import { HoverCard } from 'radix-ui';
import { useRef, useState, type ReactNode } from 'react';

/* PATTERN. Use when names of records appear in text or lists and a glance helps. */

/** Hover anything that names an object to see a 320px card. A click closes it until the pointer leaves.
    Card anatomy: a 144px preview strip on `bg-muted`, then a 14px title, pills, and a 64px/1fr fact grid. */
export function HoverPreview({ children, card, side = 'right' }: { children: ReactNode; card: () => ReactNode; side?: 'top' | 'right' | 'bottom' | 'left' }) {
  const [open, setOpen] = useState(false);
  const clicked = useRef(false);
  return (
    <HoverCard.Root openDelay={450} closeDelay={80} open={open} onOpenChange={(o) => setOpen(o && !clicked.current)}>
      <HoverCard.Trigger
        asChild
        onPointerDown={() => {
          clicked.current = true;
          setOpen(false);
        }}
        onPointerLeave={() => (clicked.current = false)}
      >
        {children}
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content side={side} align="start" sideOffset={8} collisionPadding={12} className="z-50 w-[320px] overflow-hidden rounded-xl border border-border bg-popover text-[13px] shadow-xl animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          {open && card()}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}

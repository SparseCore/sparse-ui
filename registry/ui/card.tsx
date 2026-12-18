import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/* PRIMITIVE. The surface for one thing: a service, a plan, a summary. Lists of many rows stay a plain
   bordered list (rounded-lg, divide-y), not a stack of cards.
   <Card className="p-4">…</Card>   <Card as="li" lift>…</Card> */

type Tag = 'div' | 'article' | 'section' | 'li';

/** rounded-xl and a hairline border, no shadow: shadows belong to floating layers. `lift` raises it 1px with a soft shadow on hover: use it on
    cards with actions or a link, so the card answers the pointer. No lift under reduced motion. */
export function Card({ as: As = 'div', lift = false, className, ...props }: HTMLAttributes<HTMLElement> & { as?: Tag; lift?: boolean }) {
  return (
    <As
      className={cn(
        'rounded-xl border border-border bg-card',
        lift && 'transition-[translate,box-shadow] duration-150 ease-out-soft hover:-translate-y-px hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        className,
      )}
      {...props}
    />
  );
}

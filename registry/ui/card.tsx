import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { toneClass, toneSolid, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* PRIMITIVE. The surface for one thing: a service, a plan, a summary. Lists of many rows stay a plain
   bordered list (rounded-lg, divide-y), not a stack of cards.
   <Card className="p-4">…</Card>   <Card as="li" lift>…</Card>
   <Card notch={<NotchBadge tone="green" solid label="Done"><Check /></NotchBadge>} className="p-4 pl-6">…</Card> */

type Tag = 'div' | 'article' | 'section' | 'li';
export type NotchCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const LIFT = 'transition-[translate,box-shadow,filter] duration-150 ease-out-soft hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0';

// Where the notch circle is centred: a mask position, and the sides the badge slot and ring are placed from.
const AT: Record<NotchCorner, { mask: string; x: 'left' | 'right'; y: 'top' | 'bottom' }> = {
  'top-left': { mask: '0 0', x: 'left', y: 'top' },
  'top-right': { mask: '100% 0', x: 'right', y: 'top' },
  'bottom-left': { mask: '0 100%', x: 'left', y: 'bottom' },
  'bottom-right': { mask: '100% 100%', x: 'right', y: 'bottom' },
};

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: Tag;
  lift?: boolean;
  /** A round badge (NotchBadge) on a corner; the card curves in around it and its border follows the curve. */
  notch?: ReactNode;
  notchCorner?: NotchCorner;
  /** Badge diameter, px. */
  notchSize?: number;
  /** Space between the badge and the card's curve, px. */
  notchGap?: number;
}

/** rounded-xl and a hairline border, no shadow: shadows belong to floating layers. `lift` raises it 1px with a soft
    shadow on hover: use it on cards with actions or a link, so the card answers the pointer. No lift under reduced
    motion. `notch` cuts a corner around a badge that states something about the card (done, a trend, an unread
    count, an owner) or acts on it (add to this group); keep it to one or two cards per view. The badge's centre sits
    on the corner, so half of it hangs outside: leave room around the card, and pad the content clear of the curve. */
export function Card({ as: As = 'div', lift = false, notch, notchCorner = 'top-left', notchSize = 32, notchGap = 4, className, style, children, ...props }: CardProps) {
  if (!notch) {
    return (
      <As className={cn('rounded-xl border border-border bg-card', lift && cn(LIFT, 'hover:shadow-md'), className)} style={style} {...props}>
        {children}
      </As>
    );
  }
  const at = AT[notchCorner];
  // Radius of the cut: the badge plus the gap. The surface layer (fill and border) is masked so everything closer
  // to the corner than this is gone, its border included; a 1px ring of the same radius draws the curve back in.
  // The card element itself is not masked, so the badge can hang over the corner and className sizes both.
  const r = notchSize / 2 + notchGap;
  const mask = `radial-gradient(circle at ${at.mask}, transparent ${r}px, #000 ${r + 0.5}px)`;
  // The ring is placed from the surface's padding box, 1px inside the border box the mask is measured from.
  const ring: CSSProperties = { width: 2 * (r + 1), height: 2 * (r + 1), [at.x]: -(r + 2), [at.y]: -(r + 2) };
  const slot: CSSProperties = { width: notchSize, height: notchSize, [at.x]: -notchSize / 2, [at.y]: -notchSize / 2 };
  return (
    // drop-shadow, not box-shadow, so a lifting notched card's shadow follows the curve.
    <As className={cn('relative isolate rounded-xl', lift && cn(LIFT, 'hover:drop-shadow-md'), className)} style={style} {...props}>
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-xl border border-border bg-card" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <span className="absolute rounded-full border border-border" style={ring} />
      </span>
      {children}
      <span className="absolute z-10 flex" style={slot}>
        {notch}
      </span>
    </As>
  );
}

/** The round badge for a Card notch. `solid` for a state that matters (done, unread), soft for context (trend,
    owner), gray for a button. With `onClick` it is a button; `label` is its accessible name, or the icon's meaning. */
export function NotchBadge({ tone = 'gray', solid = false, label, onClick, children }: { tone?: Tone; solid?: boolean; label?: string; onClick?: () => void; children: ReactNode }) {
  const look = cn(
    'relative flex size-full items-center justify-center overflow-hidden rounded-full text-[12px] font-medium tabular-nums [&_svg]:size-4',
    solid ? cn(toneSolid[tone], 'text-white dark:text-[oklch(0.18_0.01_60)]') : 'bg-card ring-1 ring-border ring-inset',
  );
  // Soft tints are see-through, so they sit on a card-coloured disc rather than on whatever is behind the corner.
  const inner = solid ? children : <span className={cn('flex size-full items-center justify-center', tone !== 'gray' && toneClass[tone])}>{children}</span>;
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={label} title={label} className={cn(look, 'outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring')}>
        {inner}
      </button>
    );
  }
  return (
    <span className={look} title={label}>
      {inner}
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

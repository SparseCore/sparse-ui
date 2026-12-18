'use client';
import { Ban, Check } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useState } from 'react';
import { toneSolid, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* PRIMITIVE. Pick one of the theme's named colours for a label, a status, a project or a calendar. Named
   colours, not hex, so the choice works in light and dark and stays readable. `undefined` = the default.
   <ColorPicker value={status.color} onChange={(c) => save({ ...status, color: c })} label="Status colour" /> */

export const COLOR_TONES: Tone[] = ['gray', 'red', 'amber', 'green', 'teal', 'blue', 'purple', 'pink', 'signal'];

export const COLOR_LABEL: Record<Tone, string> = {
  gray: 'Gray',
  red: 'Red',
  amber: 'Amber',
  green: 'Green',
  teal: 'Teal',
  blue: 'Blue',
  purple: 'Purple',
  pink: 'Pink',
  signal: 'Accent',
};

function Swatches({ value, onPick, allowDefault, tones }: { value: Tone | undefined; onPick(c: Tone | undefined): void; allowDefault: boolean; tones: Tone[] }) {
  return (
    <div className="grid grid-cols-5 gap-1.5" role="radiogroup">
      {tones.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          onClick={() => onPick(c)}
          title={COLOR_LABEL[c]}
          aria-label={COLOR_LABEL[c]}
          className={cn(
            'flex size-7 items-center justify-center rounded-full outline-none ring-offset-2 ring-offset-popover transition-shadow hover:ring-2 hover:ring-border focus-visible:ring-2 focus-visible:ring-ring',
            toneSolid[c],
            value === c && 'ring-2 ring-foreground hover:ring-foreground',
          )}
        >
          {value === c && <Check className="size-3.5 text-white" strokeWidth={3} />}
        </button>
      ))}
      {allowDefault && (
        <button
          type="button"
          role="radio"
          aria-checked={value === undefined}
          onClick={() => onPick(undefined)}
          title="Default"
          aria-label="Default colour"
          className={cn(
            'flex size-7 items-center justify-center rounded-full border border-dashed border-input text-faint outline-none ring-offset-2 ring-offset-popover hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring',
            value === undefined && 'ring-2 ring-foreground',
          )}
        >
          <Ban className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** A swatch button that opens the palette. */
export function ColorPicker({
  value,
  onChange,
  allowDefault = true,
  tones = COLOR_TONES,
  label = 'Colour',
  compact,
}: {
  value: Tone | undefined;
  onChange(v: Tone | undefined): void;
  /** Offer "Default" (undefined). Default true. */
  allowDefault?: boolean;
  tones?: Tone[];
  /** Heading in the palette and part of the button's name. */
  label?: string;
  /** Only the swatch, no colour name. For table rows. */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const name = value ? COLOR_LABEL[value] : 'Default';
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`${label}: ${name}`}
        title={`${label}: ${name}`}
        className={cn(
          'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-input bg-card text-[13px] text-muted-foreground shadow-xs outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/25',
          compact ? 'w-7 justify-center' : 'pl-1.5 pr-2',
        )}
      >
        <span className={cn('size-4 shrink-0 rounded-full', value ? toneSolid[value] : 'border border-dashed border-input')} />
        {!compact && <span className="min-w-12 text-left">{name}</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={6} align="start" collisionPadding={8} className="z-50 w-[196px] rounded-xl border border-border bg-popover p-2.5 shadow-lg outline-none animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft">
          <div className="mb-2 text-[12px] font-medium text-faint">{label}</div>
          <Swatches
            value={value}
            allowDefault={allowDefault}
            tones={tones}
            onPick={(c) => {
              onChange(c);
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The palette inline, without a button: for a settings form or a create dialog. */
export function ColorSwatches({ value, onChange, allowDefault = false, tones = COLOR_TONES, label = 'Colour' }: { value: Tone | undefined; onChange(v: Tone | undefined): void; allowDefault?: boolean; tones?: Tone[]; label?: string }) {
  return (
    <div aria-label={label} role="group" className="w-fit">
      <Swatches value={value} onPick={onChange} allowDefault={allowDefault} tones={tones} />
    </div>
  );
}

'use client';
import { X, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Colour means something: green ok, amber warning, red error, blue info, purple AI, signal = selection/brand. */
export type Tone = 'gray' | 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'pink' | 'teal' | 'signal';

export const toneClass: Record<Tone, string> = {
  gray: 'bg-gray-soft text-muted-foreground',
  green: 'bg-green-soft text-green',
  amber: 'bg-amber-soft text-amber',
  red: 'bg-red-soft text-red',
  blue: 'bg-blue-soft text-blue',
  purple: 'bg-purple-soft text-purple',
  pink: 'bg-pink-soft text-pink',
  teal: 'bg-teal-soft text-teal',
  signal: 'bg-signal-soft text-signal',
};

export const toneText: Record<Tone, string> = {
  gray: 'text-muted-foreground',
  green: 'text-green',
  amber: 'text-amber',
  red: 'text-red',
  blue: 'text-blue',
  purple: 'text-purple',
  pink: 'text-pink',
  teal: 'text-teal',
  signal: 'text-signal',
};

/** h-5 soft status pill. Give a status an icon too, not colour alone. */
export function Pill({ tone = 'gray', icon: Icon, children, className, title, spin }: { tone?: Tone; icon?: LucideIcon; children: ReactNode; className?: string; title?: string; spin?: boolean }) {
  return (
    <span title={title} className={cn('inline-flex h-5 max-w-full shrink-0 items-center gap-1 truncate rounded px-1.5 text-[12px] font-medium leading-none', toneClass[tone], className)}>
      {Icon && <Icon className={cn('size-3 shrink-0', spin && 'animate-spin')} />}
      <span className="truncate">{children}</span>
    </span>
  );
}

const TAG_TONES: Tone[] = ['blue', 'green', 'purple', 'amber', 'teal', 'pink', 'red', 'gray'];

/** A stable colour for a user-made tag, from a hash of its name. */
export function tagTone(tag: string): Tone {
  let h = 0;
  for (const c of tag) h = (h * 31 + c.charCodeAt(0)) | 0;
  return TAG_TONES[Math.abs(h) % TAG_TONES.length]!;
}

/** `#tag` pill. `onClick` filters by the tag, `onRemove` shows an ×. */
export function TagPill({ tag, onClick, onRemove, active }: { tag: string; onClick?: () => void; onRemove?: () => void; active?: boolean }) {
  const pill = (
    <Pill tone={tagTone(tag)} className={cn(onClick && 'cursor-pointer transition hover:brightness-110', active && 'ring-1 ring-current/50', onRemove && 'pr-0.5')}>
      <span className="opacity-60">#</span>
      {tag}
      {onRemove && (
        <span
          role="button"
          aria-label={`Remove ${tag}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 inline-flex rounded-sm p-px opacity-60 hover:bg-current/15 hover:opacity-100"
        >
          <X className="size-3" />
        </span>
      )}
    </Pill>
  );
  if (!onClick) return pill;
  return (
    <button
      type="button"
      title={`Show everything tagged ${tag}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="inline-flex max-w-full"
    >
      {pill}
    </button>
  );
}

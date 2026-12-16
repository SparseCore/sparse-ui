import { CircleAlert, CircleCheck, CircleDot, Info, Sparkles, TriangleAlert } from 'lucide-react';
import { Pill, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

const SURFACES = [
  { token: 'background', className: 'bg-background', use: 'Page' },
  { token: 'card', className: 'bg-card', use: 'Cards, inputs' },
  { token: 'popover', className: 'bg-popover', use: 'Menus, dialogs' },
  { token: 'sidebar', className: 'bg-sidebar', use: 'Side and tool panels' },
  { token: 'muted', className: 'bg-muted', use: 'Wells, segmented controls' },
  { token: 'hover', className: 'bg-hover', use: 'Hover, active row' },
  { token: 'signal-soft', className: 'bg-signal-soft', use: 'Selection' },
  { token: 'signal', className: 'bg-signal', use: 'The one primary action' },
];

/** Surfaces
 * Neutrals do the layout. Each swatch is the token class itself, so it follows light and dark. */
export function Surfaces() {
  return (
    <div className="grid max-w-3xl grid-cols-4 gap-3">
      {SURFACES.map((s) => (
        <div key={s.token} className="min-w-0 space-y-1">
          <div className={cn('h-12 rounded-md border border-border', s.className)} />
          <div className="font-mono text-[11.5px]">{s.className}</div>
          <div className="truncate text-[11.5px] text-faint">{s.use}</div>
        </div>
      ))}
    </div>
  );
}

/** Text
 * Three greys for text, and signal for links and the brand. Never a raw hex. */
export function Text() {
  return (
    <div className="w-96 space-y-1.5 rounded-lg border border-border bg-card p-3 text-[13px]">
      <div className="flex justify-between gap-3">
        <span className="text-foreground">Lease agreement</span>
        <code className="font-mono text-[11.5px] text-faint">text-foreground</code>
      </div>
      <div className="flex justify-between gap-3">
        <span className="text-muted-foreground">Signed by both parties</span>
        <code className="font-mono text-[11.5px] text-faint">text-muted-foreground</code>
      </div>
      <div className="flex justify-between gap-3">
        <span className="text-faint">Updated 3 min ago</span>
        <code className="font-mono text-[11.5px] text-faint">text-faint</code>
      </div>
      <div className="flex justify-between gap-3">
        <span className="text-signal">Open the original</span>
        <code className="font-mono text-[11.5px] text-faint">text-signal</code>
      </div>
    </div>
  );
}

const STATUS: { tone: Tone; label: string; icon: typeof Info; use: string }[] = [
  { tone: 'green', label: 'Done', icon: CircleCheck, use: 'OK, done' },
  { tone: 'amber', label: 'Due soon', icon: TriangleAlert, use: 'Warning, soon' },
  { tone: 'red', label: 'Failed', icon: CircleAlert, use: 'Error, delete' },
  { tone: 'blue', label: 'Syncing', icon: Info, use: 'Info, links' },
  { tone: 'purple', label: 'Suggested', icon: Sparkles, use: 'AI' },
  { tone: 'teal', label: 'Finance', icon: CircleDot, use: 'Group' },
  { tone: 'pink', label: 'Design', icon: CircleDot, use: 'Group' },
  { tone: 'gray', label: 'Draft', icon: CircleDot, use: 'Neutral' },
];

/** Status colours
 * A hue only when it means something: text-<hue> on bg-<hue>-soft, always with an icon. Pill does both. */
export function StatusColours() {
  return (
    <div className="grid max-w-xl grid-cols-[110px_1fr] items-center gap-x-3 gap-y-1.5">
      {STATUS.map((s) => (
        <div key={s.tone} className="contents">
          <Pill tone={s.tone} icon={s.icon} className="justify-self-start">
            {s.label}
          </Pill>
          <span className="text-[12px] text-muted-foreground">
            <code className="font-mono text-[11.5px] text-faint">{s.tone}</code> {s.use}
          </span>
        </div>
      ))}
    </div>
  );
}

const TYPE_SCALE = [
  { className: 'font-heading text-[22px] font-bold', role: 'Hero title', sample: 'Quarterly plan' },
  { className: 'font-heading text-[20px] font-bold tabular-nums leading-none', role: 'Stat value', sample: '48,210' },
  { className: 'font-heading text-[16px] font-bold', role: 'Panel title', sample: 'Lease agreement' },
  { className: 'font-heading text-[14px] font-bold', role: 'Page and dialog title', sample: 'Delete "Lease agreement"?' },
  { className: 'text-[13px]', role: 'Body, rows, buttons', sample: 'Signed by both parties on 14 Mar 2031' },
  { className: 'text-[12.5px] text-muted-foreground', role: 'Cards, descriptions', sample: 'Renews every year unless cancelled' },
  { className: 'text-[12px]', role: 'Table headers, pills', sample: 'Owner' },
  { className: 'text-[11.5px] text-faint', role: 'Section labels, hints', sample: 'Properties' },
  { className: 'font-mono text-[11.5px]', role: 'IDs, codes', sample: 'ws_8f2k91' },
];

/** Type scale
 * Fixed steps only: 13px Inter body, Space Mono for titles, numbers and IDs. */
export function TypeScale() {
  return (
    <div className="max-w-2xl divide-y divide-border rounded-lg border border-border">
      {TYPE_SCALE.map((t) => (
        <div key={t.role} className="flex min-h-10 items-center gap-4 px-3 py-1.5">
          <span className="w-40 shrink-0 text-[11.5px] text-faint">{t.role}</span>
          <span className={cn('min-w-0 flex-1 truncate', t.className)}>{t.sample}</span>
        </div>
      ))}
    </div>
  );
}

const HEIGHTS = [
  { className: 'h-5', use: 'Pills' },
  { className: 'h-6', use: 'Section labels' },
  { className: 'h-7', use: 'List items, small buttons' },
  { className: 'h-8', use: 'Rows, inputs, buttons' },
  { className: 'h-9', use: 'Panel toolbars' },
  { className: 'h-12', use: 'Page and panel headers' },
];

const RADII = [
  { className: 'rounded', use: '4px' },
  { className: 'rounded-md', use: '6px controls' },
  { className: 'rounded-lg', use: '8px cards, menus' },
  { className: 'rounded-xl', use: '12px dialogs' },
];

/** Sizes and radius
 * Heights come in a few fixed steps; corners stay small. */
export function Sizes() {
  return (
    <div className="flex flex-wrap gap-10">
      <div className="space-y-1.5">
        {HEIGHTS.map((h) => (
          <div key={h.className} className="flex items-center gap-3">
            <div className={cn('w-16 shrink-0 rounded-md border border-border bg-muted', h.className)} />
            <code className="w-10 font-mono text-[11.5px]">{h.className}</code>
            <span className="text-[12px] text-muted-foreground">{h.use}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 self-start">
        {RADII.map((r) => (
          <div key={r.className} className="space-y-1">
            <div className={cn('h-14 w-24 border border-border bg-card shadow-xs', r.className)} />
            <code className="block font-mono text-[11.5px]">{r.className}</code>
            <span className="text-[11.5px] text-faint">{r.use}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

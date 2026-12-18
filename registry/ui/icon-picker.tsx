'use client';
import {
  Archive, Book, BookOpen, Briefcase, Bug, Calendar, Camera, CheckSquare, Code, Coffee, Database, DollarSign, Dumbbell, FileText, Flag, Folder, Gift, Globe, GraduationCap, Heart,
  Home, Inbox, Kanban, Key, Leaf, Lightbulb, ListTodo, Lock, Mail, MapPin, Music, NotebookText, Package, Palette, PenLine, Plane, Rocket, Shield, ShoppingCart, Sparkles, Star, Target,
  Users, Wallet, Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import { Popover } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { toneText, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* Record icons: a Lucide icon name with an optional hue, stored as a string "rocket" or "rocket:blue",
   so it fits in any database column. <NamedIcon icon={page.icon} /> draws it; <IconPicker> picks one. */

export const ICONS: Record<string, LucideIcon> = {
  'file-text': FileText, notebook: NotebookText, folder: Folder, sparkles: Sparkles, rocket: Rocket, star: Star, target: Target, flag: Flag, lightbulb: Lightbulb, zap: Zap,
  briefcase: Briefcase, kanban: Kanban, 'list-todo': ListTodo, 'check-square': CheckSquare, calendar: Calendar, inbox: Inbox, archive: Archive, database: Database, package: Package, wrench: Wrench,
  code: Code, bug: Bug, globe: Globe, users: Users, mail: Mail, book: Book, 'book-open': BookOpen, 'graduation-cap': GraduationCap, 'pen-line': PenLine, palette: Palette,
  home: Home, heart: Heart, key: Key, lock: Lock, shield: Shield, wallet: Wallet, dollar: DollarSign, 'shopping-cart': ShoppingCart, gift: Gift, 'map-pin': MapPin,
  plane: Plane, camera: Camera, music: Music, coffee: Coffee, dumbbell: Dumbbell, leaf: Leaf,
};

export const ICON_TONES: Tone[] = ['gray', 'signal', 'red', 'amber', 'green', 'teal', 'blue', 'purple', 'pink'];

const toneBg: Record<Tone, string> = {
  gray: 'bg-gray-soft', signal: 'bg-signal-soft', red: 'bg-red-soft', amber: 'bg-amber-soft', green: 'bg-green-soft', teal: 'bg-teal-soft', blue: 'bg-blue-soft', purple: 'bg-purple-soft', pink: 'bg-pink-soft',
};

/** "rocket:blue" → { name: 'rocket', tone: 'blue' }; unknown names → null. */
export function parseIcon(icon: string | null | undefined): { name: string; tone: Tone } | null {
  if (!icon) return null;
  const [name, tone] = icon.split(':');
  if (!name || !ICONS[name]) return null;
  return { name, tone: (ICON_TONES as string[]).includes(tone ?? '') ? (tone as Tone) : 'gray' };
}

/** Draws a stored icon string, or `fallback` (a muted document) when there is none. */
export function NamedIcon({ icon, fallback = FileText, className }: { icon: string | null | undefined; fallback?: LucideIcon; className?: string }) {
  const p = parseIcon(icon);
  const Icon = p ? ICONS[p.name]! : fallback;
  return <Icon className={cn('size-4 shrink-0', p ? toneText[p.tone] : 'text-muted-foreground', className)} />;
}

/** A popover with 9 hues and 46 icons. `children` is the trigger. onChange(null) removes the icon. */
export function IconPicker({ value, onChange, children }: { value: string | null; onChange(icon: string | null): void; children: ReactNode }) {
  const cur = parseIcon(value);
  const [tone, setTone] = useState<Tone>(cur?.tone ?? 'signal');
  const [open, setOpen] = useState(false);
  const set = (name: string, t: Tone) => onChange(t === 'gray' ? name : `${name}:${t}`);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} collisionPadding={8} className="z-50 w-[304px] rounded-xl border border-border bg-popover p-2 shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          <div className="mb-2 flex items-center gap-1">
            {ICON_TONES.map((t) => (
              <button
                type="button"
                key={t}
                aria-label={`Colour ${t}`}
                onClick={() => {
                  setTone(t);
                  if (cur) set(cur.name, t);
                }}
                className={cn('flex size-6 items-center justify-center rounded-md', toneBg[t], tone === t && 'ring-2 ring-ring/60')}
              >
                <span className={cn('size-2.5 rounded-full bg-current', toneText[t])} />
              </button>
            ))}
            <button type="button" onClick={() => (onChange(null), setOpen(false))} className="ml-auto h-6 rounded-md px-2 text-[12px] text-muted-foreground hover:bg-hover">
              Remove
            </button>
          </div>
          <div className="grid grid-cols-8 gap-0.5">
            {Object.entries(ICONS).map(([name, Icon]) => (
              <button
                type="button"
                key={name}
                aria-label={name}
                title={name}
                onClick={() => (set(name, tone), setOpen(false))}
                className={cn('flex size-8 items-center justify-center rounded-md hover:bg-hover', cur?.name === name && 'bg-hover')}
              >
                <Icon className={cn('size-4', toneText[tone])} />
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

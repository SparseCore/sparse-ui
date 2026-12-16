'use client';
import { Avatar as A } from 'radix-ui';
import { toneClass, tagTone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/* A person: the photo, or initials on a stable soft colour while it loads or when it fails.
   <Avatar name="Mara Quist" src={user.photo} />   <AvatarStack names={[…]} max={3} /> */

// Small avatars overlap less and get a thinner ring, so the next one's initials stay readable.
const STACK = { xs: '-space-x-1 [&>*]:ring-[1.5px]', sm: '-space-x-1 [&>*]:ring-[1.5px]', md: '-space-x-1.5 [&>*]:ring-2', lg: '-space-x-2 [&>*]:ring-2' };

const SIZE = { xs: 'size-5 text-[9.5px]', sm: 'size-6 text-[10.5px]', md: 'size-8 text-[12px]', lg: 'size-10 text-[14px]' };

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return ((parts[0]![0] ?? '') + (parts.length > 1 ? (parts.at(-1)![0] ?? '') : '')).toUpperCase();
}

export function Avatar({ name, src, size = 'sm', className }: { name: string; src?: string | null; size?: keyof typeof SIZE; className?: string }) {
  return (
    <A.Root title={name} className={cn('inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full align-middle font-medium', SIZE[size], className)}>
      {src && <A.Image src={src} alt={name} className="size-full object-cover" />}
      <A.Fallback delayMs={src ? 400 : 0} className={cn('flex size-full items-center justify-center', toneClass[tagTone(name)])}>
        {initials(name)}
      </A.Fallback>
    </A.Root>
  );
}

/** Overlapping avatars with a "+n" for the rest. */
export function AvatarStack({ people, max = 3, size = 'sm', className }: { people: { name: string; src?: string | null }[]; max?: number; size?: keyof typeof SIZE; className?: string }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cn('flex items-center [&>*]:ring-background', STACK[size], className)} title={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => (
        <Avatar key={p.name} {...p} size={size} />
      ))}
      {rest > 0 && <span className={cn('inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground', SIZE[size])}>+{rest}</span>}
    </div>
  );
}

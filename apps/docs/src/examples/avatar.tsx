import { useState } from 'react';
import { Avatar, AvatarStack } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

const TEAM = [
  { name: 'Mara Quist' },
  { name: 'Ivo Brandt' },
  { name: 'Lena Okafor' },
  { name: 'Sam Reyes' },
  { name: 'Noor Haddad' },
  { name: 'Tomás Vidal' },
];

/** Avatar
 * Initials on a colour that stays the same for each name. Pass src for a photo. */
export function Basic() {
  return (
    <div className="flex items-center gap-2">
      <Avatar name="Mara Quist" />
      <Avatar name="Lena Okafor" />
      <Avatar name="Sam Reyes" />
      <Avatar name="Noor" />
    </div>
  );
}

/** Sizes
 * xs in dense rows and pills, sm (default) in lists, md in headers, lg on a profile. */
export function Sizes() {
  return (
    <div className="flex items-center gap-2">
      <Avatar name="Ivo Brandt" size="xs" />
      <Avatar name="Ivo Brandt" size="sm" />
      <Avatar name="Ivo Brandt" size="md" />
      <Avatar name="Ivo Brandt" size="lg" />
    </div>
  );
}

/** Broken photo
 * Pass src when the person has a photo. While it loads, or if it fails, the initials show. */
export function Fallback() {
  return (
    <div className="flex items-center gap-2">
      <Avatar name="Tomás Vidal" src="data:image/png;base64,broken" size="md" />
      <span className="text-[12px] text-muted-foreground">This photo cannot be read, so the initials stay.</span>
    </div>
  );
}

const MEMBERS = [
  { name: 'Mara Quist', email: 'mara@northwind.io' },
  { name: 'Ivo Brandt', email: 'ivo@northwind.io' },
  { name: 'Lena Okafor', email: 'lena@northwind.io' },
];

/** With name
 * md avatar next to a name and an email, for a member list. */
export function WithName() {
  return (
    <div className="w-72 divide-y divide-border rounded-md border border-border">
      {MEMBERS.map((m) => (
        <div key={m.name} className="flex h-11 items-center gap-2.5 px-2.5">
          <Avatar name={m.name} size="md" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium">{m.name}</div>
            <div className="truncate text-[12px] text-muted-foreground">{m.email}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Stack
 * Several people in little space, with "+n" for the rest. Hover for all the names. */
export function Stack() {
  const [max, setMax] = useState(3);
  return (
    <div className="flex items-center gap-4">
      <AvatarStack people={TEAM} max={max} />
      <AvatarStack people={TEAM} max={max} size="md" />
      <Button size="sm" onClick={() => setMax(max === 3 ? TEAM.length : 3)}>
        {max === 3 ? 'Show all' : 'Show 3'}
      </Button>
    </div>
  );
}

/** Assignee
 * In a table cell or a card footer: xs avatar with the name. */
export function Assignee() {
  const tasks = [
    { title: 'Fix date filter', who: 'Lena Okafor' },
    { title: 'Write release notes', who: 'Sam Reyes' },
    { title: 'Review onboarding copy', who: 'Noor Haddad' },
  ];
  return (
    <div className="w-80 divide-y divide-border rounded-md border border-border">
      {tasks.map((t) => (
        <div key={t.title} className="flex h-8 items-center gap-2 px-2 text-[13px]">
          <span className="min-w-0 flex-1 truncate">{t.title}</span>
          <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-muted-foreground">
            <Avatar name={t.who} size="xs" />
            {t.who.split(' ')[0]}
          </span>
        </div>
      ))}
    </div>
  );
}

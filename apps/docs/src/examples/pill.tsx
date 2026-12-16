import { CalendarClock, CalendarX2, CircleCheck, CircleDashed, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Pill, TagPill, tagTone, toneText, type Tone } from '@/components/ui/pill';

/** Status
 * A status is a pill with an icon, so it does not rely on colour alone. */
export function Status() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Pill tone="green" icon={CircleCheck}>
        Valid
      </Pill>
      <Pill tone="amber" icon={CalendarClock}>
        Expires in 5 days
      </Pill>
      <Pill tone="red" icon={CalendarX2}>
        Expired
      </Pill>
      <Pill icon={CircleDashed}>Draft</Pill>
    </div>
  );
}

/** Tones
 * One meaning per hue: green ok, amber warning, red error, blue info, purple AI, teal and pink groups. */
export function Tones() {
  const tones: Tone[] = ['gray', 'green', 'amber', 'red', 'blue', 'purple', 'teal', 'pink', 'signal'];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tones.map((t) => (
        <Pill key={t} tone={t}>
          {t[0]!.toUpperCase() + t.slice(1)}
        </Pill>
      ))}
    </div>
  );
}

/** Working
 * spin turns the icon for a job that is running; purple marks what AI made. */
export function Working() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Pill tone="blue" icon={Loader2} spin>
        Indexing
      </Pill>
      <Pill tone="purple" icon={Sparkles}>
        AI summary
      </Pill>
    </div>
  );
}

const tags = ['travel', 'identity', 'tax', 'home', 'legal'];

/** Tags as filters
 * TagPill gets a stable colour from its name. onClick filters by it; active rings the chosen one. */
export function TagFilter() {
  const [active, setActive] = useState<string>();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((t) => (
          <TagPill key={t} tag={t} active={active === t} onClick={() => setActive(active === t ? undefined : t)} />
        ))}
      </div>
      <div className="text-[11.5px] text-faint">{active ? `Showing documents tagged ${active}` : 'Showing all documents'}</div>
    </div>
  );
}

const initialTags = ['design', 'q3', 'launch', 'research'];

/** Removable tags
 * onRemove adds an ×. For a full add-and-remove editor, use TagEditor. */
export function Removable() {
  const [list, setList] = useState(initialTags);
  return (
    <div className="flex min-h-5 flex-wrap items-center gap-1.5">
      {list.map((t) => (
        <TagPill key={t} tag={t} onRemove={() => setList((all) => all.filter((x) => x !== t))} />
      ))}
      {list.length < initialTags.length && (
        <Button variant="ghost" size="sm" className="h-5 px-1.5 text-[12px] text-muted-foreground" onClick={() => setList(initialTags)}>
          Reset
        </Button>
      )}
    </div>
  );
}

const projects = [
  { name: 'Website', open: 12 },
  { name: 'Mobile app', open: 7 },
  { name: 'Billing', open: 3 },
  { name: 'Onboarding', open: 5 },
];

/** Stable colour for a group
 * tagTone(name) with toneText gives a group the same hue everywhere, here as a dot. */
export function GroupColour() {
  return (
    <div className="w-56">
      {projects.map((p) => (
        <div key={p.name} className="flex h-7 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
          <span className={`size-2 rounded-full bg-current ${toneText[tagTone(p.name)]}`} />
          <span className="flex-1 truncate">{p.name}</span>
          <Pill className="tabular-nums">
            {p.open}
          </Pill>
        </div>
      ))}
    </div>
  );
}

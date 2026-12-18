import { CircleCheck, CircleDashed, CircleDot, CircleX, Hash, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { COLOR_LABEL, COLOR_TONES, ColorPicker, ColorSwatches } from '@/components/ui/color-picker';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Pill, toneClass, toneSolid, type Tone } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/** Colour picker
 * A swatch button that opens the theme's named colours (COLOR_TONES). undefined means the default colour. */
export function Basic() {
  const [color, setColor] = useState<Tone | undefined>('blue');
  return (
    <div className="flex items-center gap-3">
      <ColorPicker value={color} onChange={setColor} label="Project colour" />
      <span className="text-[11.5px] text-faint">
        value: {color ?? 'undefined'}, one of {COLOR_TONES.length} tones
      </span>
    </div>
  );
}

interface Status {
  id: string;
  name: string;
  icon: LucideIcon;
  color: Tone | undefined;
}

/** Status editor
 * A compact picker per row, with the pill it produces next to it. The pill falls back to gray for the default. */
export function StatusEditor() {
  const [statuses, setStatuses] = useState<Status[]>([
    { id: 'todo', name: 'To do', icon: CircleDashed, color: undefined },
    { id: 'doing', name: 'In progress', icon: CircleDot, color: 'amber' },
    { id: 'done', name: 'Done', icon: CircleCheck, color: 'green' },
    { id: 'dropped', name: 'Dropped', icon: CircleX, color: 'red' },
  ]);
  const set = (id: string, color: Tone | undefined) => setStatuses(statuses.map((s) => (s.id === id ? { ...s, color } : s)));
  return (
    <div className="w-full max-w-sm rounded-lg border border-border bg-card">
      {statuses.map((s) => (
        <div key={s.id} className="flex h-10 items-center gap-2.5 border-b border-border px-3 last:border-b-0">
          <ColorPicker compact value={s.color} onChange={(c) => set(s.id, c)} label={`${s.name} colour`} />
          <span className="min-w-0 flex-1 truncate text-[13px]">{s.name}</span>
          <Pill tone={s.color ?? 'gray'} icon={s.icon}>
            {s.name}
          </Pill>
        </div>
      ))}
    </div>
  );
}

/** Label colour
 * A tag keeps the colour the user picked; the dot and the chip use toneSolid and toneClass of the same tone. */
export function LabelColour() {
  const [color, setColor] = useState<Tone | undefined>('purple');
  const tone = color ?? 'gray';
  return (
    <div className="flex items-center gap-3">
      <ColorPicker value={color} onChange={setColor} label="Label colour" />
      <span className={cn('inline-flex h-5 items-center gap-1 rounded px-1.5 text-[12px] font-medium', toneClass[tone])}>
        <Hash className="size-3" />
        research
      </span>
      <span className="inline-flex items-center gap-1.5 text-[13px]">
        <span className={cn('size-2 rounded-full', toneSolid[tone])} />
        research
      </span>
    </div>
  );
}

/** Inline in a form
 * ColorSwatches shows the palette without a button: for a create dialog or a settings form. */
export function NewProject() {
  const [name, setName] = useState('Website relaunch');
  const [color, setColor] = useState<Tone | undefined>('teal');
  return (
    <form className="w-72 space-y-3 rounded-xl border border-border bg-card p-4 shadow-xs" onSubmit={(e) => e.preventDefault()}>
      <div className="font-heading text-[14px] font-bold">New project</div>
      <Field label="Name">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" />
      </Field>
      <Field label="Colour" group hint={color ? COLOR_LABEL[color] : 'None'}>
        <ColorSwatches value={color} onChange={setColor} label="Project colour" />
      </Field>
      <div className="flex justify-end">
        <Button variant="primary" type="submit">
          Create project
        </Button>
      </div>
    </form>
  );
}

/** Without Default
 * allowDefault={false} when every item must have a colour, such as calendars. */
export function NoDefault() {
  const [work, setWork] = useState<Tone | undefined>('blue');
  const [home, setHome] = useState<Tone | undefined>('green');
  return (
    <div className="w-56 space-y-1 text-[13px]">
      {[
        { name: 'Work', value: work, set: setWork },
        { name: 'Home', value: home, set: setHome },
      ].map((c) => (
        <div key={c.name} className="flex h-8 items-center gap-2">
          <span className="flex-1">{c.name}</span>
          <ColorPicker allowDefault={false} value={c.value} onChange={c.set} label={`${c.name} calendar colour`} />
        </div>
      ))}
    </div>
  );
}

const PRIORITY_TONES: Tone[] = ['gray', 'blue', 'amber', 'red'];

/** A restricted palette
 * tones limits the choice, here to the four that read as priority levels. */
export function Restricted() {
  const [color, setColor] = useState<Tone | undefined>('amber');
  return (
    <div className="flex items-center gap-3">
      <ColorPicker tones={PRIORITY_TONES} allowDefault={false} value={color} onChange={setColor} label="Priority colour" />
      <ColorSwatches tones={PRIORITY_TONES} value={color} onChange={setColor} label="Priority colour" />
    </div>
  );
}

import { CalendarClock, CircleCheck, CircleX, Filter, Info, Link2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Pill, type Tone } from '@/components/ui/pill';
import { Popover, PopoverClose } from '@/components/ui/popover';
import { SectionLabel } from '@/components/ui/section-label';
import { useToast } from '@/components/ui/toast';

/** Popover
 * A small card of details on a trigger. It does not block the page; a click outside or Esc closes it. */
export function Basic() {
  return (
    <Popover
      trigger={
        <Button variant="ghost">
          <Info /> Page info
        </Button>
      }
    >
      <div className="mb-2 font-heading text-[14px] font-bold">Launch plan</div>
      <div className="grid grid-cols-[80px_1fr] gap-y-1.5 text-[12px]">
        <span className="text-faint">Owner</span>
        <span>Mara Lind</span>
        <span className="text-faint">Created</span>
        <span className="tabular-nums">3 Feb 2027</span>
        <span className="text-faint">Words</span>
        <span className="tabular-nums">1,284</span>
      </div>
    </Popover>
  );
}

const STATUS: { key: string; label: string; tone: Tone; icon: typeof CircleCheck }[] = [
  { key: 'valid', label: 'Valid', tone: 'green', icon: CircleCheck },
  { key: 'expiring', label: 'Expiring', tone: 'amber', icon: CalendarClock },
  { key: 'expired', label: 'Expired', tone: 'red', icon: CircleX },
];

/** Filter
 * Options that apply at once while the popover stays open. The trigger shows how many are on. */
export function FilterOptions() {
  const [on, setOn] = useState<string[]>(['valid', 'expiring']);
  const toggle = (key: string, v: boolean) => setOn((all) => (v ? [...all, key] : all.filter((k) => k !== key)));
  return (
    <Popover
      trigger={
        <Button>
          <Filter /> Status
          <span className="text-[11.5px] tabular-nums text-faint">{on.length}</span>
        </Button>
      }
      className="w-56"
    >
      <SectionLabel right={on.length > 0 && <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => setOn([])}>Clear</button>}>
        Status
      </SectionLabel>
      {STATUS.map((s) => (
        <label key={s.key} className="flex h-8 items-center gap-2">
          <Checkbox checked={on.includes(s.key)} onCheckedChange={(v) => toggle(s.key, v)} />
          <Pill tone={s.tone} icon={s.icon}>
            {s.label}
          </Pill>
        </label>
      ))}
    </Popover>
  );
}

/** Small form
 * Control open to close it after saving. PopoverClose closes it from a Cancel button. */
export function SmallForm() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const toast = useToast();
  const save = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    toast('Link added');
    setUrl('');
  };
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <Link2 /> Add link
        </Button>
      }
    >
      <form onSubmit={save} className="space-y-3">
        <Field label="Address">
          <Input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </Field>
        <div className="flex justify-end gap-1.5">
          <PopoverClose asChild>
            <Button type="button">Cancel</Button>
          </PopoverClose>
          <Button type="submit" variant="primary" disabled={!url.trim()}>
            Add link
          </Button>
        </div>
      </form>
    </Popover>
  );
}

/** Side and alignment
 * It flips when there is no room. Pick the side that keeps the content it explains in view. */
export function Placement() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Popover key={side} side={side} align="center" trigger={<Button className="capitalize">{side}</Button>} className="w-48">
          <p className="text-[12.5px] text-muted-foreground">Opens on the {side} of its trigger.</p>
        </Popover>
      ))}
      <Popover align="end" trigger={<Button>Aligned to end</Button>} className="w-48">
        <p className="text-[12.5px] text-muted-foreground">Its right edge lines up with the trigger.</p>
      </Popover>
    </div>
  );
}

import { ArrowDownUp } from 'lucide-react';
import { useState } from 'react';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';

/** Select
 * Native select props (value, onChange, option children), drawn with Radix. Always controlled. */
export function Default() {
  const [owner, setOwner] = useState('mara');
  return (
    <Select aria-label="Owner" className="w-48" value={owner} onChange={(e) => setOwner(e.target.value)}>
      <option value="mara">Mara Quill</option>
      <option value="ivo">Ivo Brandt</option>
      <option value="lena">Lena Park</option>
    </Select>
  );
}

const people: Record<string, string> = { mara: 'Mara Quill', ivo: 'Ivo Brandt' };

/** With a none option
 * An option with value "" stands for no value; onChange gives back "". */
export function NoneOption() {
  const [owner, setOwner] = useState('');
  return (
    <div className="flex items-center gap-3">
      <Select aria-label="Owner" className="w-48" value={owner} onChange={(e) => setOwner(e.target.value)}>
        <option value="">Nobody</option>
        {Object.entries(people).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
      <span className="text-[12px] text-faint">{owner ? `Assigned to ${people[owner]}` : 'Unassigned'}</span>
    </div>
  );
}

/** Disabled options
 * Keep an option visible but not selectable when it explains what the plan allows. */
export function DisabledOptions() {
  const [plan, setPlan] = useState('team');
  return (
    <Select aria-label="Plan" className="w-56" value={plan} onChange={(e) => setPlan(e.target.value)}>
      <option value="free">Free</option>
      <option value="team">Team</option>
      <option value="enterprise" disabled>
        Enterprise (contact sales)
      </option>
    </Select>
  );
}

/** Disabled
 * The whole select, when the value cannot change right now. */
export function Disabled() {
  return (
    <Select aria-label="Region" className="w-48" value="eu" disabled>
      <option value="eu">Europe (Frankfurt)</option>
      <option value="us">US East</option>
    </Select>
  );
}

/** In a form
 * Inside a Field the label names it, so no aria-label is needed. */
export function InForm() {
  const [lang, setLang] = useState('en');
  const [week, setWeek] = useState('monday');
  return (
    <div className="grid w-72 gap-3">
      <Field label="Language">
        <Select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="en">English</option>
          <option value="de">Deutsch</option>
          <option value="fr">Français</option>
        </Select>
      </Field>
      <Field label="Week starts on" hint="Used in calendars and date pickers.">
        <Select value={week} onChange={(e) => setWeek(e.target.value)}>
          <option value="monday">Monday</option>
          <option value="sunday">Sunday</option>
        </Select>
      </Field>
    </div>
  );
}

/** In a toolbar
 * A compact h-7 select next to small buttons, here to sort a list. */
export function InToolbar() {
  const [sort, setSort] = useState('updated');
  return (
    <div className="flex h-9 w-96 items-center gap-2 border-b border-border px-1 text-[12px] text-muted-foreground">
      <span className="flex-1">24 pages</span>
      <ArrowDownUp className="size-3.5" />
      <Select aria-label="Sort by" className="h-7 w-36" value={sort} onChange={(e) => setSort(e.target.value)}>
        <option value="updated">Last edited</option>
        <option value="created">Created</option>
        <option value="title">Title</option>
      </Select>
    </div>
  );
}

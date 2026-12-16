import { Bug, CircleDot, FileText, Folder, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Combobox, type ComboOption } from '@/components/ui/combobox';
import { Field } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

const COUNTRIES: ComboOption[] = [
  { value: 'at', label: 'Austria' },
  { value: 'be', label: 'Belgium' },
  { value: 'dk', label: 'Denmark' },
  { value: 'fi', label: 'Finland' },
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany', keywords: ['Deutschland'] },
  { value: 'gr', label: 'Greece' },
  { value: 'ie', label: 'Ireland' },
  { value: 'it', label: 'Italy' },
  { value: 'nl', label: 'Netherlands', keywords: ['Holland'] },
  { value: 'no', label: 'Norway' },
  { value: 'pt', label: 'Portugal' },
  { value: 'es', label: 'Spain', keywords: ['España'] },
  { value: 'se', label: 'Sweden' },
  { value: 'ch', label: 'Switzerland' },
];

/** Combobox
 * One value from a long list. Type to filter; keywords match other names too (try "Holland"). */
export function Basic() {
  const [country, setCountry] = useState<string | null>('pt');
  return (
    <Combobox options={COUNTRIES} value={country} onChange={setCountry} placeholder="Choose a country" searchPlaceholder="Search countries" aria-label="Country" className="w-64" />
  );
}

/** With icons and details
 * An icon before each option and faint text on the right, such as a count. */
export function WithDetails() {
  const [project, setProject] = useState<string | null>(null);
  return (
    <Combobox
      value={project}
      onChange={setProject}
      placeholder="Move to project"
      aria-label="Project"
      className="w-64"
      options={[
        { value: 'web', label: 'Website relaunch', icon: <Folder />, detail: '24 pages' },
        { value: 'app', label: 'Mobile app', icon: <Folder />, detail: '61 pages' },
        { value: 'ops', label: 'Operations', icon: <Folder />, detail: '8 pages' },
        { value: 'hiring', label: 'Hiring 2031', icon: <Folder />, detail: '13 pages' },
      ]}
    />
  );
}

/** Groups
 * Options with the same group show under one heading. */
export function Groups() {
  const [type, setType] = useState<string | null>('bug');
  return (
    <Combobox
      value={type}
      onChange={setType}
      placeholder="Issue type"
      aria-label="Issue type"
      className="w-64"
      options={[
        { value: 'bug', label: 'Bug', icon: <Bug />, group: 'Engineering' },
        { value: 'task', label: 'Task', icon: <CircleDot />, group: 'Engineering' },
        { value: 'idea', label: 'Idea', icon: <Lightbulb />, group: 'Product' },
        { value: 'spec', label: 'Spec', icon: <FileText />, group: 'Product' },
        { value: 'research', label: 'User research', icon: <FileText />, group: 'Product', disabled: true },
      ]}
    />
  );
}

/** Multiple
 * Several values, shown as pills. × or Backspace in an empty search removes one. */
export function Multiple() {
  const [people, setPeople] = useState<string[]>(['mara', 'ivo']);
  return (
    <Combobox
      multiple
      value={people}
      onChange={setPeople}
      placeholder="Add reviewers"
      searchPlaceholder="Search people"
      aria-label="Reviewers"
      className="w-72"
      options={[
        { value: 'mara', label: 'Mara Quist', detail: 'Design' },
        { value: 'ivo', label: 'Ivo Brandt', detail: 'Engineering' },
        { value: 'lena', label: 'Lena Okafor', detail: 'Engineering' },
        { value: 'sam', label: 'Sam Reyes', detail: 'Support' },
        { value: 'noor', label: 'Noor Haddad', detail: 'Product' },
      ]}
    />
  );
}

/** Create
 * onCreate offers Create "<typed text>" when nothing matches. Return the new option to select it. */
export function Create() {
  const [labels, setLabels] = useState<ComboOption[]>([
    { value: 'urgent', label: 'Urgent' },
    { value: 'backend', label: 'Backend' },
    { value: 'design', label: 'Design' },
  ]);
  const [chosen, setChosen] = useState<string[]>(['design']);
  return (
    <Combobox
      multiple
      options={labels}
      value={chosen}
      onChange={setChosen}
      placeholder="Add labels"
      searchPlaceholder="Find or create a label"
      aria-label="Labels"
      className="w-72"
      onCreate={(q) => {
        const made = { value: q.toLowerCase().replace(/\s+/g, '-'), label: q };
        setLabels((all) => [...all, made]);
        return made;
      }}
    />
  );
}

/** In a form
 * Under a Field label, at the same h-8 height as inputs. */
export function InForm() {
  const toast = useToast();
  const [country, setCountry] = useState<string | null>(null);
  return (
    <form
      className="grid w-72 gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!country) return toast('Choose a country to see the tax rules.', 'error');
        toast(`Billing country set to ${COUNTRIES.find((c) => c.value === country)?.label}`);
      }}
    >
      <Field label="Billing country" hint="Decides the tax on your invoices.">
        <Combobox options={COUNTRIES} value={country} onChange={setCountry} placeholder="Choose a country" emptyText="No country by that name." aria-label="Billing country" />
      </Field>
      <div>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  );
}

/** Disabled
 * Shown but not open, for a value set somewhere else. */
export function Disabled() {
  return <Combobox options={COUNTRIES} value="de" onChange={() => {}} disabled aria-label="Country" className="w-64" />;
}

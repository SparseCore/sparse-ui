import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';

/** Field
 * A 12px label above the control. The label wraps the control, so clicking it focuses the input. */
export function Default() {
  return (
    <div className="w-72">
      <Field label="Workspace name">
        <Input defaultValue="Acme Docs" />
      </Field>
    </div>
  );
}

/** With hint
 * A faint line below says where the value shows up or what format it takes. */
export function WithHint() {
  return (
    <div className="w-72">
      <Field label="URL slug" hint="Lowercase letters, numbers and dashes.">
        <Input defaultValue="launch-plan" className="font-mono text-[11.5px]" />
      </Field>
    </div>
  );
}

/** With error
 * Mark the control invalid and put the message in the hint, in red. */
export function WithError() {
  const [name, setName] = useState('');
  const empty = name.trim() === '';
  return (
    <div className="w-72">
      <Field label="Project name" hint={empty ? <span className="text-red">Give the project a name.</span> : 'Shown in the sidebar.'}>
        <Input
          aria-invalid={empty}
          className={empty ? 'border-red focus-visible:border-red focus-visible:ring-red/25' : undefined}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
    </div>
  );
}

/** With select and textarea
 * Field wraps any control the same way. */
export function OtherControls() {
  const [owner, setOwner] = useState('mara');
  return (
    <div className="grid w-72 gap-3">
      <Field label="Owner">
        <Select value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">Nobody</option>
          <option value="mara">Mara Quill</option>
          <option value="ivo">Ivo Brandt</option>
        </Select>
      </Field>
      <Field label="Description" hint="Optional.">
        <Textarea rows={3} placeholder="What is this project for" />
      </Field>
    </div>
  );
}

/** Two columns
 * Short related values side by side; keep long ones full width. */
export function TwoColumns() {
  return (
    <div className="grid w-96 grid-cols-2 gap-3">
      <Field label="First name">
        <Input defaultValue="Mara" />
      </Field>
      <Field label="Last name">
        <Input defaultValue="Quill" />
      </Field>
      <div className="col-span-2">
        <Field label="Email">
          <Input type="email" defaultValue="mara@example.com" />
        </Field>
      </div>
    </div>
  );
}

/** In a form
 * Fields stack with gap-3, the action sits right. Errors that come back from the server go in a toast. */
export function InForm() {
  const [name, setName] = useState('Quarterly plan');
  const [visibility, setVisibility] = useState('team');
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      if (name.trim().toLowerCase() === 'roadmap') toast('A page named Roadmap already exists. Pick another name.', 'error');
      else toast('Page saved');
    }, 800);
  };
  return (
    <form
      className="grid w-80 gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Field label="Name" hint="Try Roadmap to see an error.">
        <Input required value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Visibility">
        <Select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="private">Only me</option>
          <option value="team">Everyone in Acme</option>
        </Select>
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="reset" size="md" onClick={() => setName('')}>
          Clear
        </Button>
        <Button type="submit" size="md" variant="primary" loading={saving}>
          Save
        </Button>
      </div>
    </form>
  );
}

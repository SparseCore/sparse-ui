import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { useToast } from '@/components/ui/toast';
import { day } from '@/lib/utils';

/** Radio group
 * One choice from two to five options that are all worth seeing. */
export function Basic() {
  const [theme, setTheme] = useState('system');
  return (
    <RadioGroup
      value={theme}
      onValueChange={setTheme}
      aria-label="Theme"
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'system', label: 'Match the system' },
      ]}
    />
  );
}

/** With hints
 * A faint line under each option says what it means. */
export function WithHints() {
  const [plan, setPlan] = useState('team');
  return (
    <RadioGroup
      value={plan}
      onValueChange={setPlan}
      aria-label="Plan"
      className="max-w-sm"
      options={[
        { value: 'free', label: 'Free', hint: 'Up to 3 projects and 1 GB of files' },
        { value: 'team', label: 'Team', hint: 'Unlimited projects, 5 seats, 100 GB' },
        { value: 'business', label: 'Business', hint: 'Single sign-on, audit log, 1 TB' },
      ]}
    />
  );
}

/** Horizontal
 * Short labels fit on one line. */
export function Horizontal() {
  const [density, setDensity] = useState('compact');
  return (
    <RadioGroup
      value={density}
      onValueChange={setDensity}
      orientation="horizontal"
      aria-label="Row density"
      options={[
        { value: 'compact', label: 'Compact' },
        { value: 'default', label: 'Default' },
        { value: 'roomy', label: 'Roomy' },
      ]}
    />
  );
}

/** Disabled option
 * Keep an option visible and say in its hint why it is not available. */
export function DisabledOption() {
  const [format, setFormat] = useState('markdown');
  return (
    <RadioGroup
      value={format}
      onValueChange={setFormat}
      aria-label="Export format"
      options={[
        { value: 'markdown', label: 'Markdown', hint: 'One .md file per page' },
        { value: 'html', label: 'HTML', hint: 'A folder you can open in a browser' },
        { value: 'pdf', label: 'PDF', hint: 'Available on the Team plan', disabled: true },
      ]}
    />
  );
}

/** In a form
 * Under a Field label, next to other controls. The choice can change what else the form asks. */
export function InForm() {
  const toast = useToast();
  const [name, setName] = useState('Weekly report');
  const [when, setWhen] = useState('now');
  const [date, setDate] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-sm gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (when === 'later' && !date) return toast('Pick a date to send it on.', 'error');
        toast(when === 'now' ? `Sent "${name}"` : `"${name}" will be sent on ${day(date)}`);
      }}
    >
      <Field label="Name">
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div className="space-y-1.5">
        <div className="text-[12px] font-medium text-muted-foreground">Send</div>
        <RadioGroup
          value={when}
          onValueChange={setWhen}
          orientation="horizontal"
          aria-label="Send"
          options={[
            { value: 'now', label: 'Now' },
            { value: 'later', label: 'Later' },
          ]}
        />
      </div>
      {when === 'later' && (
        <Field label="Send on">
          <DateField value={date} onChange={setDate} />
        </Field>
      )}
      <div>
        <Button type="submit" variant="primary">
          {when === 'now' ? 'Send now' : 'Schedule'}
        </Button>
      </div>
    </form>
  );
}

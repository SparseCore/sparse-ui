import { Filter, Folder, Home, Inbox, Settings, Star } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DateField } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { SectionLabel } from '@/components/ui/section-label';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

/** Sheet
 * Settings that block the page while they change. Actions are pinned to the bottom in the footer. */
export function Basic() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Acme Docs');
  const [digest, setDigest] = useState(true);
  const toast = useToast();
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Settings /> Workspace settings
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Workspace settings"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false);
                toast('Settings saved');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px]">Weekly digest</div>
              <div className="text-[12px] text-muted-foreground">An email on Monday with what changed.</div>
            </div>
            <Switch checked={digest} onChange={setDigest} label="Weekly digest" />
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** Long form
 * Too many fields for a Dialog. Wider, with a description, and the body scrolls under a fixed header and footer. */
export function LongForm() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('contract');
  const [expires, setExpires] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const toast = useToast();
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        New document
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="New document"
        description="Add the details now; you can attach the file later."
        width={480}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!title.trim()}
              onClick={() => {
                setOpen(false);
                toast(`Added "${title.trim()}"`);
              }}
            >
              Add document
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title">
            <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lease agreement" />
          </Field>
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value)} className="w-full">
              <option value="contract">Contract</option>
              <option value="insurance">Insurance</option>
              <option value="id">ID document</option>
              <option value="receipt">Receipt</option>
            </Select>
          </Field>
          <Field label="Expires" hint="We remind you 30 days before.">
            <DateField value={expires} onChange={setExpires} className="w-full" placeholder="Never" />
          </Field>
          <Field label="Notes">
            <Textarea rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
        </div>
      </Sheet>
    </>
  );
}

const NAV = [
  { label: 'Home', icon: Home },
  { label: 'Inbox', icon: Inbox },
  { label: 'Favourites', icon: Star },
  { label: 'All documents', icon: Folder },
];

/** From the left
 * Navigation on a narrow window, where the sidebar does not fit. No footer: picking an item closes it. */
export function Left() {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState('Home');
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open navigation</Button>
      <Sheet open={open} onOpenChange={setOpen} title="Acme Docs" side="left" width={280}>
        <nav className="-mx-2 space-y-0.5">
          {NAV.map((n) => (
            <button
              key={n.label}
              type="button"
              onClick={() => {
                setAt(n.label);
                setOpen(false);
              }}
              className={cn('flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover', at === n.label ? 'bg-hover font-medium' : 'text-muted-foreground')}
            >
              <n.icon className="size-4" /> {n.label}
            </button>
          ))}
        </nav>
      </Sheet>
    </>
  );
}

/** From the bottom
 * Filters on a phone-sized screen. It takes the full width and at most 85% of the height. */
export function Bottom() {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState('edited');
  const [archived, setArchived] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Filter /> Filters
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="Filters" side="bottom" footer={<Button variant="primary" onClick={() => setOpen(false)}>Show results</Button>}>
        <div className="mx-auto max-w-md space-y-3">
          <SectionLabel>Sort by</SectionLabel>
          <RadioGroup
            value={sort}
            onValueChange={setSort}
            aria-label="Sort by"
            options={[
              { value: 'edited', label: 'Last edited' },
              { value: 'created', label: 'Created' },
              { value: 'title', label: 'Title' },
            ]}
          />
          <label className="flex h-8 items-center gap-2 text-[13px]">
            <Checkbox checked={archived} onCheckedChange={setArchived} /> Include archived
          </label>
        </div>
      </Sheet>
    </>
  );
}

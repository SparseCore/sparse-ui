import { Keyboard, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Dialog, DialogActions } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { modKey } from '@/lib/utils';

/** Dialog
 * A short task that needs an answer before the page goes on. Cancel on the left, the action on the right. */
export function Basic() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Quarterly plan');
  const toast = useToast();
  const save = () => {
    setOpen(false);
    toast(`Renamed to "${name}"`);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename page" description="Links to this page keep working." width={420}>
        <Field label="Name">
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && name.trim() && save()} />
        </Field>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" disabled={!name.trim()} onClick={save}>
            Rename
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

/** Form
 * A few fields that create a record. The action stays disabled until the required field has a value. */
export function Form() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('mara');
  const [notes, setNotes] = useState('');
  const toast = useToast();
  const create = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    toast(`Created "${title.trim()}"`);
    setTitle('');
    setNotes('');
  };
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Plus /> New project
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="New project">
        <form onSubmit={create} className="space-y-3">
          <Field label="Title">
            <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Website relaunch" />
          </Field>
          <Field label="Owner">
            <Select value={owner} onChange={(e) => setOwner(e.target.value)} className="w-full">
              <option value="mara">Mara Lind</option>
              <option value="tom">Tom Berg</option>
              <option value="ines">Ines Roth</option>
            </Select>
          </Field>
          <Field label="Notes" hint="Optional. Markdown works.">
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <DialogActions>
            <Button type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!title.trim()}>
              Create project
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

/** Waiting on the server
 * The action keeps its label and shows a spinner; a failure stays open and says what to do. */
export function Async() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const invite = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    if (!email.includes('@')) return toast(`Could not invite "${email}": that is not an email address. Check it and try again.`, 'error');
    setOpen(false);
    setEmail('');
    toast(`Invited ${email}`);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Invite member</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Invite member" description="They get an email with a link to join this workspace." width={420}>
        <Field label="Email">
          <Input autoFocus type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
        </Field>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" loading={sending} disabled={!email.trim()} onClick={invite}>
            Send invite
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

const SHORTCUTS: { label: string; keys: string[] }[] = [
  { label: 'Search', keys: [modKey, 'K'] },
  { label: 'New page', keys: [modKey, 'N'] },
  { label: 'Rename', keys: ['F2'] },
  { label: 'Duplicate', keys: [modKey, 'D'] },
  { label: 'Close the top layer', keys: ['Esc'] },
];

/** Read only
 * Information with no decision to make: no action row, the close button and Esc are enough. */
export function ReadOnly() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        <Keyboard /> Keyboard shortcuts
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Keyboard shortcuts" width={380}>
        <div className="divide-y divide-border">
          {SHORTCUTS.map((s) => (
            <div key={s.label} className="flex h-8 items-center justify-between text-[13px]">
              <span>{s.label}</span>
              <span className="flex gap-1">
                {s.keys.map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </Dialog>
    </>
  );
}

/** Unsaved changes
 * Closing with edits asks first, so a stray Esc or click outside does not lose work. */
export function UnsavedChanges() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const confirm = useConfirm();
  const toast = useToast();
  const close = async (next: boolean) => {
    if (next) return setOpen(true);
    if (text.trim() && !(await confirm({ title: 'Discard this comment?', body: 'What you wrote is not saved anywhere.', action: 'Discard' }))) return;
    setOpen(false);
    setText('');
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add comment</Button>
      <Dialog open={open} onOpenChange={close} title="Add comment" width={440}>
        <Textarea autoFocus rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment" />
        <DialogActions>
          <Button onClick={() => close(false)}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!text.trim()}
            onClick={() => {
              setOpen(false);
              setText('');
              toast('Comment added');
            }}
          >
            Comment
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

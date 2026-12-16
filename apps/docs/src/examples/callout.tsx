import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { useToast } from '@/components/ui/toast';

/** Callout
 * A message that stays in the page. For a result that passes, use a toast. */
export function Basic() {
  return (
    <Callout className="max-w-lg">
      Pages you share keep their own link. Moving a page to another space does not change it.
    </Callout>
  );
}

/** Tones
 * note for information, tip for a better way, warning before something risky, danger for an error that stays. */
export function Tones() {
  return (
    <div className="grid max-w-lg gap-2">
      <Callout tone="note">Changes sync to your other devices within a minute.</Callout>
      <Callout tone="tip">Press Ctrl K to jump to any page by name.</Callout>
      <Callout tone="warning">This space is shared with 12 people outside your team.</Callout>
      <Callout tone="danger">The last backup failed. Your files are safe, but newer changes are not backed up.</Callout>
    </div>
  );
}

/** With title
 * A bold first line, and the details under it in muted text. */
export function WithTitle() {
  return (
    <div className="grid max-w-lg gap-2">
      <Callout tone="warning" title="This deletes 12 rows">
        They go to the trash and stay there for 30 days.
      </Callout>
      <Callout tone="note" title="Import finished with 3 skipped rows">
        Rows without a title were skipped. Add a title and import the file again to bring them in.
      </Callout>
    </div>
  );
}

/** With action
 * A small button on the right for the next step. */
export function WithAction() {
  const toast = useToast();
  const [retrying, setRetrying] = useState(false);
  const retry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      toast('Could not reach the server. Check your connection and try again.', 'error');
    }, 1200);
  };
  return (
    <Callout
      tone="danger"
      title="Sync stopped"
      className="max-w-lg"
      action={
        <Button size="sm" loading={retrying} onClick={retry}>
          Try again
        </Button>
      }
    >
      The last 4 changes are only on this device.
    </Callout>
  );
}

/** Dismissible
 * A tip the user can close. Save that it was closed, so it does not come back. */
export function Dismissible() {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        Show the tip again
      </Button>
    );
  return (
    <Callout
      tone="tip"
      title="Drag rows to reorder"
      className="max-w-lg"
      action={
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Got it
        </Button>
      }
    >
      Or focus a grip and press ↑ / ↓.
    </Callout>
  );
}

/** In a form
 * Above the fields it is about, before the user commits. */
export function InForm() {
  const toast = useToast();
  return (
    <div className="max-w-md space-y-3 rounded-lg border border-border bg-card p-4">
      <div className="font-heading text-[14px] font-bold">Transfer ownership</div>
      <Callout tone="warning">You become an editor. Only the new owner can give it back.</Callout>
      <div className="flex justify-end gap-2">
        <Button>Cancel</Button>
        <Button variant="primary" onClick={() => toast('Ownership moved to Lena Okafor')}>
          Transfer to Lena
        </Button>
      </div>
    </div>
  );
}

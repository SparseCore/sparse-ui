import { Upload } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { message, plural } from '@/lib/utils';

/** Success
 * Says what passed, then leaves on its own after 3.5 s. */
export function Success() {
  const toast = useToast();
  return <Button onClick={() => toast('Saved 3 files')}>Save all</Button>;
}

/** Error
 * Stays until dismissed. Say what happened and what to do next. */
export function Failure() {
  const toast = useToast();
  return <Button onClick={() => toast('Could not save "Lease.pdf": the folder is read-only. Pick another folder in Settings.', 'error')}>Save to folder</Button>;
}

/** After a request
 * The button waits with a spinner; the toast reports the result. Errors carry the reason from the catch. */
export function AfterRequest() {
  const [fail, setFail] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const upload = async () => {
    setBusy(true);
    try {
      await new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error('the server did not answer')) : resolve(null)), 1000));
      toast(`Uploaded ${plural(2, 'file')}`);
    } catch (e) {
      toast(`Could not upload: ${message(e)}. Check your connection and try again.`, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex items-center gap-4">
      <Button loading={busy} onClick={upload}>
        <Upload /> Upload
      </Button>
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Switch checked={fail} onChange={setFail} label="Make it fail" />
        Make it fail
      </label>
    </div>
  );
}

/** One toast per result
 * Several actions in a row stack up to four; older ones leave first. Name the thing so each one is clear. */
export function Stack() {
  const toast = useToast();
  const [n, setN] = useState(1);
  return (
    <Button
      onClick={() => {
        toast(`Archived "Invoice ${String(n).padStart(3, '0')}"`);
        setN(n + 1);
      }}
    >
      Archive next invoice
    </Button>
  );
}

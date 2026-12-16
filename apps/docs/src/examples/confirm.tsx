import { FileText, Trash2, UserMinus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { useToast } from '@/components/ui/toast';
import { plural } from '@/lib/utils';

/** Move to trash
 * Every delete asks first, even when it can be restored. The title names the thing; the button repeats the verb. */
export function Basic() {
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    if (!(await confirm({ title: 'Delete "Lease agreement"?', body: 'It goes to the trash. You can restore it from there for 30 days.', action: 'Move to trash' }))) return;
    toast('Moved to the trash');
  };
  return (
    <Button variant="danger" onClick={remove}>
      <Trash2 /> Delete
    </Button>
  );
}

/** Delete for good
 * When there is no way back, the body says so plainly. */
export function Permanent() {
  const confirm = useConfirm();
  const toast = useToast();
  const purge = async () => {
    const yes = await confirm({ title: 'Empty the trash?', body: '12 pages are deleted for good. This cannot be undone.', action: 'Empty trash' });
    if (yes) toast('Trash emptied');
  };
  return <Button onClick={purge}>Empty trash</Button>;
}

/** Remove from a list
 * Ask, then remove the row. Cancel leaves everything as it was. */
export function RemoveRow() {
  const [people, setPeople] = useState(['Mara Lind', 'Tom Berg', 'Ines Roth']);
  const confirm = useConfirm();
  const remove = async (name: string) => {
    if (!(await confirm({ title: `Remove "${name}"?`, body: 'They lose access to this workspace at once. You can invite them again later.', action: 'Remove member' }))) return;
    setPeople((all) => all.filter((p) => p !== name));
  };
  return (
    <div className="w-full max-w-sm divide-y divide-border rounded-lg border border-border bg-card">
      {people.map((p) => (
        <div key={p} className="flex h-9 items-center gap-2 px-3 text-[13px]">
          <span className="min-w-0 flex-1 truncate">{p}</span>
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${p}`} className="hover:text-red" onClick={() => remove(p)}>
            <UserMinus />
          </Button>
        </div>
      ))}
      {people.length === 0 && (
        <Empty icon={UserMinus} title="No members">
          Invite someone to share this workspace.
        </Empty>
      )}
    </div>
  );
}

const PAGES = ['Budget 2027', 'Team offsite', 'Old roadmap', 'Meeting notes'];

/** Several at once
 * For a selection, the title gives the count and the button says how many go. */
export function Bulk() {
  const [pages, setPages] = useState(PAGES);
  const [picked, setPicked] = useState<string[]>(['Old roadmap', 'Meeting notes']);
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    const what = plural(picked.length, 'page');
    if (!(await confirm({ title: `Delete ${what}?`, body: 'They go to the trash, with their sub-pages.', action: `Delete ${what}` }))) return;
    setPages((all) => all.filter((p) => !picked.includes(p)));
    setPicked([]);
    toast(`Moved ${what} to the trash`);
  };
  return (
    <div className="w-full max-w-sm space-y-2">
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {pages.map((p) => (
          <label key={p} className="flex h-9 items-center gap-2 px-3 text-[13px]">
            <Checkbox checked={picked.includes(p)} onCheckedChange={(v) => setPicked((all) => (v ? [...all, p] : all.filter((x) => x !== p)))} />
            <FileText className="size-3.5 text-muted-foreground" />
            <span className="truncate">{p}</span>
          </label>
        ))}
      </div>
      <div className="flex justify-end">
        <Button variant="danger" disabled={picked.length === 0} onClick={remove}>
          <Trash2 /> Delete {picked.length || ''}
        </Button>
      </div>
    </div>
  );
}

import { FileText, ImageUp, Paperclip, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { DropZone, FileDrop, MB } from '@/components/ui/drop-zone';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/toast';

const fileSize = (bytes: number) => (bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`);

/** Drop zone
 * Where upload is the task. Drop files, or click (or press Enter) to open the file picker. */
export function Basic() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="w-96 space-y-2">
      <DropZone multiple onFiles={(f) => setFiles((all) => [...all, ...f])} />
      {files.map((f, i) => (
        <div key={i} className="flex h-8 items-center gap-2 rounded-md bg-muted px-2 text-[13px]">
          <FileText className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{f.name}</span>
          <span className="text-[11.5px] tabular-nums text-faint">{fileSize(f.size)}</span>
        </div>
      ))}
    </div>
  );
}

/** Type and size rules
 * accept and maxSize show under the title, and refused files go to onReject with the reason. Say it in an error toast. */
export function Rules() {
  const toast = useToast();
  return (
    <DropZone
      accept="image/*,.pdf"
      maxSize={5 * MB}
      multiple
      onFiles={(f) => toast(`Added ${f.length} file${f.length > 1 ? 's' : ''}`)}
      onReject={(r) => toast(`${r.map((x) => x.reason).join(' ')} Choose a PDF or an image up to 5 MB.`, 'error')}
      className="w-96"
    />
  );
}

/** One file
 * Without multiple, a second file is refused. Use your own title and hint. */
export function OneFile() {
  const toast = useToast();
  const [photo, setPhoto] = useState<string | null>(null);
  return (
    <div className="flex w-96 items-center gap-3">
      <Avatar name="Mara Quist" src={photo} size="lg" />
      <DropZone
        accept="image/png,image/jpeg"
        maxSize={2 * MB}
        title="Drop a photo, or click to choose"
        hint="PNG or JPG, up to 2 MB"
        onFiles={([f]) => f && setPhoto(URL.createObjectURL(f))}
        onReject={(r) => toast(r[0]?.reason ?? 'That file cannot be used.', 'error')}
        className="flex-1 py-4"
      />
    </div>
  );
}

interface Upload {
  id: string;
  name: string;
  size: number;
  sent: number;
}

/** Upload list
 * Each file gets a row with progress. Removing a file asks first. */
export function UploadList() {
  const confirm = useConfirm();
  const [uploads, setUploads] = useState<Upload[]>([{ id: 'u1', name: 'Floor plan.pdf', size: 3.4 * MB, sent: 1 }]);
  const start = (files: File[]) => {
    const added = files.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size, sent: 0 }));
    setUploads((all) => [...all, ...added]);
    for (const u of added) {
      let sent = 0;
      const t = setInterval(() => {
        sent = Math.min(1, sent + 0.2);
        setUploads((all) => all.map((x) => (x.id === u.id ? { ...x, sent } : x)));
        if (sent >= 1) clearInterval(t);
      }, 300);
    }
  };
  const remove = async (u: Upload) => {
    if (await confirm({ title: `Remove "${u.name}"?`, body: 'The file is taken off this project.', action: 'Remove file' })) setUploads((all) => all.filter((x) => x.id !== u.id));
  };
  return (
    <div className="w-96 space-y-2">
      <DropZone multiple maxSize={20 * MB} onFiles={start} title="Add files to the project" className="py-4" />
      {uploads.map((u) => (
        <div key={u.id} className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5">
          <FileText className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2 text-[12.5px]">
              <span className="truncate">{u.name}</span>
              <span className="shrink-0 tabular-nums text-faint">{u.sent < 1 ? `${Math.round(u.sent * 100)}%` : fileSize(u.size)}</span>
            </div>
            <Progress value={u.sent} tone={u.sent < 1 ? 'signal' : 'green'} aria-label={`Upload of ${u.name}`} className="mt-1" />
          </div>
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${u.name}`} className="hover:text-red" onClick={() => void remove(u)}>
            <Trash2 />
          </Button>
        </div>
      ))}
    </div>
  );
}

/** Custom content
 * Pass children to draw your own inside the zone; the rules and the click still work. */
export function CustomContent() {
  const toast = useToast();
  return (
    <DropZone accept="image/*" multiple onFiles={(f) => toast(`Added ${f.length} image${f.length > 1 ? 's' : ''} to the gallery`)} className="w-96 flex-row gap-3 py-4 text-left">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
        <ImageUp className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-medium">Add images to the gallery</div>
        <div className="text-[12px] text-faint">Drop them here or click to browse</div>
      </div>
    </DropZone>
  );
}

/** Disabled
 * When files cannot be added right now. Say why next to it. */
export function Disabled() {
  return (
    <div className="w-96 space-y-1.5">
      <DropZone disabled onFiles={() => {}} />
      <div className="text-[11.5px] text-faint">Storage is full. Delete some files to add new ones.</div>
    </div>
  );
}

/** File drop over an area
 * FileDrop wraps an area that also takes files (a note, a list). The overlay shows only while files are dragged over it. */
export function OverArea() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileDrop multiple onFiles={(f) => setFiles((all) => [...all, ...f])} label="Drop to attach to this note" className="w-96">
      <div className="rounded-md border border-border p-4 text-[13px]">
        <div className="font-medium">Kickoff notes</div>
        <p className="mt-1 text-muted-foreground">Drag files from your desktop over this note to attach them.</p>
        <div className="mt-3 space-y-1">
          {files.map((f, i) => (
            <div key={i} className="flex h-7 items-center gap-2 rounded-md bg-muted px-2 text-[12px]">
              <Paperclip className="size-3.5 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="tabular-nums text-faint">{fileSize(f.size)}</span>
            </div>
          ))}
          {!files.length && <div className="text-[11.5px] text-faint">No attachments</div>}
        </div>
      </div>
    </FileDrop>
  );
}

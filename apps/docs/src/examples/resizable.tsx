import { FileImage, FileSpreadsheet, FileText, Folder, Info } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ResizeHandle, useResizable } from '@/components/ui/resizable';
import { cn } from '@/lib/utils';

const FILES = [
  { id: '1', name: 'Lease agreement.pdf', icon: FileText, size: '1.2 MB', edited: '12 Dec 2026' },
  { id: '2', name: 'Budget 2027.xlsx', icon: FileSpreadsheet, size: '84 KB', edited: '9 Dec 2026' },
  { id: '3', name: 'Office floor plan.png', icon: FileImage, size: '2.4 MB', edited: '2 Dec 2026' },
  { id: '4', name: 'Board minutes.pdf', icon: FileText, size: '310 KB', edited: '28 Nov 2026' },
];

/** List and preview
 * The handle sits on the list's right edge. Drag it, use the arrow keys when focused, or double-click to reset. */
export function ListPreview() {
  const list = useResizable('example.files', { initial: 220, min: 160, max: 360 });
  const [open, setOpen] = useState(FILES[0]!);
  return (
    <div className="flex h-64 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <aside style={{ width: list.width }} className="relative shrink-0 bg-sidebar p-1">
        {FILES.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setOpen(f)}
            className={cn('flex h-7 w-full items-center gap-2 rounded px-2 text-left text-[13px] hover:bg-hover', open.id === f.id && 'bg-hover font-medium')}
          >
            <f.icon className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate" title={f.name}>
              {f.name}
            </span>
          </button>
        ))}
        <ResizeHandle {...list.handle} side="right" label="Resize the file list" />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
        <open.icon className="size-8 text-faint" strokeWidth={1.5} />
        <div className="max-w-full truncate font-heading text-[14px] font-bold">{open.name}</div>
        <div className="text-[11.5px] text-faint">
          {open.size} · edited {open.edited}
        </div>
      </main>
    </div>
  );
}

/** Inspector on the right
 * side="left" puts the handle on the panel's left edge: dragging left makes it wider. */
export function Inspector() {
  const panel = useResizable('example.inspector', { initial: 240, min: 180, max: 340 });
  return (
    <div className="flex h-56 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <main className="min-w-0 flex-1 p-4">
        <div className="font-heading text-[14px] font-bold">Lease agreement</div>
        <p className="mt-1 text-[12.5px] text-muted-foreground">Twelve-month lease for the second floor, renewable each January with three months notice.</p>
      </main>
      <aside style={{ width: panel.width }} className="relative shrink-0 bg-sidebar p-3">
        <ResizeHandle {...panel.handle} side="left" label="Resize the inspector" />
        <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
          <Info className="size-3.5" /> Details
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12.5px]">
          <dt className="text-muted-foreground">Owner</dt>
          <dd className="truncate">Ines Costa</dd>
          <dt className="text-muted-foreground">Expires</dt>
          <dd className="truncate">31 Jan 2027</dd>
          <dt className="text-muted-foreground">Size</dt>
          <dd className="truncate">1.2 MB</dd>
        </dl>
      </aside>
    </div>
  );
}

/** Three panes
 * Two handles, each with its own key, so a folder list, a file list and a preview keep their widths apart. */
export function ThreePanes() {
  const folders = useResizable('example.three.folders', { initial: 150, min: 120, max: 220 });
  const files = useResizable('example.three.files', { initial: 200, min: 150, max: 280 });
  return (
    <div className="flex h-56 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-[13px] shadow-xs">
      <aside style={{ width: folders.width }} className="relative shrink-0 bg-sidebar p-1">
        {['Contracts', 'Finance', 'People'].map((f, i) => (
          <div key={f} className={cn('flex h-7 items-center gap-2 rounded px-2', i === 0 && 'bg-hover font-medium')}>
            <Folder className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{f}</span>
          </div>
        ))}
        <ResizeHandle {...folders.handle} side="right" label="Resize the folders" />
      </aside>
      <section style={{ width: files.width }} className="relative shrink-0 p-1">
        {['Lease agreement.pdf', 'Vendor contract.pdf', 'NDA Acme.pdf'].map((f, i) => (
          <div key={f} className={cn('flex h-7 items-center gap-2 rounded px-2', i === 0 && 'bg-hover')}>
            <FileText className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate" title={f}>
              {f}
            </span>
          </div>
        ))}
        <ResizeHandle {...files.handle} side="right" label="Resize the files" />
      </section>
      <main className="flex min-w-0 flex-1 items-center justify-center p-4 text-[12.5px] text-muted-foreground">Preview of Lease agreement.pdf</main>
    </div>
  );
}

/** Showing the width
 * The hook returns the width; show it while tuning a layout, or offer reset as a button. The max follows the window. */
export function ShowWidth() {
  const side = useResizable('example.width', { initial: 240, min: 160, max: () => Math.min(420, window.innerWidth / 3) });
  return (
    <div className="w-full max-w-2xl space-y-2">
      <div className="flex h-40 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <aside style={{ width: side.width }} className="relative flex shrink-0 items-center justify-center bg-sidebar">
          <span className="font-heading text-[20px] font-bold tabular-nums leading-none">
            {side.width}
            <span className="ml-0.5 font-sans text-[12px] font-normal text-faint">px</span>
          </span>
          <ResizeHandle {...side.handle} side="right" label="Resize the panel" />
        </aside>
        <main className="flex-1" />
      </div>
      <div className="flex items-center gap-2 text-[11.5px] text-faint">
        <span className="tabular-nums">
          {side.handle.min} to {Math.round(side.handle.max)} px
        </span>
        <Button variant="ghost" onClick={side.reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

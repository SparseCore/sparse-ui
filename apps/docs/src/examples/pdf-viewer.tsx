import { Download, FileText, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { PdfViewer } from '@/components/ui/pdf-viewer';
import { Sheet } from '@/components/ui/sheet';

/** PDF viewer
 * Pages fit the width; the toolbar zooms and downloads. Give it a fixed height. */
export function Basic() {
  return <PdfViewer src="/sample.pdf" fileName="Sample invoice.pdf" className="h-[460px]" />;
}

/** Preview before download
 * Open the file in a dialog from a list, so people check it before they save it. */
export function InDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-card px-2.5 text-[13px]">
        <FileText className="size-4 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate">Invoice ACME-0001.pdf</span>
        <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
          Preview
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen} title="Invoice ACME-0001.pdf" width={760}>
        <PdfViewer src="/sample.pdf" fileName="Invoice ACME-0001.pdf" className="h-[60vh]" />
      </Dialog>
    </>
  );
}

/** Beside a record
 * A sheet keeps the record in view while the file is open. */
export function InSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <FileText /> Open contract
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="Lease agreement.pdf" width={640}>
        <PdfViewer src="/sample.pdf" fileName="Lease agreement.pdf" className="h-full" />
      </Sheet>
    </>
  );
}

/** Attachment list
 * One viewer below the list shows the file the user picks. */
export function Attachments() {
  const files = ['Sample invoice.pdf', 'Delivery note.pdf'];
  const [shown, setShown] = useState<string | null>(files[0] ?? null);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {files.map((f) => (
          <Button key={f} size="sm" variant={shown === f ? 'subtle' : 'ghost'} onClick={() => setShown(f)}>
            <FileText /> {f}
          </Button>
        ))}
        {shown && (
          <Button size="icon-sm" variant="ghost" aria-label="Close preview" className="ml-auto" onClick={() => setShown(null)}>
            <X />
          </Button>
        )}
      </div>
      {shown ? (
        <PdfViewer key={shown} src="/sample.pdf" fileName={shown} className="h-[360px]" />
      ) : (
        <a href="/sample.pdf" download className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
          <Download className="size-3.5" /> Download all
        </a>
      )}
    </div>
  );
}

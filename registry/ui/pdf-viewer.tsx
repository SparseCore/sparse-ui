'use client';
import { ChevronDown, ChevronUp, FileDown, FileWarning, Minus, MoveHorizontal, Plus } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Tip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

/* Preview a PDF before downloading it: pages stacked in a scroll box, fit to width by default.
   pdf.js loads on first use, so it costs nothing until a viewer opens. `src` must be same-origin
   or send CORS headers; proxy third-party files (such as Stripe invoices) through your server.
   <PdfViewer src={`/invoices/${id}/pdf`} fileName="Invoice ACME-0001.pdf" className="h-[70vh]" /> */

type Pdfjs = typeof import('pdfjs-dist');
type Zoom = 'fit' | number;

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
const GUTTER = 32;

let pdfjs: Promise<Pdfjs> | undefined;
function loadPdfjs(): Promise<Pdfjs> {
  pdfjs ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  });
  return pdfjs;
}

export function PdfViewer({ src, fileName, className }: { src: string; fileName?: string; className?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState<Zoom>('fit');
  const [width, setWidth] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    setDoc(null);
    setFailed(false);
    setZoom('fit');
    loadPdfjs()
      .then(async (lib) => {
        // Closed while pdf.js was still downloading: start nothing.
        if (cancelled) return;
        const task = lib.getDocument({ url: src, withCredentials: true });
        destroy = () => void task.destroy();
        const loaded = await task.promise;
        const first = await loaded.getPage(1);
        if (cancelled) return void task.destroy();
        setPageWidth(first.getViewport({ scale: 1 }).width);
        setCurrent(1);
        setDoc(loaded);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [src]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fit = pageWidth && width ? Math.max(0.25, (width - GUTTER) / pageWidth) : 1;
  const scale = zoom === 'fit' ? fit : zoom;
  const pages = doc?.numPages ?? 0;

  const step = (dir: 1 | -1) => {
    const next = dir > 0 ? ZOOM_STEPS.find((z) => z > scale + 0.01) : [...ZOOM_STEPS].reverse().find((z) => z < scale - 0.01);
    if (next) setZoom(next);
  };
  // The current page is the last one whose top passed the upper third of the view; a tall zoomed
  // page is never half visible, so an intersection threshold can't tell.
  const track = () => {
    const el = scroller.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return setCurrent(pages);
    const line = el.scrollTop + el.clientHeight / 3;
    let n = 1;
    el.querySelectorAll<HTMLElement>('[data-page]').forEach((page) => {
      if (page.offsetTop <= line) n = Number(page.dataset.page);
    });
    setCurrent(n);
  };
  const goTo = (n: number) => {
    scroller.current?.querySelector(`[data-page="${n}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const download = (
    <a href={src} download={fileName ?? true} className={cn(buttonVariants({ variant: 'primary' }), 'ml-auto @sm:ml-0')}>
      <FileDown /> Download
    </a>
  );

  return (
    <div className={cn('@container flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card', className)}>
      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
        <Tip label="Previous page">
          <Button variant="ghost" size="icon" aria-label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)}>
            <ChevronUp />
          </Button>
        </Tip>
        <Tip label="Next page">
          <Button variant="ghost" size="icon" aria-label="Next page" disabled={!pages || current >= pages} onClick={() => goTo(current + 1)}>
            <ChevronDown />
          </Button>
        </Tip>
        <span className="min-w-12 text-[12.5px] tabular-nums text-muted-foreground" aria-live="polite">
          {pages ? `${current} / ${pages}` : ''}
        </span>
        <div className="mx-auto hidden items-center gap-0.5 @sm:flex">
          <Tip label="Zoom out">
            <Button variant="ghost" size="icon" aria-label="Zoom out" disabled={!doc || scale <= ZOOM_STEPS[0]!} onClick={() => step(-1)}>
              <Minus />
            </Button>
          </Tip>
          <span className="w-11 text-center text-[12.5px] tabular-nums text-muted-foreground">{doc ? `${Math.round(scale * 100)}%` : ''}</span>
          <Tip label="Zoom in">
            <Button variant="ghost" size="icon" aria-label="Zoom in" disabled={!doc || scale >= ZOOM_STEPS.at(-1)!} onClick={() => step(1)}>
              <Plus />
            </Button>
          </Tip>
          <Tip label="Fit to width">
            <Button variant={zoom === 'fit' ? 'subtle' : 'ghost'} size="icon" aria-label="Fit to width" aria-pressed={zoom === 'fit'} disabled={!doc} onClick={() => setZoom('fit')}>
              <MoveHorizontal />
            </Button>
          </Tip>
        </div>
        {download}
      </div>

      <div ref={scroller} onScroll={track} className="relative min-h-0 flex-1 overflow-auto bg-hover">
        {failed ? (
          <Empty icon={FileWarning} title="This file can't be shown">
            Download it to open it on your device.
          </Empty>
        ) : !doc ? (
          <div className="mx-auto flex max-w-[640px] flex-col gap-3 p-4" role="status" aria-label="Loading">
            <Skeleton className="aspect-[1/1.294] w-full rounded-md" />
          </div>
        ) : (
          <div className="flex w-max min-w-full flex-col items-center gap-3 p-4">
            {Array.from({ length: pages }, (_, i) => (
              <PdfPage key={i + 1} doc={doc} number={i + 1} scale={scale} total={pages} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PdfPage({
  doc,
  number,
  scale,
  total,
}: {
  doc: PDFDocumentProxy;
  number: number;
  scale: number;
  total: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let task: RenderTask | undefined;
    let cancelled = false;
    void doc
      .getPage(number)
      .then((page) => {
        if (cancelled || !canvas.current) return;
        const viewport = page.getViewport({ scale });
        // Draw at device pixels so text stays sharp on high-density screens.
        const ratio = window.devicePixelRatio || 1;
        const el = canvas.current;
        el.width = Math.floor(viewport.width * ratio);
        el.height = Math.floor(viewport.height * ratio);
        setSize({ w: viewport.width, h: viewport.height });
        task = page.render({ canvas: el, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] });
        task.promise.catch(() => undefined);
      })
      // The document was destroyed while this page loaded (the viewer closed).
      .catch(() => undefined);
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, number, scale]);

  return (
    <div
      data-page={number}
      className="shrink-0 overflow-hidden rounded-sm bg-card shadow-sm ring-1 ring-border"
      style={size ? { width: size.w, height: size.h } : undefined}
    >
      <canvas ref={canvas} role="img" aria-label={`Page ${number} of ${total}`} style={size ? { width: size.w, height: size.h } : undefined} />
    </div>
  );
}

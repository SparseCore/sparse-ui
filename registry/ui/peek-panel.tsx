'use client';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tip } from '@/components/ui/tooltip';

/* PATTERN. Use when records must be inspected without leaving the list. Resizable side preview; width is saved.
   Render it as the last child of a flex row (PageFrame's `side` does this): it measures that row and always
   leaves the main surface at least MIN_MAIN px. */

const MIN_MAIN = 440;
const MIN_PANEL = 340;

export function PeekPanel({
  label,
  onClose,
  toolbar,
  children,
  storageKey = 'peek-width',
}: {
  label: string;
  onClose(): void;
  toolbar?: ReactNode;
  children: ReactNode;
  /** localStorage key for the dragged width. Give each kind of panel its own. */
  storageKey?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(() => (typeof localStorage === 'undefined' ? 0 : Number(localStorage.getItem(storageKey))) || 560);
  const [room, setRoom] = useState(Infinity);
  useEffect(() => {
    const row = ref.current?.parentElement;
    if (!row) return;
    const ro = new ResizeObserver(() => setRoom(row.clientWidth));
    ro.observe(row);
    return () => ro.disconnect();
  }, []);
  const max = Math.max(MIN_PANEL, room - MIN_MAIN);
  const shown = Math.min(width, max);
  const drag = (e: ReactPointerEvent) => {
    const startX = e.clientX;
    const startW = shown;
    const next = (ev: PointerEvent) => Math.min(max, Math.max(MIN_PANEL, startW + (startX - ev.clientX)));
    const move = (ev: PointerEvent) => setWidth(next(ev));
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      localStorage.setItem(storageKey, String(next(ev)));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <aside ref={ref} style={{ width: shown }} className="relative flex shrink-0 flex-col border-l border-border bg-background animate-in slide-in-from-right-4 fade-in" aria-label={label}>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize the preview"
        onPointerDown={drag}
        onDoubleClick={() => setWidth(560)}
        className="absolute inset-y-0 -left-1 z-20 w-2 cursor-col-resize hover:bg-signal/30"
      />
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border px-2">
        <Tip label="Close (Esc)">
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close preview">
            <X />
          </Button>
        </Tip>
        <span className="ml-1 truncate text-[12px] text-faint">{label}</span>
        <div className="ml-auto flex items-center gap-1">{toolbar}</div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </aside>
  );
}

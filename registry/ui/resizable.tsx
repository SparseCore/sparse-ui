'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/* PRIMITIVE. A panel width the user drags, kept per key in local storage: a sidebar, a list beside a detail,
   an inspector. The handle sits on the panel's edge; double-click resets; arrows move it from the keyboard.
   const side = useResizable('files', { initial: 260, min: 200, max: () => window.innerWidth / 2 });
   <aside style={{ width: side.width }} className="relative">…<ResizeHandle {...side.handle} side="right" label="Resize files" /></aside> */

function load(key: string, fallback: number): number {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  } catch {
    return fallback;
  }
}

export interface ResizableOptions {
  initial: number;
  min: number;
  /** A number, or a function read on each change (for a limit that follows the window). */
  max: number | (() => number);
}

/** The width, kept in local storage under `sparse.width.<key>` and clamped when the window shrinks. */
export function useResizable(key: string, { initial, min, max }: ResizableOptions) {
  const storageKey = `sparse.width.${key}`;
  const [width, setWidthState] = useState(() => load(storageKey, initial));
  const limit = typeof max === 'function' ? max : () => max;
  const maxRef = useRef(limit);
  maxRef.current = limit;
  const clamp = useCallback((w: number) => Math.round(Math.max(min, Math.min(maxRef.current(), w))), [min]);

  useEffect(() => {
    const on = () => setWidthState((w) => clamp(w));
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [clamp]);

  const setWidth = useCallback(
    (w: number) => {
      const c = clamp(w);
      setWidthState(c);
      try {
        localStorage.setItem(storageKey, String(c));
      } catch {
        // Not saved; the width still applies now.
      }
    },
    [clamp, storageKey],
  );
  const reset = useCallback(() => setWidth(initial), [setWidth, initial]);
  return { width, setWidth, reset, handle: { width, onWidth: setWidth, onReset: reset, min, max: maxRef.current() } };
}

export interface ResizeHandleProps {
  width: number;
  onWidth(w: number): void;
  onReset?(): void;
  /** The edge of the panel the handle sits on. Dragging toward the panel makes it smaller. */
  side: 'left' | 'right';
  /** Accessible name, such as "Resize the sidebar". */
  label: string;
  min: number;
  max: number;
}

/** A vertical divider to drag. Place it inside a `relative` panel. */
export function ResizeHandle({ width, onWidth, onReset, side, label, min, max }: ResizeHandleProps) {
  const start = useRef<{ x: number; w: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const sign = side === 'left' ? -1 : 1;
  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    start.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title="Drag to resize, double-click to reset"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, w: width };
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (start.current) onWidth(start.current.w + sign * (e.clientX - start.current.x));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 80 : 16;
        if (e.key === 'ArrowLeft') onWidth(width - sign * step);
        else if (e.key === 'ArrowRight') onWidth(width + sign * step);
        else if (e.key === 'Home') onWidth(side === 'right' ? min : max);
        else if (e.key === 'End') onWidth(side === 'right' ? max : min);
        else if (e.key === 'Enter' && onReset) onReset();
        else return;
        e.preventDefault();
      }}
      className={cn('group/resize absolute inset-y-0 z-20 flex w-2 cursor-col-resize touch-none select-none justify-center outline-none', side === 'left' ? '-left-1' : '-right-1')}
    >
      <span
        className={cn(
          'h-full w-px bg-border transition-colors group-hover/resize:w-0.5 group-hover/resize:bg-signal/60 group-focus-visible/resize:w-0.5 group-focus-visible/resize:bg-signal',
          dragging && 'w-0.5 bg-signal',
        )}
      />
      {/* Keeps the resize cursor and stops text selection while the pointer is over other parts of the page. */}
      {dragging && <span className="fixed inset-0 z-50 cursor-col-resize" />}
    </div>
  );
}

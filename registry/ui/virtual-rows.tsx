'use client';
import { defaultRangeExtractor, useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import { useEffect, useState, type ReactNode, type RefObject } from 'react';

/* Long lists render only the rows near the view. Rows stay in normal flow (spacers above and below
   stand in for the rest), so sticky headers and frozen rows keep working. Heights are measured after
   render; fixed-height rows make the estimate almost always exact.
     const v = useVirtualRows({ count: rows.length, scroll: scrollRef, estimate: () => 33, margin: 32 });
     {renderRows(v, (i) => <div key={rows[i].id} ref={v.measure} data-index={i}>…</div>)} */

/** Shorter lists render whole: nothing to win, and every row stays in the DOM for find-in-page. */
export const VIRTUAL_MIN = 150;

export interface VirtualRows {
  enabled: boolean;
  count: number;
  items: VirtualItem[];
  total: number;
  /** Where the list starts inside the scroll box (header height, or the list's offset). */
  margin: number;
  /** Ref callback for each rendered row (with `data-index`), so its real height is used. */
  measure: (el: Element | null) => void;
}

export function useVirtualRows(opts: { count: number; scroll: RefObject<HTMLElement | null>; estimate: (i: number) => number; margin?: number; pinned?: number }): VirtualRows {
  const { count, scroll, estimate, margin = 0, pinned = 0 } = opts;
  const enabled = count > VIRTUAL_MIN;
  // The scroll box is often an ancestor: on first mount its ref is attached only after this component's
  // layout pass, so the virtualizer would see null and never watch scrolling. Hold the element in state
  // and read the ref again after every commit (a passive effect runs once all refs are attached).
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (scroll.current !== el) setEl(scroll.current);
  });
  const v = useVirtualizer({
    count,
    getScrollElement: () => el,
    estimateSize: estimate,
    overscan: 12,
    scrollMargin: margin,
    enabled,
    // Pinned (frozen) rows always render, so they can stick.
    rangeExtractor: (r) => {
      const keep = new Set(defaultRangeExtractor(r));
      for (let i = 0; i < Math.min(pinned, count); i++) keep.add(i);
      return [...keep].sort((a, b) => a - b);
    },
  });
  return { enabled, count, items: enabled ? v.getVirtualItems() : [], total: v.getTotalSize(), margin, measure: v.measureElement };
}

/** The rows to render: every row for a short list, else the visible ones between spacers. */
export function renderRows(rows: VirtualRows, render: (i: number) => ReactNode): ReactNode[] {
  if (!rows.enabled) return Array.from({ length: rows.count }, (_, i) => render(i));
  const out: ReactNode[] = [];
  let at = rows.margin;
  for (const it of rows.items) {
    if (it.start > at) out.push(<div key={`gap-${it.index}`} aria-hidden style={{ height: it.start - at }} />);
    out.push(render(it.index));
    at = it.end;
  }
  const end = rows.margin + rows.total;
  if (end > at) out.push(<div key="gap-end" aria-hidden style={{ height: end - at }} />);
  return out;
}

'use client';
import { useEffect, useRef } from 'react';
import { fill } from './editor-blocks';
import { hooks, type LinkKind } from './editor-links';
import { renderInner } from './editor-markdoc';
import { cn } from '@/lib/utils';
import './editor.css';

/* Markdown (with Markdoc callouts and grids) rendered read-only, in the editor's look: for previews,
   comments, release notes, AI answers. Text is escaped by Markdoc; only http(s) and mailto links
   keep their href; web images wait for a click. */

export interface MarkdownViewProps {
  source: string;
  /** A `[[page:…]]`, `[[file:…]]` or `[[Title]]` link was clicked. `full`: Ctrl/⌘ was held. */
  onOpenLink?(kind: LinkKind, id: string, full: boolean): void;
  /** `asset:<id>` → a URL to load the image from. */
  assetUrl?(id: string): string | null;
  /** Web links. Default: a new browser tab. */
  openUrl?(url: string): void;
  className?: string;
}

export function MarkdownView({ source, onOpenLink, assetUrl, openUrl, className }: MarkdownViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef({ onOpenLink, openUrl });
  latest.current = { onOpenLink, openUrl };
  hooks.assetUrl = (id) => assetUrl?.(id) ?? null;

  useEffect(() => {
    if (root.current) fill(root.current, renderInner(source));
  }, [source]);

  return (
    <div
      ref={root}
      className={cn('md-prose', className)}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        const chip = target.closest<HTMLElement>('.pg-chip');
        if (chip?.dataset.id) {
          e.preventDefault();
          latest.current.onOpenLink?.(chip.dataset.link as LinkKind, chip.dataset.id, e.ctrlKey || e.metaKey);
          return;
        }
        const a = target.closest<HTMLAnchorElement>('a.pg-link');
        if (!a) return;
        e.preventDefault();
        (latest.current.openUrl ?? ((url: string) => void window.open(url, '_blank', 'noopener,noreferrer')))(a.href);
      }}
    />
  );
}

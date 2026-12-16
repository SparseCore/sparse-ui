// Link syntax shared by the editor and the read view:
// `[[page:<id>|<label>]]`, `[[file:<id>|<name>]]` (an attachment) and Obsidian-style `[[Title]]`.
// Also the hooks each <Editor> fills from its props, which its widgets read through the editor state.
import { Facet, type EditorState } from '@codemirror/state';

export type LinkKind = 'page' | 'file' | 'title';

/** What an editor's widgets need from the app. CodeMirror widgets are plain DOM, so they read these from
 * the editor state (one object per editor, kept current by the component) instead of React context. */
export interface EditorHooks {
  /** A page or file link was clicked. `full`: Ctrl/⌘ was held. */
  openLink(kind: LinkKind, id: string, full: boolean): void;
  /** Open a web link. */
  openUrl(url: string): void;
  /** `asset:<id>` → a URL the page can load, or null when the app stores no assets. */
  assetUrl(id: string): string | null;
  /** Lower-case titles of pages that exist, for `[[Title]]` links; null when the app does not say. */
  knownTitles: Set<string> | null;
}

export const openInTab = (url: string) => void window.open(url, '_blank', 'noopener,noreferrer');

export const defaultHooks = (): EditorHooks => ({ openLink: () => {}, openUrl: openInTab, assetUrl: () => null, knownTitles: null });

const fallback = defaultHooks();

/** One editor's hooks. The component passes the same mutable object for its whole life and updates its
 * fields on each render, so widgets always see the latest props without a reconfigure. */
export const hooksFacet = Facet.define<EditorHooks, EditorHooks>({ combine: (all) => all[0] ?? fallback });

export const hooksOf = (state: EditorState) => state.facet(hooksFacet);

/** `[[page:id|label]]`, `[[file:id|name]]` or `[[Title]]`. Groups: kind, id, label | title. */
export const LINK_RE = /\[\[(?:(page|file):([^|\]\s]+)(?:\|([^\]\n]*))?|([^[\]|\n:]+))\]\]/g;

/** `![alt](asset:<id>)`: an image the app stores (resolved by the editor's `assetUrl`). */
export const IMAGE_RE = /!\[([^\]\n]*)\]\(asset:([a-z0-9]+)\)/g;

export interface LinkMatch {
  kind: LinkKind;
  id: string;
  label: string;
  from: number;
  to: number;
}

export function* links(text: string, offset = 0): Generator<LinkMatch> {
  for (const m of text.matchAll(LINK_RE)) {
    const from = offset + m.index!;
    const to = from + m[0].length;
    if (m[4]) yield { kind: 'title', id: m[4].trim(), label: m[4].trim(), from, to };
    else yield { kind: m[1] as 'page' | 'file', id: m[2]!, label: m[3] ?? '', from, to };
  }
}

/** Lucide paths as SVG strings, for CodeMirror widgets (plain DOM, no React). */
export const SVG = {
  page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/></svg>',
  title: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
  warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
};

/** Page text with links reduced to their labels, for previews and snippets. */
export function plainText(body: string) {
  return body
    .replace(LINK_RE, (_m, _k, _i, label: string | undefined, title: string | undefined) => label ?? title ?? '')
    .replace(IMAGE_RE, '')
    .replace(/\{%[^%]*%\}/g, '')
    .replace(/[#*`>_~]/g, '')
    .trim();
}

// Ranking for the [[ link picker: items whose title, type or holder match what was typed come
// first; the rest of the search results show only when nothing matches by name.

const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/**
 * How well `query` names an item with these fields (the first field is the title):
 * 0 is no match. Every query word must start some word of a field (prefix matching,
 * so "pass" finds "Passport"); a title that starts with the query ranks highest.
 */
export function matchScore(query: string, fields: (string | null | undefined)[]): number {
  const q = words(query);
  if (!q.length) return 0;
  const fw = fields.map((f) => words(f ?? ''));
  let score = 0;
  for (const w of q) {
    let best = 0;
    fw.forEach((ws, i) => {
      for (const x of ws) {
        const s = x === w ? 3 : x.startsWith(w) ? 2 : 0;
        // Title words count more than type or holder words.
        if (s) best = Math.max(best, i === 0 ? s + 1 : s);
      }
    });
    if (!best) return 0;
    score += best;
  }
  const title = (fields[0] ?? '').toLowerCase().trim();
  if (title.startsWith(query.toLowerCase().trim())) score += 2;
  return score;
}

/**
 * Keep the items that match by name, best first (search order breaks ties). When no item in
 * any of the groups matches, every group is returned unchanged, so the picker never goes empty
 * while the search found something.
 */
export function rankGroups<T>(query: string, groups: { items: T[]; fields(x: T): (string | null | undefined)[] }[]): T[][] {
  if (!words(query).length) return groups.map((g) => g.items);
  const ranked = groups.map((g) =>
    g.items
      .map((x, i) => ({ x, i, s: matchScore(query, g.fields(x)) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((r) => r.x),
  );
  return ranked.some((r) => r.length) ? ranked : groups.map((g) => g.items);
}

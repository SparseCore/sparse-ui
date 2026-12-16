'use client';
/**
 * PATTERN. A Markdown editor on CodeMirror 6 with an Obsidian-like live preview (ported from Quire).
 * - Markdown marks hide away from the cursor; bullets, checkboxes, rules, images and links draw as
 *   widgets. Task lines colour their `@date`, `!priority` and `#tags`.
 * - Markdoc `{% callout %}` blocks, `{% grid %}` columns and Markdown tables draw rendered until the
 *   cursor enters them.
 * - Fenced code is coloured by language with a header (name + copy). SVG and HTML fences draw as a
 *   preview (SVG in an <img>, HTML in a sandboxed frame without script); a switch shows the source.
 * - Images (`![alt|width](src)`) draw with a resize handle. Web images wait for a click.
 * - `/` opens the block menu; `[[` links pages when `searchPages` is set. Selecting text shows a
 *   format bar; Ctrl/⌘+B, I, U, E, K and friends format. Pasted or dropped files go to `onFiles`.
 * - `readOnly` blocks every change the user makes; `setValue` from the app still lands.
 */
import { autocompletion, completionKeymap, startCompletion, type Completion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting, syntaxTree } from '@codemirror/language';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { Annotation, Compartment, EditorState, StateEffect, StateField, type Extension, type Range } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, WidgetType, drawSelection, dropCursor, keymap, placeholder as cmPlaceholder, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import {
  CalendarDays,
  Code,
  CodeXml,
  Columns2,
  Columns3,
  FilePlus,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Info,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Paperclip,
  PenTool,
  Plus,
  Quote,
  Table,
  TriangleAlert,
  createElement,
  type IconNode,
} from 'lucide';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CalloutWidget, GridWidget, TableWidget } from './editor-blocks';
import { CodeHeadWidget, codeStyle, findLanguage } from './editor-code';
import { SHORTCUTS, formatKeymap, keyLabel, selectionBar } from './editor-format';
import { SVG, defaultHooks, hooksFacet, hooksOf, links, openInTab, rankGroups, type EditorHooks, type LinkKind } from './editor-links';
import { findBlocks, findGrids, findTables } from './editor-markdoc';
import { FencePreviewWidget, IMG_RE, ImageWidget, findPreviewFences, modeSwitch, showsSource, sourceField } from './editor-media';
import { cn } from '@/lib/utils';
import './editor.css';

/** A page the `[[` picker offers. `detail` shows on the right (a type, a folder). */
export interface PageLink {
  id: string;
  title: string;
  detail?: string;
}

const highlight = HighlightStyle.define([
  // Each colour can be overridden with a --pg-* variable (see editor.css).
  { tag: t.strong, fontWeight: '650', color: 'var(--pg-bold, inherit)' },
  { tag: t.emphasis, fontStyle: 'italic', color: 'var(--pg-italic, inherit)' },
  { tag: t.strikethrough, textDecoration: 'line-through', color: 'var(--pg-strike, var(--faint))' },
  { tag: t.link, color: 'var(--pg-link, var(--signal))', textDecoration: 'underline' },
  { tag: t.url, color: 'var(--faint)' },
  // Size and colour for inline code come from `.pg-icode`: a fence with no language is monospace too.
  { tag: t.monospace, fontFamily: 'var(--font-mono)' },
  { tag: [t.processingInstruction, t.contentSeparator], color: 'var(--faint)' },
  { tag: [t.keyword, t.operatorKeyword], color: 'var(--purple)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--green)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--blue)' },
  { tag: [t.comment, t.meta], color: 'var(--faint)' },
]);

/* Widgets ------------------------------------------------------------- */

class ChipWidget extends WidgetType {
  readonly kind: LinkKind;
  readonly id: string;
  readonly label: string;
  constructor(kind: LinkKind, id: string, label: string) {
    super();
    this.kind = kind;
    this.id = id;
    this.label = label;
  }
  eq(o: ChipWidget) {
    return o.kind === this.kind && o.id === this.id && o.label === this.label;
  }
  toDOM(view: EditorView) {
    const known = hooksOf(view.state).knownTitles;
    const el = document.createElement('span');
    el.className = 'pg-chip';
    el.dataset.kind = this.kind === 'title' ? 'page' : this.kind;
    el.dataset.id = this.id;
    el.dataset.link = this.kind;
    if (this.kind === 'title' && known && !known.has(this.id.toLowerCase())) {
      el.dataset.missing = 'true';
      el.title = 'No page has this title yet.';
    }
    el.innerHTML = SVG[this.kind];
    const text = document.createElement('span');
    text.textContent = this.label || 'Untitled';
    el.appendChild(text);
    return el;
  }
  ignoreEvent() {
    return false;
  }
}

class BulletWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const el = document.createElement('span');
    el.className = 'pg-bullet';
    el.textContent = '•';
    return el;
  }
}

class CheckWidget extends WidgetType {
  readonly done: boolean;
  readonly pos: number;
  constructor(done: boolean, pos: number) {
    super();
    this.done = done;
    this.pos = pos;
  }
  eq(o: CheckWidget) {
    return o.done === this.done && o.pos === this.pos;
  }
  toDOM(view: EditorView) {
    const el = document.createElement('span');
    el.className = 'pg-check';
    el.dataset.done = String(this.done);
    el.setAttribute('role', 'checkbox');
    el.setAttribute('aria-checked', String(this.done));
    el.addEventListener('mousedown', (e) => {
      e.preventDefault();
      // The marker is "[ ]" or "[x]": the letter sits one after the start.
      view.dispatch({ changes: { from: this.pos + 1, to: this.pos + 2, insert: this.done ? ' ' : 'x' } });
    });
    return el;
  }
  ignoreEvent() {
    return true;
  }
}

class RuleWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const el = document.createElement('span');
    el.className = 'pg-hr';
    return el;
  }
}

/* Live preview (inline) ------------------------------------------------ */

const hidden = Decoration.replace({});
const lineDeco = (cls: string) => Decoration.line({ class: cls });
/** `<u>underline</u>` and `==highlight==`: marks Markdown has no node for. */
const UNDERLINE_RE = /<u>(.+?)<\/u>/g;
const HIGHLIGHT_RE = /(?<![=\\])==(?=[^\s=])(.+?)(?<=[^\s=])==(?!=)/g;
const META_RE = /(^|\s)(@\d{4}-\d{2}-\d{2}|![a-z123]+|#[\p{L}\p{N}_/-]+)/gu;

function preview(view: EditorView): DecorationSet {
  const { state } = view;
  // Markup shows only where the user is editing: on the cursor's lines, while focused.
  const ranges = view.hasFocus ? state.selection.ranges : [];
  const active = new Set<number>();
  for (const r of ranges) {
    for (let i = state.doc.lineAt(r.from).number; i <= state.doc.lineAt(r.to).number; i++) active.add(i);
  }
  const touches = (from: number, to: number) => ranges.some((r) => r.from <= to && r.to >= from);
  const out: Range<Decoration>[] = [];
  // Mark decorations (styling only) stay out of the overlap check below.
  const marks: Range<Decoration>[] = [];
  const lineClass = new Map<number, string>();
  const addLine = (pos: number, cls: string) => {
    const l = state.doc.lineAt(pos);
    lineClass.set(l.from, `${lineClass.get(l.from) ?? ''} ${cls}`.trim());
  };
  const codeRanges: [number, number][] = [];
  const taskLines = new Set<number>();
  const linkMarks: Range<Decoration>[] = [];

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from,
      to,
      enter: (node) => {
        const name = node.name;
        const ln = state.doc.lineAt(node.from);
        const isActive = active.has(ln.number);
        if (/^(ATX|Setext)Heading[1-6]$/.test(name)) addLine(node.from, `pg-h${name.slice(-1)}`);
        else if (name === 'Blockquote') {
          for (let p = node.from; p <= node.to; ) {
            const l = state.doc.lineAt(p);
            addLine(l.from, 'pg-quote');
            p = l.to + 1;
          }
        } else if (name === 'FencedCode') {
          codeRanges.push([node.from, node.to]);
          // An SVG or HTML fence drawn as a preview (a block from blockField): nothing to add here.
          let previewed = false;
          state.field(blockField, false)?.between(node.from, node.from + 1, (f) => {
            if (f === node.from) previewed = true;
          });
          if (previewed) return false;
          const first = state.doc.lineAt(node.from);
          const last = state.doc.lineAt(node.to);
          const close = node.node.lastChild;
          const closed = last.number > first.number && close?.name === 'CodeMark' && close.from >= last.from;
          // Fences show only while the cursor is in the block; otherwise a header takes their place.
          const editing = touches(node.from, node.to);
          for (let p = node.from; p <= node.to; ) {
            const l = state.doc.lineAt(p);
            const top = l.from === first.from;
            const bottom = closed && l.from === last.from;
            addLine(l.from, ['pg-code', top && 'pg-code-top', bottom && 'pg-code-bottom', editing && (top || bottom) && 'pg-code-edge', !editing && top && 'pg-code-headline', !editing && bottom && 'pg-code-shut'].filter(Boolean).join(' '));
            p = l.to + 1;
          }
          if (!editing) {
            const info = node.node.getChild('CodeInfo');
            const text = node.node.getChild('CodeText');
            const infoText = info ? state.doc.sliceString(info.from, info.to) : '';
            const code = text ? state.doc.sliceString(text.from, text.to) : '';
            const kind = infoText.trim().split(/\s+/)[0]?.toLowerCase();
            const from = node.from;
            const toggle = (kind === 'svg' || kind === 'html') && showsSource(state, from) ? (v: EditorView) => modeSwitch(v, from, true) : undefined;
            out.push(Decoration.replace({ widget: new CodeHeadWidget(infoText, code, first.to, toggle) }).range(node.from, first.to));
            if (closed) out.push(hidden.range(last.from, last.to));
          }
          return false;
        } else if (name === 'HorizontalRule' && !isActive) out.push(Decoration.replace({ widget: new RuleWidget() }).range(node.from, node.to));
        else if (name === 'TaskMarker') taskLines.add(ln.from);
        else if (name === 'InlineCode') {
          marks.push(Decoration.mark({ class: 'pg-icode' }).range(node.from, node.to));
          codeRanges.push([node.from, node.to]);
        }
        if (isActive) return;
        if (name === 'Escape') {
          out.push(hidden.range(node.from, node.from + 1));
          return;
        }
        if (name === 'Autolink') {
          for (const m of node.node.getChildren('LinkMark')) out.push(hidden.range(m.from, m.to));
          return;
        }
        if (name === 'URL' && node.node.parent?.name !== 'Link' && node.node.parent?.name !== 'Image') {
          // A bare or <angle> URL: open it in the browser like a [label](url) link.
          const raw = state.doc.sliceString(node.from, node.to);
          const href = /^www\./i.test(raw) ? `https://${raw}` : /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(raw) ? `mailto:${raw}` : raw;
          linkMarks.push(Decoration.mark({ class: 'pg-link', attributes: { 'data-href': href, title: href } }).range(node.from, node.to));
          return;
        }
        if (name === 'Link') {
          // [label](url): show only the label, styled as a link that opens in the browser.
          const url = node.node.getChild('URL');
          const marks = node.node.getChildren('LinkMark');
          if (url && marks.length >= 2) {
            const href = state.doc.sliceString(url.from, url.to);
            for (const m of marks) if (m.from >= marks[1]!.from) out.push(hidden.range(m.from, m.to));
            out.push(hidden.range(marks[0]!.from, marks[0]!.to));
            out.push(hidden.range(url.from, url.to));
            linkMarks.push(Decoration.mark({ class: 'pg-link', attributes: { 'data-href': href, title: href } }).range(marks[0]!.to, marks[1]!.from));
          }
          return;
        }
        if (name === 'HeaderMark') out.push(hidden.range(node.from, Math.min(ln.to, node.to + 1)));
        else if (name === 'EmphasisMark' || name === 'CodeMark' || name === 'StrikethroughMark') out.push(hidden.range(node.from, node.to));
        else if (name === 'QuoteMark') out.push(hidden.range(node.from, Math.min(ln.to, node.to + 1)));
        else if (name === 'ListMark' && node.node.parent?.parent?.name === 'BulletList') {
          const task = node.node.nextSibling?.name === 'Task';
          if (task) out.push(hidden.range(node.from, Math.min(ln.to, node.to + 1)));
          else out.push(Decoration.replace({ widget: new BulletWidget() }).range(node.from, node.to));
        } else if (name === 'TaskMarker') {
          const done = /x/i.test(state.doc.sliceString(node.from, node.to));
          out.push(Decoration.replace({ widget: new CheckWidget(done, node.from) }).range(node.from, Math.min(ln.to, node.to + 1)));
          if (done) marks.push(Decoration.mark({ class: 'pg-task-done' }).range(Math.min(ln.to, node.to + 1), ln.to));
        }
      },
    });
    for (let pos = from; pos <= to; ) {
      const l = state.doc.lineAt(pos);
      const inCode = (a: number, z: number) => codeRanges.some(([c0, c1]) => a >= c0 && z <= c1);
      // Link chips and images, when the cursor is not on them.
      for (const m of links(l.text, l.from)) {
        if (touches(m.from, m.to) || inCode(m.from, m.to)) continue;
        out.push(Decoration.replace({ widget: new ChipWidget(m.kind, m.id, m.label) }).range(m.from, m.to));
      }
      for (const m of l.text.matchAll(IMG_RE)) {
        const a = l.from + m.index!;
        const z = a + m[0].length;
        if (touches(a, z) || inCode(a, z)) continue;
        out.push(Decoration.replace({ widget: new ImageWidget(m[2]!, m[1] ?? '') }).range(a, z));
      }
      // Underline and highlight: styled always, their marks hidden away from the cursor.
      for (const [re, cls, open, close] of [
        [UNDERLINE_RE, 'pg-u', 3, 4],
        [HIGHLIGHT_RE, 'pg-hl', 2, 2],
      ] as const) {
        for (const m of l.text.matchAll(re)) {
          const a = l.from + m.index!;
          const z = a + m[0].length;
          if (inCode(a, z) || z - a <= open + close) continue;
          marks.push(Decoration.mark({ class: cls }).range(a + open, z - close));
          if (active.has(l.number)) {
            // Shown while editing: faint like other Markdown marks, not coloured as HTML.
            marks.push(Decoration.mark({ class: 'pg-mark' }).range(a, a + open), Decoration.mark({ class: 'pg-mark' }).range(z - close, z));
            continue;
          }
          out.push(hidden.range(a, a + open), hidden.range(z - close, z));
        }
      }
      // Due dates, priorities and tags on task lines.
      if (taskLines.has(l.from)) {
        for (const m of l.text.matchAll(META_RE)) {
          const word = m[2]!;
          const a = l.from + m.index! + m[1]!.length;
          const cls = word.startsWith('@') ? 'pg-due' : word.startsWith('!') ? 'pg-prio' : 'pg-tag';
          marks.push(Decoration.mark({ class: cls }).range(a, a + word.length));
        }
      }
      pos = l.to + 1;
    }
  }
  for (const [pos, cls] of lineClass) out.push(lineDeco(cls).range(pos));
  out.sort((a, b) => a.from - b.from || a.value.startSide - b.value.startSide);
  // Replacing ranges must not overlap.
  const clean: Range<Decoration>[] = [];
  let last = -1;
  for (const r of out) {
    const replaces = r.from !== r.to;
    if (replaces && r.from < last) continue;
    if (replaces) last = r.to;
    clean.push(r);
  }
  return Decoration.set([...clean, ...marks, ...linkMarks], true);
}

const previewPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = preview(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged) this.decorations = preview(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);

/* Markdoc blocks (they span lines, so they come from a state field) --- */

const focusEffect = StateEffect.define<boolean>();
const focusField = StateField.define<boolean>({
  create: () => false,
  update: (v, tr) => tr.effects.reduce((acc, e) => (e.is(focusEffect) ? e.value : acc), v),
});

/** Keeps focusField equal to the real focus. CodeMirror sends no focus event when the window regains
 * focus with the editor already active (a webview, a test browser), which left the field stale. */
const focusSync = ViewPlugin.fromClass(
  class {
    update(u: ViewUpdate) {
      const real = u.view.hasFocus;
      if (u.state.field(focusField, false) !== real) queueMicrotask(() => u.view.state.field(focusField, false) !== u.view.hasFocus && u.view.dispatch({ effects: focusEffect.of(u.view.hasFocus) }));
    }
  },
);

function blockDecos(state: EditorState): DecorationSet {
  const sel = state.field(focusField, false) ? state.selection.ranges : [];
  const doc = state.doc.toString();
  const out: Range<Decoration>[] = [];
  const open = (from: number, to: number) => sel.some((r) => r.from <= to && r.to >= from);
  // A drawn grid holds its blocks; they draw inside it, not on their own.
  const grids: [number, number][] = [];
  for (const g of findGrids(doc)) {
    if (open(g.from, g.to)) continue;
    grids.push([g.from, g.to]);
    out.push(Decoration.replace({ widget: new GridWidget(g.columns, g.from), block: true }).range(g.from, g.to));
  }
  const free = (from: number, to: number) => !open(from, to) && !grids.some(([a, z]) => from <= z && to >= a);
  for (const b of findBlocks(doc)) {
    if (free(b.from, b.to)) out.push(Decoration.replace({ widget: new CalloutWidget(b.type, b.title, b.inner, b.from), block: true }).range(b.from, b.to));
  }
  for (const t of findTables(doc)) {
    if (free(t.from, t.to)) out.push(Decoration.replace({ widget: new TableWidget(t.text, t.from), block: true }).range(t.from, t.to));
  }
  for (const f of findPreviewFences(doc)) {
    if (free(f.from, f.to) && !showsSource(state, f.from)) out.push(Decoration.replace({ widget: new FencePreviewWidget(f), block: true }).range(f.from, f.to));
  }
  return Decoration.set(out, true);
}

const blockField = StateField.define<DecorationSet>({
  create: (s) => blockDecos(s),
  update: (deco, tr) => (tr.docChanged || tr.selection || tr.effects.length ? blockDecos(tr.state) : deco),
  provide: (f) => EditorView.decorations.from(f),
});

/* Completion: [[ links and / blocks ------------------------------------ */

type Opt = Completion & { icon?: IconNode; svg?: keyof typeof SVG };

/** What the completion sources read from the latest props. */
interface Ctx {
  searchPages?: (query: string) => Promise<PageLink[]>;
  createPage?: (title: string) => Promise<PageLink | null | void>;
  attach?: (at: number) => void;
}

const pageLink = (p: PageLink) => `[[page:${p.id}|${(p.title || 'Untitled').replace(/[\]|\n]/g, ' ').trim()}]]`;

function linkSource(getCtx: () => Ctx) {
  return async (cx: CompletionContext): Promise<CompletionResult | null> => {
    const search = getCtx().searchPages;
    if (!search) return null;
    const line = cx.state.doc.lineAt(cx.pos);
    const before = line.text.slice(0, cx.pos - line.from);
    const m = /\[\[(?:page:)?([^[\]\n|:]*)$/.exec(before);
    if (!m) return null;
    const from = cx.pos - m[0].length;
    const q = m[1]!.trim();
    let pages: PageLink[];
    try {
      pages = await search(q);
    } catch {
      return null;
    }
    if (cx.aborted) return null;
    const [ranked] = rankGroups<PageLink>(q, [{ items: pages, fields: (p) => [p.title, p.detail] }]);
    const replace = (view: EditorView, f: number, to: number, insert: string) => {
      const end = view.state.doc.sliceString(to, to + 2) === ']]' ? to + 2 : to;
      view.dispatch({ changes: { from: f, to: end, insert }, selection: { anchor: f + insert.length } });
    };
    // Sections sort by name unless ranked: matching pages first, "New page" last (Enter picks the top).
    const found = { name: q ? 'Pages' : 'Recent', rank: 0 };
    const options: Opt[] = (ranked ?? []).slice(0, 15).map((p) => ({ label: p.title || 'Untitled', detail: p.detail, section: found, svg: 'page', apply: (view, _c, _f, to) => replace(view, from, to, pageLink(p)) }));
    const create = getCtx().createPage;
    if (q && create) {
      options.push({
        label: `New page "${q}"`,
        section: { name: 'Create', rank: 1 },
        icon: Plus,
        apply: (view, _c, _f, to) => {
          replace(view, from, to, '');
          void create(q).then((p) => p && view.dispatch({ changes: { from, insert: pageLink(p) } }));
        },
      });
    }
    if (!options.length) options.push({ label: 'No pages found', detail: 'Type a title', apply: () => {} });
    return { from: from + 2, options, filter: false };
  };
}

interface SlashItem {
  label: string;
  detail: string;
  icon: IconNode;
  insert?: string;
  /** Where the cursor goes inside `insert` (default: the end). */
  cursor?: number;
  then?: 'link' | 'attach' | 'new-page';
}

const today = () => new Date().toISOString().slice(0, 10);

/** The Markdown a block item types, and its shortcut: `#  Ctrl+Alt+1`. */
const withKey = (md: string, shortcut: string) => {
  const key = SHORTCUTS.find((k) => k.label === shortcut)?.key;
  return key ? `${md}  ${keyLabel(key)}` : md;
};
const SLASH: SlashItem[] = [
  { label: 'Heading 1', detail: withKey('#', 'Heading 1'), icon: Heading1, insert: '# ' },
  { label: 'Heading 2', detail: withKey('##', 'Heading 2'), icon: Heading2, insert: '## ' },
  { label: 'Heading 3', detail: withKey('###', 'Heading 3'), icon: Heading3, insert: '### ' },
  { label: 'Checklist', detail: withKey('- [ ]', 'Task'), icon: ListChecks, insert: '- [ ] ' },
  { label: 'Bulleted list', detail: withKey('-', 'Bulleted list'), icon: List, insert: '- ' },
  { label: 'Numbered list', detail: withKey('1.', 'Numbered list'), icon: ListOrdered, insert: '1. ' },
  { label: 'Quote', detail: withKey('>', 'Quote'), icon: Quote, insert: '> ' },
  { label: 'Divider', detail: '---', icon: Minus, insert: '---\n' },
  { label: 'Code', detail: '```', icon: Code, insert: '```\n\n```', cursor: 4 },
  { label: 'Simple table', detail: 'grid', icon: Table, insert: '| Item | Notes |\n| --- | --- |\n|  |  |\n' },
  { label: 'Columns: 2', detail: 'grid', icon: Columns2, insert: '{% grid %}\n{% column %}\n\n{% /column %}\n{% column %}\n\n{% /column %}\n{% /grid %}', cursor: 24 },
  { label: 'Columns: 3', detail: 'grid', icon: Columns3, insert: '{% grid %}\n{% column %}\n\n{% /column %}\n{% column %}\n\n{% /column %}\n{% column %}\n\n{% /column %}\n{% /grid %}', cursor: 24 },
  { label: 'SVG drawing', detail: '```svg', icon: PenTool, insert: '```svg\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">\n  <rect width="120" height="60" rx="8" fill="#3b82f6"/>\n</svg>\n```', cursor: 7 },
  { label: 'HTML block', detail: '```html', icon: CodeXml, insert: '```html\n<p>Hello</p>\n```', cursor: 8 },
  { label: 'Image from a link', detail: '![](https://)', icon: Image, insert: '![](https://)', cursor: 12 },
  { label: 'Callout', detail: 'note', icon: Info, insert: '{% callout type="note" %}\n\n{% /callout %}', cursor: 26 },
  { label: 'Warning callout', detail: 'warning', icon: TriangleAlert, insert: '{% callout type="warning" %}\n\n{% /callout %}', cursor: 29 },
  { label: 'Due date', detail: '@today', icon: CalendarDays, insert: '' },
  { label: 'Link to page', detail: '[[', icon: Link, insert: '[[', then: 'link' },
  { label: 'New page', detail: 'page', icon: FilePlus, then: 'new-page' },
  { label: 'Attach file', detail: 'file', icon: Paperclip, then: 'attach' },
];

function slashSource(getCtx: () => Ctx) {
  return (cx: CompletionContext): CompletionResult | null => {
    const line = cx.state.doc.lineAt(cx.pos);
    const before = line.text.slice(0, cx.pos - line.from);
    const m = /(?:^|\s)\/([\w :-]{0,24})$/.exec(before);
    if (!m || /\[\[/.test(before.slice(-30))) return null;
    const from = cx.pos - m[1]!.length;
    const ctx = getCtx();
    // Items the app has no handler for are left out.
    const offered = SLASH.filter((s) => (s.then === 'link' ? !!ctx.searchPages : s.then === 'new-page' ? !!ctx.createPage : s.then === 'attach' ? !!ctx.attach : true));
    return {
      from,
      filter: true,
      options: offered.map(
        (s, i): Opt => ({
          label: s.label,
          // Keep the list's own order (headings first) instead of A–Z; a typed filter still ranks.
          boost: 40 - i,
          detail: s.detail,
          icon: s.icon,
          apply: (view, _c, afterSlash, to) => {
            const f = afterSlash - 1;
            // A pick can arrive twice (mousedown, then click): act only while the "/word" is
            // still there, so the second one does nothing.
            if (f < 0 || to > view.state.doc.length || view.state.doc.sliceString(f, f + 1) !== '/') return;
            const now = getCtx();
            if (s.then === 'attach' || s.then === 'new-page') {
              view.dispatch({ changes: { from: f, to, insert: '' } });
              if (s.then === 'attach') now.attach?.(f);
              else void now.createPage?.('').then((p) => p && view.dispatch({ changes: { from: f, insert: pageLink(p) } }));
              return;
            }
            const insert = s.label === 'Due date' ? `@${today()} ` : (s.insert ?? '');
            // Blocks start on their own line.
            const lineStart = view.state.doc.lineAt(f).from;
            const inline = s.label === 'Due date' || s.then === 'link';
            const pre = f > lineStart && !inline ? '\n' : '';
            view.dispatch({ changes: { from: f, to, insert: pre + insert }, selection: { anchor: f + pre.length + (s.cursor ?? insert.length) } });
            if (s.then === 'link') setTimeout(() => startCompletion(view), 0);
          },
        }),
      ),
    };
  };
}

const optionIcon = {
  render(c: Completion) {
    const o = c as Opt;
    const el = document.createElement('span');
    el.className = 'pg-opt-icon';
    if (o.svg) el.innerHTML = SVG[o.svg];
    else if (o.icon) el.append(createElement(o.icon));
    return el;
  },
  position: 20,
};

/* React wrapper ------------------------------------------------------- */

export interface EditorHandle {
  focus(): void;
  blur(): void;
  /** Insert at `at` (or the cursor). */
  insert(text: string, at?: number): void;
  /** Put a block (a Markdoc tag) on its own line at `at`, then leave the editor. */
  insertBlock(text: string, at?: number): void;
  /** Replace the whole text (a save from elsewhere, a sync). It does not call onChange's undo history. */
  setValue(text: string): void;
}

export interface EditorProps {
  /** The text when the editor mounts. Later changes from outside go through `ref.setValue`. */
  value: string;
  onChange(text: string): void;
  placeholder?: string;
  /** View mode: the text can be read, selected and copied, not changed. */
  readOnly?: boolean;
  /** `[[` page picker. Without it, `[[Title]]` links still draw, but nothing is suggested. */
  searchPages?(query: string): Promise<PageLink[]>;
  /** Lower-case titles of pages that exist: a `[[Title]]` link to any other title draws as missing. */
  knownTitles?: Set<string>;
  /** Make a page ("New page" in the / menu and the [[ picker). */
  onCreatePage?(title: string): Promise<PageLink | null | void>;
  /** A page or file link was clicked. `full`: Ctrl/⌘ was held. */
  onOpenLink?(kind: LinkKind, id: string, full: boolean): void;
  /** The pointer rests on a link chip (`rect` is its box) or left it (`null`): for a hover preview. */
  onHoverLink?(kind: LinkKind, id: string, rect: DOMRect | null): void;
  /** Files pasted, dropped or picked: store them and return the Markdown to insert
   * (`![name](asset:id)` or `[[file:id|name]]`). Without it, files are ignored. */
  onFiles?(files: File[]): Promise<string>;
  /** `asset:<id>` → a URL to load the image from. */
  assetUrl?(id: string): string | null;
  /** Web links. Default: a new browser tab. In Tauri, pass the opener plugin's `openUrl`. */
  openUrl?(url: string): void;
  className?: string;
}

/** Marks a change that comes from outside the editor (setValue). */
const external = Annotation.define<boolean>();
const lockExt = (on: boolean): Extension => [EditorState.readOnly.of(on), EditorView.editable.of(!on)];

/** This editor's widget hooks: one object for the editor's life, its fields set from the latest props. */
function useHooks(p: Pick<EditorProps, 'onOpenLink' | 'assetUrl' | 'openUrl' | 'knownTitles'>): EditorHooks {
  const h = useRef<EditorHooks>(defaultHooks()).current;
  h.openLink = (kind, id, full) => p.onOpenLink?.(kind, id, full);
  h.assetUrl = (id) => p.assetUrl?.(id) ?? null;
  h.openUrl = p.openUrl ?? openInTab;
  h.knownTitles = p.knownTitles ?? null;
  return h;
}

export const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(props, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const lock = useRef(new Compartment());
  const latest = useRef(props);
  latest.current = props;
  const hooks = useHooks(props);

  useImperativeHandle(ref, () => ({
    focus: () => view.current?.focus(),
    blur: () => view.current?.contentDOM.blur(),
    insert: (text, at) => {
      const v = view.current;
      if (!v) return;
      const pos = Math.min(at ?? v.state.selection.main.from, v.state.doc.length);
      v.dispatch({ changes: { from: pos, insert: text }, selection: { anchor: pos + text.length }, scrollIntoView: true });
      v.focus();
    },
    insertBlock: (text, at) => {
      const v = view.current;
      if (!v) return;
      const line = v.state.doc.lineAt(Math.min(at ?? v.state.selection.main.from, v.state.doc.length));
      // An empty line, or one left with only a list or checklist marker, is replaced; otherwise
      // the block goes on a new line below.
      const empty = /^\s*(?:[-*+]\s(?:\[[ xX]\]\s?)?|\d+\.\s)?\s*$/.test(line.text);
      const from = empty ? line.from : line.to;
      const insert = `${empty ? '' : '\n'}${text}\n`;
      v.dispatch({ changes: { from, to: empty ? Math.max(line.to, from) : from, insert }, selection: { anchor: Math.min(from + insert.length, v.state.doc.length + insert.length) } });
      v.contentDOM.blur();
    },
    setValue: (text) => {
      const v = view.current;
      if (v && v.state.doc.toString() !== text) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text }, annotations: external.of(true) });
    },
  }));

  useEffect(() => {
    if (!host.current) return;
    const takeFiles = (files: File[], at: number, v: EditorView) => {
      const store = latest.current.onFiles;
      if (!store) return;
      void store(files).then((text) => {
        if (!text) return;
        const pos = Math.min(at, v.state.doc.length);
        v.dispatch({ changes: { from: pos, insert: text }, selection: { anchor: pos + text.length } });
      });
    };
    const pickFiles = (at: number, v: EditorView) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.onchange = () => input.files?.length && takeFiles([...input.files], at, v);
      input.click();
    };
    const ctx = (): Ctx => ({
      searchPages: latest.current.searchPages,
      createPage: latest.current.onCreatePage,
      attach: latest.current.onFiles && view.current ? (at) => view.current && pickFiles(at, view.current) : undefined,
    });
    const extensions: Extension[] = [
      history(),
      drawSelection(),
      dropCursor(),
      EditorView.lineWrapping,
      // The header's lookup: names, aliases and file extensions (`py`, `ts`, `sh`).
      markdown({ base: markdownLanguage, codeLanguages: (info) => findLanguage(info) }),
      syntaxHighlighting(highlight),
      syntaxHighlighting(codeStyle),
      previewPlugin,
      lock.current.of(lockExt(!!latest.current.readOnly)),
      // Widgets (checkboxes, image widths) write through dispatch, which readOnly alone allows.
      EditorState.transactionFilter.of((tr) => (tr.docChanged && tr.startState.readOnly && !tr.annotation(external) ? [] : tr)),
      focusField,
      hooksFacet.of(hooks),
      focusSync,
      selectionBar(focusField),
      sourceField,
      blockField,
      EditorView.focusChangeEffect.of((_s, focusing) => focusEffect.of(focusing)),
      search({ top: true }),
      highlightSelectionMatches(),
      autocompletion({ override: [linkSource(ctx), slashSource(ctx)], icons: false, addToOptions: [optionIcon], activateOnTyping: true }),
      keymap.of([...formatKeymap, indentWithTab, ...completionKeymap, ...searchKeymap, ...historyKeymap, ...defaultKeymap]),
      EditorView.domEventHandlers({
        mousedown(e) {
          const link = (e.target as HTMLElement).closest<HTMLElement>('.pg-link');
          if (link?.dataset.href && /^(https?:|mailto:)/i.test(link.dataset.href)) {
            e.preventDefault();
            hooks.openUrl(link.dataset.href);
            return true;
          }
          const chip = (e.target as HTMLElement).closest<HTMLElement>('.pg-chip');
          if (!chip?.dataset.id) return false;
          e.preventDefault();
          latest.current.onHoverLink?.(chip.dataset.link as LinkKind, chip.dataset.id, null);
          latest.current.onOpenLink?.(chip.dataset.link as LinkKind, chip.dataset.id, e.ctrlKey || e.metaKey);
          return true;
        },
        mouseover(e) {
          const chip = (e.target as HTMLElement).closest<HTMLElement>('.pg-chip');
          if (chip?.dataset.id) latest.current.onHoverLink?.(chip.dataset.link as LinkKind, chip.dataset.id, chip.getBoundingClientRect());
          return false;
        },
        mouseout(e) {
          const chip = (e.target as HTMLElement).closest<HTMLElement>('.pg-chip');
          if (chip?.dataset.id && !chip.contains(e.relatedTarget as Node | null)) latest.current.onHoverLink?.(chip.dataset.link as LinkKind, chip.dataset.id, null);
          return false;
        },
        paste(e, v) {
          const data = e.clipboardData;
          if (!data || !latest.current.onFiles) return false;
          const files = [...data.files].length ? [...data.files] : [...data.items].filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter((f): f is File => !!f);
          if (!files.length) return false;
          e.preventDefault();
          takeFiles(files, v.state.selection.main.from, v);
          return true;
        },
        drop(e, v) {
          const files = [...(e.dataTransfer?.files ?? [])];
          if (!files.length || !latest.current.onFiles) return false;
          e.preventDefault();
          const at = v.posAtCoords({ x: e.clientX, y: e.clientY }) ?? v.state.selection.main.from;
          takeFiles(files, at, v);
          return true;
        },
      }),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged) return;
        latest.current.onChange(u.state.doc.toString());
        if (u.transactions.some((tr) => tr.isUserEvent('input'))) {
          const pos = u.state.selection.main.head;
          const l = u.state.doc.lineAt(pos);
          const before = l.text.slice(0, pos - l.from);
          if ((latest.current.searchPages && /\[\[[^[\]\n|]*$/.test(before)) || /(?:^|\s)\/[\w :-]{0,24}$/.test(before)) setTimeout(() => startCompletion(u.view), 0);
        }
      }),
      EditorView.contentAttributes.of({ 'aria-label': 'Text', spellcheck: 'true' }),
    ];
    if (latest.current.placeholder) extensions.push(cmPlaceholder(latest.current.placeholder));
    const v = new EditorView({ parent: host.current, state: EditorState.create({ doc: latest.current.value, extensions }) });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // Created once; later values come through setValue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: lock.current.reconfigure(lockExt(!!props.readOnly)) });
  }, [props.readOnly]);

  // Title links redraw when the known titles change.
  useEffect(() => {
    const v = view.current;
    if (v) v.dispatch({ selection: v.state.selection });
  }, [props.knownTitles]);

  return <div ref={host} className={cn('md-editor', props.readOnly && 'is-locked', props.className)} />;
});

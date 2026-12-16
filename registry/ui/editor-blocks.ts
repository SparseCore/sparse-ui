// Rendered Markdoc blocks: callouts, grids (columns side by side) and Markdown tables. Each draws as HTML until
// the cursor enters it; then its source shows. Links, images and code inside them work too.
import { EditorView, WidgetType } from '@codemirror/view';
import { decoratePre } from './editor-code';
import { SVG, hooksOf, type LinkKind } from './editor-links';
import { renderInner } from './editor-markdoc';
import { decorateRemote } from './editor-media';

/** Fill rendered HTML: coloured code, web-image stand-ins, and link clicks. */
export function fill(content: HTMLElement, html: string) {
  content.innerHTML = html;
  decoratePre(content);
  decorateRemote(content);
}

/** A click inside a block: links open; anywhere else (while editable) puts the cursor in the source. */
function onPress(el: HTMLElement, view: EditorView, at: () => number) {
  el.addEventListener('mousedown', (e) => {
    const target = e.target as HTMLElement;
    const chip = target.closest<HTMLElement>('.pg-chip');
    if (chip?.dataset.id) {
      e.preventDefault();
      hooksOf(view.state).openLink(chip.dataset.link as LinkKind, chip.dataset.id, e.ctrlKey || e.metaKey);
      return;
    }
    if (target.closest('a, button, .pg-remote-card') || !view.state.facet(EditorView.editable)) return;
    e.preventDefault();
    view.dispatch({ selection: { anchor: Math.min(at(), view.state.doc.length) } });
    view.focus();
  });
  el.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.pg-link');
    if (!a) return;
    // The editor's own handler opens web links in the browser; rendered blocks do it here.
    e.preventDefault();
    hooksOf(view.state).openUrl(a.href);
  });
}

export class CalloutWidget extends WidgetType {
  readonly type: string;
  readonly title: string;
  readonly inner: string;
  readonly at: number;
  constructor(type: string, title: string, inner: string, at: number) {
    super();
    this.type = type;
    this.title = title;
    this.inner = inner;
    this.at = at;
  }
  eq(o: CalloutWidget) {
    return o.type === this.type && o.title === this.title && o.inner === this.inner && o.at === this.at;
  }
  toDOM(view: EditorView) {
    const el = document.createElement('div');
    el.className = 'pg-callout pg-block';
    el.dataset.type = this.type;
    const icon = this.type === 'tip' ? SVG.tip : this.type === 'warning' || this.type === 'danger' ? SVG.warning : SVG.info;
    const body = document.createElement('div');
    body.className = 'min-w-0 flex-1';
    if (this.title) {
      const h = document.createElement('div');
      h.className = 'pg-callout-title';
      h.textContent = this.title;
      body.appendChild(h);
    }
    const content = document.createElement('div');
    fill(content, renderInner(this.inner, hooksOf(view.state).assetUrl));
    body.appendChild(content);
    el.innerHTML = icon;
    el.appendChild(body);
    onPress(el, view, () => this.at + 1);
    return el;
  }
  ignoreEvent() {
    return true;
  }
}

export class GridWidget extends WidgetType {
  readonly columns: string[];
  readonly at: number;
  constructor(columns: string[], at: number) {
    super();
    this.columns = columns;
    this.at = at;
  }
  eq(o: GridWidget) {
    return o.at === this.at && o.columns.length === this.columns.length && o.columns.every((c, i) => c === this.columns[i]);
  }
  toDOM(view: EditorView) {
    const el = document.createElement('div');
    el.className = 'pg-grid pg-block';
    el.style.setProperty('--cols', String(Math.max(1, this.columns.length)));
    if (!this.columns.length) {
      const empty = document.createElement('div');
      empty.className = 'pg-grid-empty';
      empty.textContent = 'Empty grid: add {% column %} … {% /column %} blocks inside it.';
      el.appendChild(empty);
    }
    for (const col of this.columns) {
      const c = document.createElement('div');
      c.className = 'pg-grid-col';
      fill(c, col.trim() ? renderInner(col, hooksOf(view.state).assetUrl) : '<p class="pg-grid-blank">Empty column</p>');
      el.appendChild(c);
    }
    onPress(el, view, () => this.at + 1);
    return el;
  }
  ignoreEvent() {
    return true;
  }
}

export class TableWidget extends WidgetType {
  readonly text: string;
  readonly at: number;
  constructor(text: string, at: number) {
    super();
    this.text = text;
    this.at = at;
  }
  eq(o: TableWidget) {
    return o.text === this.text && o.at === this.at;
  }
  toDOM(view: EditorView) {
    const el = document.createElement('div');
    el.className = 'pg-table pg-block';
    fill(el, renderInner(this.text, hooksOf(view.state).assetUrl));
    onPress(el, view, () => this.at + 2);
    return el;
  }
  ignoreEvent() {
    return true;
  }
}

import type { ComponentType } from 'react';
import { parseExamples } from './examples-parse';

/* Examples: `examples/<item>.tsx`, one exported function per example, each right after a doc comment
   whose first line is the title (and an optional second line, the description):

     /** With icon
      * Lucide icons size themselves; put them before the label. *\/
     export function WithIcon() { … }

   The gallery renders the function and shows its own source next to it (read with Vite's `?raw`), with
   only the imports and file-level helpers it uses, so the code shown is always the code that runs.
   Keep top-level declarations separated by a blank line (prettier does). */

export interface Example {
  id: string;
  title: string;
  description?: string;
  Component: ComponentType;
  code: string;
}

const modules = import.meta.glob<Record<string, unknown>>('./examples/*.tsx', { eager: true });
const sources = import.meta.glob<string>('./examples/*.tsx', { eager: true, query: '?raw', import: 'default' });

/** Examples for one registry item, in file order; empty when the item has no example file. */
export function examplesFor(item: string): Example[] {
  const path = `./examples/${item}.tsx`;
  const mod = modules[path];
  const raw = sources[path];
  if (!mod || raw === undefined) return [];
  return parseExamples(raw).flatMap((e) => {
    const Component = mod[e.name] as ComponentType | undefined;
    return Component ? [{ id: `${item}-${e.name}`, title: e.title, description: e.description, Component, code: e.code }] : [];
  });
}

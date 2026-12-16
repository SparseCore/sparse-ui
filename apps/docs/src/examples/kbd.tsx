import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { Tip } from '@/components/ui/tooltip';
import { modKey } from '@/lib/utils';

/** Shortcut
 * One key per Kbd. modKey is ⌘ on a Mac and Ctrl elsewhere. */
export function Default() {
  return (
    <div className="flex items-center gap-1">
      <Kbd>{modKey}</Kbd>
      <Kbd>K</Kbd>
    </div>
  );
}

/** In a search button
 * The faint search trigger in a header, with its shortcut on the right. */
export function InButton() {
  return (
    <Button className="w-56 justify-start text-muted-foreground">
      <Search /> <span className="flex-1 text-left">Search</span>
      <span className="flex gap-0.5">
        <Kbd>{modKey}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </Button>
  );
}

/** In an input
 * A hint for the key that focuses the field. It hides once the field has focus. */
export function InInput() {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="relative w-64">
      <Input ref={ref} placeholder="Filter rows" className="pr-8" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
      {!focused && <Kbd className="absolute top-1/2 right-2 -translate-y-1/2">/</Kbd>}
    </div>
  );
}

/** In a tooltip
 * Name the action, then its keys. Tone the key down to sit on the inverted tooltip. */
export function InTooltip() {
  return (
    <Tip
      label={
        <span className="flex items-center gap-2">
          Close <Kbd className="border-primary-foreground/25 bg-transparent text-primary-foreground/80">Esc</Kbd>
        </span>
      }
    >
      <Button variant="ghost" size="icon" aria-label="Close">
        <X />
      </Button>
    </Tip>
  );
}

const shortcuts = [
  { action: 'Open the command palette', keys: [modKey, 'K'] },
  { action: 'New page', keys: [modKey, 'N'] },
  { action: 'Bold', keys: [modKey, 'B'] },
  { action: 'Move a row up', keys: ['Alt', '↑'] },
  { action: 'Close the top layer', keys: ['Esc'] },
];

/** Shortcut list
 * A help panel: the action on the left, its keys on the right. */
export function ShortcutList() {
  return (
    <div className="w-80 divide-y divide-border rounded-lg border border-border bg-card">
      {shortcuts.map((s) => (
        <div key={s.action} className="flex h-8 items-center gap-2 px-3 text-[13px]">
          <span className="flex-1 truncate">{s.action}</span>
          <span className="flex gap-0.5">
            {s.keys.map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/** In text
 * Inline in a sentence, for hints and empty states. */
export function InText() {
  return (
    <p className="text-[13px] text-muted-foreground">
      Press <Kbd>{modKey}</Kbd> <Kbd>K</Kbd> to jump to any page, or <Kbd>?</Kbd> to see every shortcut.
    </p>
  );
}

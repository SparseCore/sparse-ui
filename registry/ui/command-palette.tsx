"use client";
import { Command } from "cmdk";
import type { LucideIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";

/* Ctrl/⌘K command palette. Fits almost every app: it costs no layout space.
   It binds Ctrl/⌘K itself; render it once near the app root. */

export interface PaletteCommand {
  id: string;
  /** Extra words the filter matches. */
  keywords: string;
  label: ReactNode;
  icon: LucideIcon;
  run(): void;
}

const itemClass =
  "flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-[13px] data-[selected=true]:bg-hover [&_svg]:size-4 [&_svg]:shrink-0";
const groupClass =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11.5px] [&_[cmdk-group-heading]]:text-faint";

/** Use these for extra `Command.Group`/`Command.Item` you render through `results`. */
export const paletteItemClass = itemClass;
export const paletteGroupClass = groupClass;

export function CommandPalette({
  open,
  setOpen,
  commands,
  results,
  hotkey = true,
}: {
  open: boolean;
  setOpen(v: boolean): void;
  commands: PaletteCommand[];
  results?: (q: string) => ReactNode;
  /** Bind Ctrl/⌘K. Turn it off for a second palette, so one key does not toggle both. */
  hotkey?: boolean;
}) {
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen, hotkey]);
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);
  const shown = commands.filter(
    (c) =>
      !q.trim() ||
      `${c.keywords} ${typeof c.label === "string" ? c.label : ""}`
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/35" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[14%] z-50 w-[600px] max-w-[calc(100vw-32px)] -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover shadow-xl"
        >
          <Dialog.Title className="sr-only">Search</Dialog.Title>
          <Command loop shouldFilter={false}>
            <Command.Input
              value={q}
              onValueChange={setQ}
              autoFocus
              placeholder="Search or run a command"
              className="h-11 w-full border-b border-border bg-transparent px-3 text-[14px] outline-none placeholder:text-faint"
            />
            <Command.List className="max-h-[420px] overflow-auto p-1">
              <Command.Empty className="py-6 text-center text-[13px] text-muted-foreground">
                Nothing matches “{q.trim()}”
              </Command.Empty>
              {results?.(q)}
              {shown.length > 0 && (
                <Command.Group heading="Commands" className={groupClass}>
                  {shown.map((c) => (
                    <Command.Item
                      key={c.id}
                      value={c.id}
                      onSelect={() => {
                        setOpen(false);
                        c.run();
                      }}
                      className={itemClass}
                    >
                      <c.icon />
                      {c.label}
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

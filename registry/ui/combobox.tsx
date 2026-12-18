'use client';
import { Command } from 'cmdk';
import { Check, ChevronsUpDown, Plus, X } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useMemo, useState, type ReactNode } from 'react';
import { fieldClass } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/* A select you can type into: one value, or several (shown as pills). Filters as you type, groups
   options, and with `onCreate` offers Create "<typed text>" for a new value. Use it instead of Select when
   there are more than about 10 options, or when users add their own. */

export interface ComboOption {
  value: string;
  label: string;
  /** Faint text on the right (a count, a type, an email). */
  detail?: string;
  icon?: ReactNode;
  /** Options with the same group show under one heading. */
  group?: string;
  /** Extra words the filter matches (aliases, codes). */
  keywords?: string[];
  disabled?: boolean;
}

interface Base {
  options: ComboOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  /** Shown when nothing matches (and there is no create row). */
  emptyText?: string;
  /** Add a value the list does not have; return it to select it. */
  onCreate?(query: string): ComboOption | void | Promise<ComboOption | void>;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

export type ComboboxProps = Base &
  ({ multiple?: false; value: string | null; onChange(value: string | null): void } | { multiple: true; value: string[]; onChange(value: string[]): void });

const groupClass = '[&_[cmdk-group-heading]]:flex [&_[cmdk-group-heading]]:h-6 [&_[cmdk-group-heading]]:items-center [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-faint';
const itemClass = 'flex h-8 cursor-default select-none items-center gap-2 rounded-lg px-2 outline-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground';

export function Combobox(props: ComboboxProps) {
  const { options, placeholder = 'Choose', searchPlaceholder = 'Search', emptyText = 'No matches.', onCreate, disabled, className } = props;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const chosen = props.multiple ? props.value : props.value ? [props.value] : [];
  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
  const groups = useMemo(() => {
    const m = new Map<string, ComboOption[]>();
    for (const o of options) m.set(o.group ?? '', [...(m.get(o.group ?? '') ?? []), o]);
    return [...m];
  }, [options]);
  const q = query.trim();
  const exact = options.some((o) => o.label.toLowerCase() === q.toLowerCase());

  const pick = (value: string) => {
    if (props.multiple) props.onChange(chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value]);
    else {
      props.onChange(props.value === value ? null : value);
      setOpen(false);
    }
    setQuery('');
  };
  const create = async () => {
    const made = await onCreate?.(q);
    if (made) pick(made.value);
  };

  const label = (v: string) => byValue.get(v)?.label ?? v;
  return (
    <Popover.Root open={open} onOpenChange={(o) => (setOpen(o), o || setQuery(''))}>
      <Popover.Trigger
        disabled={disabled}
        aria-label={props['aria-label']}
        className={cn(fieldClass, 'flex min-h-8 w-full items-center gap-1.5 py-1 text-left disabled:opacity-50 data-[state=open]:border-ring', className)}
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {!chosen.length && <span className="truncate text-faint">{placeholder}</span>}
          {!props.multiple && chosen[0] && (
            <span className="flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:text-muted-foreground">
              {byValue.get(chosen[0])?.icon}
              <span className="truncate">{label(chosen[0])}</span>
            </span>
          )}
          {props.multiple &&
            chosen.map((v) => (
              <span key={v} className="inline-flex h-5 max-w-full items-center gap-0.5 rounded bg-muted pl-1.5 pr-0.5 text-[12px] font-medium leading-none">
                <span className="truncate">{label(v)}</span>
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={`Remove ${label(v)}`}
                  onPointerDown={(e) => {
                    // Remove without opening the list.
                    e.preventDefault();
                    e.stopPropagation();
                    pick(v);
                  }}
                  className="flex size-3.5 items-center justify-center rounded-sm text-faint hover:bg-hover hover:text-foreground"
                >
                  <X className="size-3" />
                </span>
              </span>
            ))}
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} collisionPadding={8} className="z-50 w-[max(var(--radix-popover-trigger-width),240px)] rounded-xl border border-border bg-popover text-[13px] shadow-lg animate-in fade-in zoom-in-98 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 duration-150 ease-out-soft data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100">
          <Command loop>
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              onKeyDown={(e) => {
                // Backspace on an empty search removes the last pill.
                if (e.key === 'Backspace' && !query && props.multiple && chosen.length) props.onChange(chosen.slice(0, -1));
              }}
              className="h-9 w-full border-b border-border bg-transparent px-3 outline-none placeholder:text-faint"
            />
            <Command.List className="max-h-72 overflow-auto p-1">
              <Command.Empty className="px-2 py-2 text-muted-foreground">{onCreate && q ? null : emptyText}</Command.Empty>
              {groups.map(([group, items]) => (
                <Command.Group key={group || '_'} heading={group || undefined} className={groupClass}>
                  {items.map((o) => (
                    <Command.Item key={o.value} value={`${o.label} ${o.value}`} keywords={o.keywords} disabled={o.disabled} onSelect={() => pick(o.value)} className={itemClass}>
                      {o.icon}
                      <span className="min-w-0 flex-1 truncate">{o.label}</span>
                      {o.detail && <span className="shrink-0 text-[12px] text-faint">{o.detail}</span>}
                      <Check className={cn('!size-3.5 !text-signal', !chosen.includes(o.value) && 'invisible')} />
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
              {onCreate && q && !exact && (
                <Command.Item value={`__create__ ${q}`} forceMount onSelect={() => void create()} className={itemClass}>
                  <Plus />
                  <span className="min-w-0 flex-1 truncate">
                    Create <span className="font-medium">"{q}"</span>
                  </span>
                </Command.Item>
              )}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

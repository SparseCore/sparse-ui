import { Clock, FileText, FolderOpen, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { useToast } from '@/components/ui/toast';
import { cn, day, message, modKey, plural, relative, shortPath } from '@/lib/utils';

/** cn
 * Joins class names, drops falsy ones, and lets a later Tailwind class win over an earlier one. */
export function ClassNames() {
  const [active, setActive] = useState(true);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => setActive(!active)}
        className={cn('flex h-7 items-center gap-1.5 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-hover', active && 'bg-hover font-medium text-foreground')}
      >
        <FileText className="size-4" /> Launch plan
      </button>
      <code className="font-mono text-[11.5px] text-faint">{cn('px-2 text-[13px]', 'px-3', active && 'font-medium')}</code>
    </div>
  );
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const FILES = [
  { name: 'Lease agreement.pdf', added: '2026-03-14', changed: minutesAgo(0) },
  { name: 'Passport scan.jpg', added: '2025-11-02', changed: minutesAgo(12) },
  { name: 'Tax return 2025.pdf', added: '2026-04-30', changed: minutesAgo(60 * 5) },
  { name: 'Insurance policy.pdf', added: '2024-06-08', changed: minutesAgo(60 * 24 * 9) },
];

/** day and relative
 * day() gives a date nobody misreads ("14 Mar 2026"); relative() says how long ago, then falls back to day(). */
export function Dates() {
  return (
    <div className="w-[480px] divide-y divide-border rounded-lg border border-border">
      {FILES.map((f) => (
        <div key={f.name} className="flex h-8 items-center gap-3 px-2.5 text-[13px]">
          <FileText className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{f.name}</span>
          <span className="w-24 shrink-0 text-[12px] tabular-nums text-muted-foreground">{day(f.added)}</span>
          <span className="flex w-24 shrink-0 items-center gap-1 whitespace-nowrap text-[12px] text-faint" title={f.changed}>
            <Clock className="size-3" /> {relative(f.changed)}
          </span>
        </div>
      ))}
    </div>
  );
}

/** plural
 * "1 file", "3 files", with thousands separators. Give the plural form when it is not just an s. */
export function Plural() {
  const [count, setCount] = useState(1);
  return (
    <div className="flex items-center gap-3 text-[13px]">
      <Button size="sm" onClick={() => setCount((n) => (n === 1 ? 3 : n === 3 ? 1204 : 1))}>
        Change count
      </Button>
      <span>{plural(count, 'file')} selected</span>
      <span className="text-faint">·</span>
      <span>{plural(count, 'entry', 'entries')}</span>
    </div>
  );
}

/** modKey
 * "⌘" on a Mac, "Ctrl" elsewhere. Put it in a Kbd next to the action it triggers. */
export function Shortcuts() {
  return (
    <div className="w-72 divide-y divide-border rounded-lg border border-border text-[13px]">
      {[
        ['Search', 'K'],
        ['New page', 'N'],
        ['Save', 'S'],
      ].map(([label, key]) => (
        <div key={label} className="flex h-8 items-center gap-2 px-2.5">
          <span className="flex-1">{label}</span>
          <Kbd>{modKey}</Kbd>
          <Kbd>{key}</Kbd>
        </div>
      ))}
    </div>
  );
}

const PATHS = ['C:\\Users\\mara\\Documents\\Contracts\\2026\\Lease agreement.pdf', '/home/ivo/projects/sparse-ui/apps/docs/src/main.tsx', '/tmp/export.csv'];

/** shortPath
 * The last few folders of a long path, with either separator. Keep the full path in a tooltip. */
export function Paths() {
  return (
    <div className="w-96 space-y-1">
      {PATHS.map((p) => (
        <div key={p} title={p} className="flex h-7 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover">
          <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-[11.5px]">{shortPath(p)}</span>
        </div>
      ))}
    </div>
  );
}

/** Stands in for a search request that fails. */
function searchIndex(query: string): Promise<string[]> {
  return Promise.reject(new Error(`The search index is rebuilding. Try "${query}" again in a minute.`));
}

/** message
 * A readable text from anything thrown, for an error toast that says what to do. */
export function ErrorMessage() {
  const toast = useToast();
  return (
    <Button
      onClick={async () => {
        try {
          await searchIndex('lease');
        } catch (e) {
          toast(message(e), 'error');
        }
      }}
    >
      <Search /> Search "lease"
    </Button>
  );
}

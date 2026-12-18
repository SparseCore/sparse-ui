import { FileText, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton, SkeletonRows } from '@/components/ui/skeleton';

/** Skeleton
 * Blocks in the shape of the content that is coming. */
export function Basic() {
  return (
    <div role="status" aria-label="Loading" className="flex w-72 items-center gap-3">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

/** Rows
 * SkeletonRows draws h-8 rows for a list or a table. */
export function Rows() {
  return <SkeletonRows count={5} className="w-96 rounded-md border border-border" />;
}

/** Card
 * Match the real card: same padding, same line heights, so nothing jumps. */
export function Card() {
  return (
    <div role="status" aria-label="Loading" className="w-72 space-y-3 rounded-lg border border-border bg-card p-3">
      <Skeleton className="h-28 w-full rounded-md" />
      <Skeleton className="h-4 w-3/4" />
      <div className="space-y-1.5">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="size-5 rounded-full" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

const DOCS = [
  { title: 'Launch checklist', owner: 'Mara Quist' },
  { title: 'Hiring plan 2031', owner: 'Ivo Brandt' },
  { title: 'Release notes 4.2', owner: 'Lena Okafor' },
  { title: 'Support playbook', owner: 'Sam Reyes' },
];

/** Loading then content
 * Swap the skeleton for the data in the same box. Show it only after ~300 ms, so fast loads do not flash. */
export function Loading() {
  const [loaded, setLoaded] = useState(false);
  const [show, setShow] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setLoaded(false);
    setShow(false);
    const delay = setTimeout(() => setShow(true), 300);
    const done = setTimeout(() => setLoaded(true), 1600);
    return () => (clearTimeout(delay), clearTimeout(done));
  }, [run]);
  return (
    <div className="w-80 space-y-2">
      <div className="h-[133px] rounded-lg border border-border">
        {loaded ? (
          <div className="divide-y divide-border">
            {DOCS.map((d) => (
              <div key={d.title} className="flex h-8 items-center gap-3 px-2 text-[13px]">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{d.title}</span>
                <Avatar name={d.owner} size="xs" />
              </div>
            ))}
          </div>
        ) : (
          show && <SkeletonRows count={4} />
        )}
      </div>
      <Button size="sm" onClick={() => setRun((r) => r + 1)}>
        <RotateCcw /> Load again
      </Button>
    </div>
  );
}

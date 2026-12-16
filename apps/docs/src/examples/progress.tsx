import { FileText, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

/** Progress
 * Known progress as a 4px bar. Say what it measures and give the number. */
export function Basic() {
  return (
    <div className="w-72">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-muted-foreground">Storage</span>
        <span className="font-mono tabular-nums">3.2 of 5 GB</span>
      </div>
      <Progress value={3.2 / 5} aria-label="Storage used" />
    </div>
  );
}

/** Tones
 * Green when done, amber when close to a limit, red when over it. */
export function Tones() {
  const rows = [
    { label: 'Seats', used: 4, of: 10, tone: 'signal' },
    { label: 'Onboarding tasks', used: 6, of: 6, tone: 'green' },
    { label: 'Monthly AI credits', used: 860, of: 1000, tone: 'amber' },
    { label: 'File storage', used: 5, of: 5, tone: 'red' },
  ] as const;
  return (
    <div className="grid w-72 gap-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex justify-between text-[12px]">
            <span className="text-muted-foreground">{r.label}</span>
            <span className="font-mono tabular-nums">
              {r.used} of {r.of}
            </span>
          </div>
          <Progress value={r.used / r.of} tone={r.tone} aria-label={r.label} />
        </div>
      ))}
    </div>
  );
}

/** Unknown length
 * value null shows a moving stripe while the total is not known yet. */
export function Indeterminate() {
  return (
    <div className="w-72">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-muted-foreground">Reading the archive</span>
        <span className="text-faint">Counting files</span>
      </div>
      <Progress value={null} aria-label="Reading the archive" />
    </div>
  );
}

/** Live upload
 * The bar and the number move together; pause and restart stay next to it. */
export function Live() {
  const [sent, setSent] = useState(0);
  const [running, setRunning] = useState(true);
  const total = 24;
  useEffect(() => {
    if (!running || sent >= total) return;
    const t = setTimeout(() => setSent((s) => Math.min(total, s + 0.8)), 150);
    return () => clearTimeout(t);
  }, [running, sent]);
  const done = sent >= total;
  return (
    <div className="flex w-96 items-center gap-3 rounded-md border border-border px-3 py-2">
      <FileText className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex justify-between gap-2 text-[12px]">
          <span className="truncate">Quarterly review.pdf</span>
          <span className="shrink-0 font-mono tabular-nums text-muted-foreground">{done ? 'Done' : `${sent.toFixed(1)} of ${total} MB`}</span>
        </div>
        <Progress value={sent / total} tone={done ? 'green' : 'signal'} aria-label="Upload of Quarterly review.pdf" />
      </div>
      {done ? (
        <Button variant="ghost" size="icon-sm" aria-label="Upload again" onClick={() => (setSent(0), setRunning(true))}>
          <RotateCcw />
        </Button>
      ) : (
        <Button variant="ghost" size="icon-sm" aria-label={running ? 'Pause' : 'Resume'} onClick={() => setRunning((r) => !r)}>
          {running ? <Pause /> : <Play />}
        </Button>
      )}
    </div>
  );
}

/** Steps
 * For a known number of steps, count the steps instead of a percentage. */
export function Steps() {
  const steps = ['Account', 'Workspace', 'Invite people', 'Import'];
  const [at, setAt] = useState(1);
  return (
    <div className="w-80">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="font-medium">{steps[at]}</span>
        <span className="font-mono tabular-nums text-muted-foreground">
          Step {at + 1} of {steps.length}
        </span>
      </div>
      <Progress value={(at + 1) / steps.length} aria-label="Setup" />
      <div className="mt-3 flex justify-end gap-2">
        <Button disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </Button>
        <Button variant="primary" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

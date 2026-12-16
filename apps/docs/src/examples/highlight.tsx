import { FileText, Search, SearchX } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Highlight } from '@/components/ui/highlight';
import { Input } from '@/components/ui/input';

/** Highlight
 * Marks every match of the search words, case-insensitive. */
export function Default() {
  return <Highlight className="text-[13px]" text="Quarterly planning notes for the design team" terms={['plan', 'design']} />;
}

const pages = [
  { title: 'Launch plan for the mobile app', excerpt: 'Dates, owners and the checklist for the store release.' },
  { title: 'Design review notes', excerpt: 'Feedback on the new onboarding flow and the empty states.' },
  { title: 'Pricing research', excerpt: 'What five competitors charge for a team plan, and why.' },
  { title: 'Weekly sync', excerpt: 'Standing agenda: blockers, launch status, hiring.' },
];

/** Live search
 * Split the query on spaces and pass the words. Words under 2 letters are skipped. */
export function LiveSearch() {
  const [q, setQ] = useState('launch plan');
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = pages.filter((p) => terms.every((t) => `${p.title} ${p.excerpt}`.toLowerCase().includes(t)));
  return (
    <div className="w-full max-w-md space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-faint" />
        <Input className="pl-7" placeholder="Search pages" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {hits.length ? (
        <div>
          {hits.map((p) => (
            <div key={p.title} className="flex gap-2 rounded-md px-2 py-1.5 hover:bg-hover">
              <FileText className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <Highlight className="block truncate text-[13px]" text={p.title} terms={terms} />
                <Highlight className="block truncate text-[12.5px] text-muted-foreground" text={p.excerpt} terms={terms} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={SearchX} title="No pages match">
          <Button variant="ghost" onClick={() => setQ('')}>
            Clear search
          </Button>
        </Empty>
      )}
    </div>
  );
}

/** In a truncated row
 * Pass truncate in className and put the full text in title. A match past the cut is hidden with the rest. */
export function Truncated() {
  const path = 'Workspace / Projects / 2031 / Website redesign / Research / Interview notes with customers';
  return (
    <div className="flex h-8 w-80 items-center gap-2 rounded-md px-2 text-[13px] hover:bg-hover" title={path}>
      <FileText className="size-3.5 shrink-0 text-muted-foreground" />
      <Highlight className="min-w-0 truncate" text={path} terms={['projects']} />
    </div>
  );
}

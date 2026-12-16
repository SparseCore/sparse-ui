import { FileText, SearchX, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/confirm';
import { Empty } from '@/components/ui/empty';
import { TagEditor, type TagSuggestion } from '@/components/ui/tag-editor';

const SUGGESTIONS: TagSuggestion[] = [
  { name: 'design', count: 24 },
  { name: 'research', count: 17 },
  { name: 'q3', count: 12 },
  { name: 'customer', count: 9 },
  { name: 'backend', count: 8 },
  { name: 'urgent', count: 3 },
];

/** Tag editor
 * Tags on one record, edited in place. "Add tag" finds an existing tag or creates one; names are cleaned up ("My Tag" becomes my-tag). */
export function Basic() {
  const [tags, setTags] = useState(['design', 'q3']);
  return <TagEditor tags={tags} onChange={setTags} suggestions={SUGGESTIONS} />;
}

/** No tags yet
 * With an empty list only "Add tag" shows. Keys: ↑ / ↓ move, Enter adds, Backspace in the empty box removes the last tag. */
export function NoTags() {
  const [tags, setTags] = useState<string[]>([]);
  return <TagEditor tags={tags} onChange={setTags} suggestions={SUGGESTIONS} />;
}

/** Ask before removing
 * onRemove can ask first; return false to keep the tag. */
export function ConfirmRemove() {
  const confirm = useConfirm();
  const [tags, setTags] = useState(['customer', 'urgent', 'backend']);
  return (
    <TagEditor
      tags={tags}
      onChange={setTags}
      suggestions={SUGGESTIONS}
      onRemove={(t) => confirm({ title: `Remove the tag "${t}"?`, body: 'Only this page loses it. Other pages keep the tag.', action: 'Remove tag' })}
    />
  );
}

const PAGES = [
  { title: 'Interview notes, Lisbon', tags: ['research', 'customer'] },
  { title: 'Checkout redesign', tags: ['design', 'q3'] },
  { title: 'Rate limits for the API', tags: ['backend', 'urgent'] },
  { title: 'Onboarding survey', tags: ['research', 'q3'] },
];

/** Click to filter
 * onTagClick on a pill, for example to show every record with that tag. */
export function ClickToFilter() {
  const [filter, setFilter] = useState<string | null>(null);
  const shown = PAGES.filter((p) => !filter || p.tags.includes(filter));
  return (
    <div className="w-[28rem] space-y-2">
      <div className="flex h-7 items-center gap-2 text-[12px] text-muted-foreground">
        {filter ? (
          <>
            Tagged <span className="font-medium text-foreground">#{filter}</span>
            <Button variant="ghost" size="icon-sm" aria-label="Clear filter" onClick={() => setFilter(null)}>
              <X />
            </Button>
          </>
        ) : (
          'Click a tag to filter'
        )}
      </div>
      <div className="divide-y divide-border rounded-md border border-border">
        {shown.map((p) => (
          <div key={p.title} className="flex h-9 items-center gap-2 px-2 text-[13px]">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{p.title}</span>
            <TagEditor tags={p.tags} onChange={() => {}} onTagClick={setFilter} readOnly className="shrink-0" />
          </div>
        ))}
        {!shown.length && (
          <Empty icon={SearchX} title="No pages with this tag">
            Clear the filter to see all pages.
          </Empty>
        )}
      </div>
    </div>
  );
}

/** Read only
 * Shows the tags without × or "Add tag". With no tags it renders nothing. */
export function ReadOnly() {
  return <TagEditor tags={['research', 'customer', 'q3']} onChange={() => {}} readOnly />;
}

/** In a record header
 * Under the title, next to other properties. */
export function InHeader() {
  const [tags, setTags] = useState(['research']);
  return (
    <div className="w-[28rem] space-y-1.5 rounded-lg border border-border bg-card p-4">
      <div className="font-heading text-[16px] font-bold">Interview notes, Lisbon</div>
      <div className="text-[12px] text-muted-foreground">Edited 3 min ago by Mara Quist</div>
      <TagEditor tags={tags} onChange={setTags} suggestions={SUGGESTIONS} />
    </div>
  );
}

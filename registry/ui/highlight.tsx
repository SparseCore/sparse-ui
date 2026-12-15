/** Text with the search words marked in amber. Words shorter than 2 letters are ignored. */
export function Highlight({ text, terms, className }: { text: string; terms: readonly string[]; className?: string }) {
  const words = terms.filter((w) => w.length > 1);
  if (!words.length || !text) return <span className={className}>{text}</span>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts = text.split(re);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[3px] bg-amber-soft px-px text-foreground">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </span>
  );
}

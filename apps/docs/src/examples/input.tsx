import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

/** Input
 * h-8, 13px, card background. Give it a width or let it fill its parent. */
export function Default() {
  const [name, setName] = useState('');
  return <Input className="w-64" placeholder="Page title" value={name} onChange={(e) => setName(e.target.value)} />;
}

/** Textarea
 * For short multi-line text: comments, descriptions. Long documents use the editor. */
export function TextareaBasic() {
  return <Textarea className="w-80" rows={3} placeholder="Add a description" />;
}

/** With icon
 * A leading search icon, and a clear button once there is text. */
export function WithIcon() {
  const [q, setQ] = useState('');
  return (
    <div className="relative w-64">
      <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-faint" />
      <Input className="px-7" placeholder="Filter pages" value={q} onChange={(e) => setQ(e.target.value)} />
      {q && (
        <button
          type="button"
          aria-label="Clear filter"
          onClick={() => setQ('')}
          className="absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded text-faint hover:bg-hover hover:text-foreground"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  );
}

/** Disabled and read-only
 * Disabled cannot be focused; read-only can still be selected and copied. */
export function Disabled() {
  return (
    <div className="grid w-64 gap-2">
      <Input disabled defaultValue="Locked by Mara Quill" />
      <Input readOnly defaultValue="ws_8f2k91" className="font-mono text-[11.5px] text-muted-foreground" />
    </div>
  );
}

/** Invalid
 * Set aria-invalid and a red border, and say what is wrong right below. */
export function Invalid() {
  const [email, setEmail] = useState('mara@');
  const bad = email.length > 0 && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <div className="w-64 space-y-1">
      <Input
        type="email"
        aria-invalid={bad}
        aria-describedby="email-error"
        className={bad ? 'border-red focus-visible:border-red focus-visible:ring-red/25' : undefined}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {bad && (
        <p id="email-error" className="text-[11.5px] text-red">
          Enter a full email address.
        </p>
      )}
    </div>
  );
}

/** With button
 * An input and its action on one row. Use size md so both are h-8. */
export function WithButton() {
  const [email, setEmail] = useState('');
  const toast = useToast();
  return (
    <form
      className="flex w-80 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        toast(`Invite sent to ${email}`);
        setEmail('');
      }}
    >
      <Input type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button type="submit" size="md" variant="primary">
        Invite
      </Button>
    </form>
  );
}

/** Character count
 * Show the limit only when it matters: the count turns amber near it. */
export function CharacterCount() {
  const max = 140;
  const [text, setText] = useState('Weekly sync moved to Thursday.');
  const left = max - text.length;
  return (
    <div className="w-80 space-y-1">
      <Textarea rows={3} maxLength={max} value={text} onChange={(e) => setText(e.target.value)} />
      <div className={left < 20 ? 'text-right text-[11.5px] text-amber tabular-nums' : 'text-right text-[11.5px] text-faint tabular-nums'}>{left} left</div>
    </div>
  );
}

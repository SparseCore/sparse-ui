import { Calendar, CircleCheck, CircleDot, Clock, Flag, Hash, Link2, User } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Pill, TagPill } from '@/components/ui/pill';
import { Prop } from '@/components/ui/prop';
import { Select } from '@/components/ui/select';

/** Prop
 * A record's properties, Notion style: icon and label in a 128px column, the value after it. */
export function Default() {
  return (
    <div className="w-96">
      <Prop icon={User} label="Owner">
        Mara Quill
      </Prop>
      <Prop icon={Calendar} label="Due">
        14 Mar 2031
      </Prop>
      <Prop icon={Clock} label="Created">
        <span className="text-muted-foreground">3 days ago</span>
      </Prop>
    </div>
  );
}

/** With pills and people
 * Values can be any content: a status pill, an avatar, a list of tags that wraps. */
export function RichValues() {
  return (
    <div className="w-96">
      <Prop icon={CircleDot} label="Status">
        <Pill tone="green" icon={CircleCheck}>
          Done
        </Pill>
      </Prop>
      <Prop icon={User} label="Assignee">
        <Avatar name="Ivo Brandt" />
        Ivo Brandt
      </Prop>
      <Prop icon={Hash} label="Tags">
        {['design', 'launch', 'q3', 'research', 'website'].map((t) => (
          <TagPill key={t} tag={t} />
        ))}
      </Prop>
      <Prop icon={Link2} label="Link">
        <a href="https://example.com/spec" className="truncate text-blue hover:underline">
          example.com/spec
        </a>
      </Prop>
    </div>
  );
}

/** Empty value
 * Show a faint Empty, so the row keeps its place and can be filled in. */
export function EmptyValue() {
  return (
    <div className="w-96">
      <Prop icon={User} label="Owner">
        Mara Quill
      </Prop>
      <Prop icon={Calendar} label="Due">
        <span className="text-faint">Empty</span>
      </Prop>
    </div>
  );
}

/** Editable
 * Put a compact control in the value column to change it in place. */
export function Editable() {
  const [priority, setPriority] = useState('high');
  const [owner, setOwner] = useState('mara');
  return (
    <div className="w-96">
      <Prop icon={Flag} label="Priority">
        <Select aria-label="Priority" className="h-7 w-40" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
      </Prop>
      <Prop icon={User} label="Owner">
        <Select aria-label="Owner" className="h-7 w-40" value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">Nobody</option>
          <option value="mara">Mara Quill</option>
          <option value="ivo">Ivo Brandt</option>
        </Select>
      </Prop>
    </div>
  );
}

/** Long label
 * Labels truncate at 128px and show in full on hover. Underscores in field names become spaces. */
export function LongLabel() {
  return (
    <div className="w-96">
      <Prop icon={Calendar} label="last_reviewed_by_legal">
        2 Feb 2031
      </Prop>
      <Prop icon={Hash} label="Customer reference number">
        <span className="font-mono text-[11.5px]">CR-20931</span>
      </Prop>
    </div>
  );
}

import { Check, CirclePause, Package, Plus, TrendingUp, Workflow, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, NotchBadge } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';

/** Basic
 * One thing per card: rounded-xl, hairline, shadow-xs. Rows inside stay a divided list. */
export function Basic() {
  return (
    <Card as="article" className="max-w-md">
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex-1 font-heading text-[14px]">Lead feed, Starter</span>
        <span className="font-mono text-muted-foreground tabular-nums">$79.00/mo</span>
        <Pill tone="green">Active</Pill>
      </header>
      <div className="flex items-center gap-3 px-4 py-2.5">
        <Workflow className="size-4 text-muted-foreground" />
        <span className="flex-1">Weekly lead export</span>
        <Button>
          <CirclePause /> Pause
        </Button>
      </div>
    </Card>
  );
}

/** Lift
 * Cards with an action rise 1px on hover. Plain information cards stay still. */
export function Lift() {
  return (
    <div className="grid max-w-xl grid-cols-2 gap-2">
      {[
        { name: 'Lead feed, Starter', price: '$79.00', features: ['10 verified leads a week'] },
        { name: 'Lead feed, Pro', price: '$149.00', features: ['25 verified leads a week', 'Exclusive city territory'] },
      ].map((plan) => (
        <Card as="li" lift key={plan.name} className="flex list-none flex-col gap-2 p-4">
          <span className="flex items-center gap-2">
            <Package className="size-4 text-signal" />
            <span className="font-heading text-[14px]">{plan.name}</span>
          </span>
          <span className="font-heading text-[20px] leading-none tabular-nums">
            {plan.price}
            <span className="font-sans text-[12px] font-normal text-muted-foreground"> / month</span>
          </span>
          <ul className="flex flex-col gap-1">
            {plan.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[13px]">
                <Check className="size-3.5 text-green" /> {f}
              </li>
            ))}
          </ul>
          <Button className="mt-auto justify-center">
            <Plus /> Subscribe
          </Button>
        </Card>
      ))}
    </div>
  );
}

/** Header, rows and footer
 * Hairlines split the parts; the footer holds the quiet facts and a ghost action. */
export function Sections() {
  return (
    <Card as="article" className="max-w-md">
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex-1 font-heading text-[14px]">Weekly report</span>
        <Pill tone="blue">Setting up</Pill>
      </header>
      <ul className="divide-y divide-border">
        <li className="px-4 py-2.5">Pull last week's orders</li>
        <li className="px-4 py-2.5">Email the summary on Monday</li>
      </ul>
      <footer className="flex items-center gap-2 border-t border-border px-4 py-2.5 text-[12px] text-muted-foreground">
        <span className="flex-1">Renews on 15 Jan 2031</span>
        <Button variant="ghost">
          <XCircle /> Cancel
        </Button>
      </footer>
    </Card>
  );
}

/** Notched: done step
 * The corner curves in around a badge that states the card's result. Solid green, because done is the news. */
export function NotchDone() {
  return (
    <div className="p-4">
      <Card notch={<NotchBadge tone="green" solid label="Done"><Check /></NotchBadge>} className="max-w-xs py-3 pl-7 pr-4">
        <div className="text-[14px] font-medium">Connect your bank</div>
        <div className="text-[12px] text-muted-foreground">Step 1 of 4 · done 2 min ago</div>
      </Card>
    </div>
  );
}

/** Notched: stat with a trend
 * A soft badge gives context without shouting; the number stays the loudest thing on the card. */
export function NotchStat() {
  return (
    <div className="p-4">
      <Card notch={<NotchBadge tone="blue" label="Rising"><TrendingUp /></NotchBadge>} className="max-w-xs py-3 pl-7 pr-4">
        <div className="text-[12px] text-muted-foreground">Monthly revenue</div>
        <div className="font-heading text-[20px] tabular-nums">€48,210</div>
        <div className="text-[12px] text-blue">+12% on last month</div>
      </Card>
    </div>
  );
}

/** Notched: unread count
 * A count in the notch, in signal: the one thing on the card that asks for attention. */
export function NotchCount() {
  return (
    <div className="p-4">
      <Card notch={<NotchBadge tone="signal" solid label="3 unread">3</NotchBadge>} className="max-w-xs py-3 pl-7 pr-4">
        <div className="text-[14px] font-medium">Inbox</div>
        <div className="truncate text-[12px] text-muted-foreground">Mara: Can you check the lease</div>
        <div className="text-[12px] text-faint">2 more from Ivo</div>
      </Card>
    </div>
  );
}

/** Notched: owner, top-right
 * Any corner takes the notch. An avatar on the right reads as who the card belongs to. */
export function NotchOwner() {
  return (
    <div className="p-4">
      <Card notchCorner="top-right" notch={<NotchBadge tone="purple" label="Mara Quill">MQ</NotchBadge>} className="max-w-xs py-3 pl-4 pr-7">
        <div className="text-[14px] font-medium">Lease agreement</div>
        <div className="text-[12px] text-muted-foreground">Owner Mara Quill · 12 pages</div>
        <div className="text-[12px] text-faint">Edited today</div>
      </Card>
    </div>
  );
}

/** Notched: a button in the notch
 * With onClick the badge is a button. Use it only for an action on this card, such as adding to this group. */
export function NotchButton() {
  const [files, setFiles] = useState(3);
  return (
    <div className="p-4">
      <Card notch={<NotchBadge label="Add a file" onClick={() => setFiles((n) => n + 1)}><Plus /></NotchBadge>} className="max-w-xs py-3 pl-7 pr-4">
        <div className="text-[14px] font-medium">Travel documents</div>
        <div className="text-[12px] text-muted-foreground">Passport, visa, insurance</div>
        <div className="text-[12px] tabular-nums text-faint">{files} files</div>
      </Card>
    </div>
  );
}

/** Notched steps
 * A row of steps: only the finished ones get a notch, so the eye counts progress at a glance. */
export function NotchSteps() {
  const steps = [
    { title: 'Account', done: true },
    { title: 'Bank', done: true },
    { title: 'Documents', done: false },
  ];
  return (
    <div className="grid grid-cols-1 gap-6 p-4 sm:grid-cols-3">
      {steps.map((s, i) =>
        s.done ? (
          <Card key={s.title} notch={<NotchBadge tone="green" solid label="Done"><Check /></NotchBadge>} notchSize={24} className="py-3 pl-6 pr-4">
            <div className="text-[12px] text-faint">Step {i + 1}</div>
            <div className="text-[13px] font-medium">{s.title}</div>
          </Card>
        ) : (
          <Card key={s.title} className="px-4 py-3">
            <div className="text-[12px] text-faint">Step {i + 1}</div>
            <div className="text-[13px] font-medium">{s.title}</div>
          </Card>
        ),
      )}
    </div>
  );
}

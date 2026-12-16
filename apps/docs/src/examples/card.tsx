import { Check, CirclePause, Package, Plus, Workflow, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';

/** Basic
 * One thing per card: rounded-xl, hairline, shadow-xs. Rows inside stay a divided list. */
export function Basic() {
  return (
    <Card as="article" className="max-w-md">
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex-1 font-heading text-[14px] font-bold">Lead feed, Starter</span>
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
            <span className="font-heading text-[14px] font-bold">{plan.name}</span>
          </span>
          <span className="font-heading text-[20px] leading-none font-bold tabular-nums">
            {plan.price}
            <span className="font-sans text-[12px] font-normal text-muted-foreground"> / month</span>
          </span>
          <ul className="flex flex-col gap-1">
            {plan.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[12.5px]">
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
        <span className="flex-1 font-heading text-[14px] font-bold">Weekly report</span>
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

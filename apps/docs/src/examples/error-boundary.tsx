import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { Tabs } from '@/components/ui/tabs';

/** Stands in for a screen with a bug: it throws while rendering. */
function Broken(): never {
  throw new Error('Cannot read properties of undefined (reading "title")');
}

/** Error boundary
 * Wrap each screen. A render error shows the message and a way back instead of a blank window. */
export function Basic() {
  const [broken, setBroken] = useState(false);
  return (
    <div className="h-56 w-full rounded-md border border-border">
      <ErrorBoundary resetKey={String(broken)} onHome={() => setBroken(false)}>
        {broken ? (
          <Broken />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Button onClick={() => setBroken(true)}>Break this screen</Button>
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
}

const ROUTES = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'reports', label: 'Reports' },
  { value: 'settings', label: 'Settings' },
];

/** Reset on navigation
 * Pass the route as resetKey: going to another screen clears the error. Here "Reports" is broken. */
export function ResetOnRoute() {
  const [route, setRoute] = useState('inbox');
  return (
    <div className="w-full rounded-md border border-border">
      <Tabs value={route} onValueChange={setRoute} items={ROUTES} aria-label="Screens" className="px-3" />
      <div className="h-56">
        <ErrorBoundary resetKey={route} onHome={() => setRoute('inbox')}>
          {route === 'reports' ? <Broken /> : <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">{ROUTES.find((r) => r.value === route)?.label} works.</div>}
        </ErrorBoundary>
      </div>
    </div>
  );
}

/** Around one panel
 * A boundary per panel keeps the rest of the page working when one part fails. */
export function PerPanel() {
  const [broken, setBroken] = useState(false);
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <div className="h-64 rounded-md border border-border p-3">
        <div className="mb-2 text-[12px] font-medium text-muted-foreground">Notes</div>
        <p className="text-[13px]">This panel keeps working.</p>
        <Button className="mt-3" onClick={() => setBroken(true)} disabled={broken}>
          Break the other panel
        </Button>
      </div>
      <div className="h-64 rounded-md border border-border">
        <ErrorBoundary resetKey={String(broken)} onHome={() => setBroken(false)}>
          {broken ? <Broken /> : <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">Chart</div>}
        </ErrorBoundary>
      </div>
    </div>
  );
}

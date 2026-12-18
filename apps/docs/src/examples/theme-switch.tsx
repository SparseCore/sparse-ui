import { Search, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FontSwitch, FontToggle, ThemeSwitch, ThemeToggle } from '@/components/ui/theme-switch';
import { Tip } from '@/components/ui/tooltip';

/** Theme switch
 * System, Light or Dark, saved in localStorage. System follows the OS as it changes. */
export function Basic() {
  return <ThemeSwitch />;
}

/** In settings
 * Where the app keeps its preferences: a label on the left, the switch on the right. */
export function InSettings() {
  return (
    <div className="w-full max-w-lg divide-y divide-border rounded-lg border border-border bg-card">
      <div className="flex items-center gap-4 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium">Appearance</div>
          <div className="text-[12px] text-muted-foreground">How the app looks on this device</div>
        </div>
        <ThemeSwitch />
      </div>
      <div className="flex items-center gap-4 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium">Font</div>
          <div className="text-[12px] text-muted-foreground">Inter is quieter and fits a little more text</div>
        </div>
        <FontSwitch />
      </div>
      <div className="flex items-center gap-4 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium">Language</div>
          <div className="text-[12px] text-muted-foreground">English (United Kingdom)</div>
        </div>
        <Button>Change</Button>
      </div>
    </div>
  );
}

/** Toggle
 * A 28px icon button that flips light and dark, for tight chrome such as a sidebar footer or a title bar. */
export function Toggle() {
  return (
    <div className="flex h-9 w-64 items-center gap-0.5 rounded-md border border-border bg-sidebar px-1">
      <span className="flex-1 px-1 text-[12px] text-faint">Acme Docs</span>
      <Tip label="Search">
        <Button variant="ghost" size="icon" aria-label="Search" className="[&_svg]:size-3.5">
          <Search />
        </Button>
      </Tip>
      <Tip label="Settings">
        <Button variant="ghost" size="icon" aria-label="Settings" className="[&_svg]:size-3.5">
          <Settings />
        </Button>
      </Tip>
      <ThemeToggle />
    </div>
  );
}

/** Font switch
 * Space Grotesk is the default; Inter swaps the whole interface, titles included. Code stays in Space Mono. */
export function Font() {
  return (
    <div className="flex items-center gap-3">
      <FontSwitch />
      <FontToggle />
    </div>
  );
}

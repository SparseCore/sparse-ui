import { Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThemeSwitch, ThemeToggle } from '@/components/ui/theme-switch';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { applyTheme, setTheme, storedTheme, type Theme } from '@/lib/theme';

/** Theme switch
 * System, Light or Dark, saved in localStorage. Put it where the app keeps its settings. */
export function SettingsRow() {
  return (
    <div className="flex w-[520px] items-center justify-between gap-4 rounded-lg border border-border bg-card px-3 py-2.5">
      <div>
        <div className="text-[13px] font-medium">Appearance</div>
        <div className="text-[12.5px] text-muted-foreground">System follows your computer's setting.</div>
      </div>
      <ThemeSwitch />
    </div>
  );
}

/** Toggle in a sidebar footer
 * One 28px icon button that flips light and dark, for tight chrome. */
export function SidebarFooter() {
  return (
    <div className="flex h-10 w-60 items-center gap-2 rounded-lg border border-border bg-sidebar px-2">
      <span className="flex size-6 items-center justify-center rounded-md bg-muted font-heading text-[12px] font-bold">M</span>
      <span className="min-w-0 flex-1 truncate text-[13px]">Mara Quill</span>
      <ThemeToggle />
    </div>
  );
}

/** Your own control
 * setTheme saves and applies the choice; storedTheme reads it back. Any control can drive them. */
export function CustomControl() {
  const [theme, set] = useState<Theme>(() => storedTheme());
  return (
    <ToggleGroup
      aria-label="Theme"
      value={theme}
      onValueChange={(v) => {
        if (!v) return;
        setTheme(v as Theme);
        set(v as Theme);
      }}
      items={[
        { value: 'system', label: 'System', icon: <Monitor />, showLabel: true },
        { value: 'light', label: 'Light', icon: <Sun />, showLabel: true },
        { value: 'dark', label: 'Dark', icon: <Moon />, showLabel: true },
      ]}
    />
  );
}

/** Follow the system
 * Call applyTheme(storedTheme()) before the first render, and again when the system scheme changes. */
export function FollowSystem() {
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      setSystemDark(media.matches);
      applyTheme(storedTheme());
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return (
    <div className="grid w-72 grid-cols-[120px_1fr] gap-y-1 text-[13px]">
      <span className="text-muted-foreground">Saved choice</span>
      <code className="font-mono text-[11.5px] leading-5">{storedTheme()}</code>
      <span className="text-muted-foreground">System scheme</span>
      <code className="font-mono text-[11.5px] leading-5">{systemDark ? 'dark' : 'light'}</code>
    </div>
  );
}

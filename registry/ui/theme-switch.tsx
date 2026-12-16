'use client';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { THEME_EVENT, setTheme, storedTheme, type Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

/** The stored choice and the resolved look, kept current across every control on screen. */
function useThemeState() {
  const read = () => ({ theme: storedTheme(), dark: typeof document !== 'undefined' && document.documentElement.classList.contains('dark') });
  const [state, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    window.addEventListener(THEME_EVENT, on);
    return () => window.removeEventListener(THEME_EVENT, on);
  }, []);
  return state;
}

/** System / Light / Dark, saved in localStorage. Put it where the app keeps its settings. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme } = useThemeState();
  return (
    <div role="radiogroup" aria-label="Theme" className={cn('inline-flex h-8 items-center gap-0.5 rounded-md bg-muted p-0.5', className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={theme === o.value}
          title={o.label}
          onClick={() => setTheme(o.value)}
          className={cn('inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2 text-[13px] text-muted-foreground hover:text-foreground', theme === o.value && 'bg-card text-foreground shadow-xs')}
        >
          <o.icon className="size-3.5" />
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A 28px icon button that flips light/dark. For tight chrome such as a sidebar footer. */
export function ThemeToggle() {
  const { dark } = useThemeState();
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Light mode' : 'Dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-hover hover:text-foreground"
    >
      {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
    </button>
  );
}

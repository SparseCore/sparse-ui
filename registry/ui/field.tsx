import { useId, type ReactNode } from 'react';

/** 12px label above the control, an 11.5px faint hint below; `error` replaces the hint in red (set
    `aria-invalid` on the control too). `group`: for several controls (a RadioGroup), a labelled group
    instead of a <label>, which must wrap one control only. */
export function Field({ label, hint, error, group, children }: { label: string; hint?: ReactNode; error?: ReactNode; group?: boolean; children: ReactNode }) {
  const id = useId();
  const below = error ? (
    <span role="alert" className="block text-[11.5px] text-red">
      {error}
    </span>
  ) : (
    hint && <span className="block text-[11.5px] text-faint">{hint}</span>
  );
  if (group)
    return (
      <div role="group" aria-labelledby={id} className="space-y-1">
        <span id={id} className="block text-[12px] font-medium text-muted-foreground">
          {label}
        </span>
        {children}
        {below}
      </div>
    );
  return (
    <label className="block space-y-1">
      <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
      {children}
      {below}
    </label>
  );
}

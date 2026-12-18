import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** One `primary` per view. `default` is the bordered workhorse, `ghost` for toolbars and icons. */
export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-signal text-white shadow-xs hover:brightness-95 dark:text-[oklch(0.18_0.01_60)]',
        default: 'border border-input bg-card text-foreground shadow-xs hover:bg-hover',
        ghost: 'text-muted-foreground hover:bg-hover hover:text-foreground',
        subtle: 'bg-hover text-foreground hover:bg-accent',
        danger: 'text-red hover:bg-red-soft',
      },
      size: {
        sm: 'h-7 px-2 text-[13px]',
        md: 'h-8 rounded-lg px-3 text-[13px]',
        icon: 'size-7',
        'icon-sm': 'size-6 [&_svg]:size-3.5',
      },
    },
    defaultVariants: { variant: 'default', size: 'sm' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Waiting on the server: the label stays, a spinner shows, and the button is disabled. */
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', loading = false, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';

/** Buttons joined into one control: a split "Save | ⌄" or a small toolbar. Children are Buttons (or Tips
    around them) of the default variant; borders overlap so the seams stay 1px. */
export function ButtonGroup({ children, className, 'aria-label': ariaLabel }: { children: ReactNode; className?: string; 'aria-label'?: string }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center [&>*]:rounded-none [&>*]:focus-visible:z-10 [&>*:first-child]:rounded-l-md [&>*:last-child]:rounded-r-md [&>*:not(:first-child)]:-ml-px',
        className,
      )}
    >
      {children}
    </div>
  );
}

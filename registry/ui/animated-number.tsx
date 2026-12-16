'use client';
import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/* A number that counts to its new value when it changes (a total, a stat, a progress count). It shows
   the real value on first render, so a page never opens with numbers spinning up from zero, and it jumps
   straight to the value when the user asks for reduced motion.
   <AnimatedNumber value={total} />   <AnimatedNumber value={0.643} format={(n) => `${(n * 100).toFixed(1)}%`} /> */

const plain = (n: number) => Math.round(n).toLocaleString();

export function AnimatedNumber({ value, from, format = plain, duration = 0.45, className }: { value: number; /** Count up once from this value on first render. Only for the 2-4 summary tiles at the top of an overview. */ from?: number; /** Text for a value in between; default: rounded, with thousands separators. */ format?: (n: number) => string; /** Seconds. */ duration?: number; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(from ?? value);
  const reduce = useReducedMotion();
  // `format` is often an inline function: read the latest without restarting the animation.
  const fmt = useRef(format);
  fmt.current = format;

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (reduce || shown.current === value) {
      shown.current = value;
      node.textContent = fmt.current(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration,
      ease: [0.2, 0, 0, 1],
      onUpdate: (v) => {
        shown.current = v;
        node.textContent = fmt.current(v);
      },
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return (
    <span ref={el} className={cn('tabular-nums', className)} aria-live="polite">
      {format(from ?? value)}
    </span>
  );
}

'use client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* A list whose rows fade in when added, fade out when removed, and slide to their new place when the
   order changes (a sort, a filter, a drag elsewhere), so the eye can follow what moved. Short and quiet:
   150–200 ms, no bounce; with reduced motion the rows just appear and disappear.
   <MotionList items={tasks} getId={(t) => t.id} renderItem={(t) => <TaskRow task={t} />} />
   Rows animate on change only: the first render shows the list as it is. */

const ease = [0.2, 0, 0, 1] as const;

export function MotionList<T>({ items, getId, renderItem, className, itemClassName }: { items: T[]; getId(item: T): string; renderItem(item: T, index: number): ReactNode; className?: string; itemClassName?: string }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <div className={cn('relative flex flex-col', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item, i) => (
          <motion.div
            key={getId(item)}
            layout={reduce ? false : 'position'}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease }}
            className={itemClassName}
          >
            {renderItem(item, i)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

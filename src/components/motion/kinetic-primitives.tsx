'use client';

import * as React from 'react';
import { animate, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

/**
 * Smoothly interpolates numeric KPI / readiness counters without delaying initial SSR render.
 */
export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = React.useState(value);
  const prevRef = React.useRef(value);

  React.useEffect(() => {
    if (reduced || prevRef.current === value) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }

    const from = prevRef.current;
    prevRef.current = value;
    const controls = animate(from, value, {
      duration: 0.42,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduced]);

  return <span className={cn('tabular-nums', className)}>{display}</span>;
}

/**
 * Thin top reading progress rule for editorial & flagship storytelling pages.
 */
export function ScrollProgressRule({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={cn(
        'pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-[var(--accent-secondary)]',
        className
      )}
    />
  );
}

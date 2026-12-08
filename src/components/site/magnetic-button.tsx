'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Subtle magnetic hover offset for fine-pointer desktop primary controls.
 * Completely inactive on touch devices and prefers-reduced-motion.
 */
export function MagneticCta({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);

  const handleMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 7;
    const dy = ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 5;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (el) {
      el.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <span
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        'inline-flex transition-transform duration-300 ease-[var(--ease-editorial)] will-change-transform',
        className
      )}
    >
      {children}
    </span>
  );
}

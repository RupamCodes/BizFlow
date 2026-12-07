'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

export function CinematicHero({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      gsap.fromTo(
        '[data-hero-reveal]',
        { y: 28, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.9,
          stagger: 0.1,
          ease: 'power4.out',
          delay: 0.08,
        }
      );
      gsap.fromTo(
        '[data-hero-image]',
        { scale: 1.08, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.15, ease: 'power3.out', delay: 0.12 }
      );
    },
    { scope: root }
  );

  return <div ref={root}>{children}</div>;
}

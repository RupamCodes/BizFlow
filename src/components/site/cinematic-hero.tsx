'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * GSAP + ScrollTrigger storytelling coordinator for Saffron & Salt.
 * Keeps initial content visible under reduced motion or before triggers.
 */
export function CinematicHero({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl
          .from('[data-hero-image]', {
            scale: 1.07,
            duration: 1.35,
            clearProps: 'transform',
          })
          .from(
            '[data-hero-reveal]',
            {
              y: 22,
              clipPath: 'inset(0 0 100% 0)',
              duration: 0.85,
              stagger: 0.1,
              clearProps: 'transform,clipPath',
            },
            0.12
          );

        rootRef.current?.querySelectorAll('[data-story-image]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(6% 3% 6% 3%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                end: 'top 35%',
                scrub: 0.6,
              },
            }
          );
        });

        rootRef.current?.querySelectorAll('[data-story-type]').forEach((el) => {
          gsap.from(el, {
            y: 24,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return <div ref={rootRef}>{children}</div>;
}

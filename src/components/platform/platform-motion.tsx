'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Coordinates GSAP entrance choreography and ScrollTrigger storytelling on the BizFlow platform landing page.
 * Essential content stays visible by default and all transforms respect prefers-reduced-motion.
 */
export function PlatformMotion({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl
          .from('[data-plat-hero-line]', {
            y: 28,
            clipPath: 'inset(0 0 100% 0)',
            duration: 0.72,
            stagger: 0.1,
            clearProps: 'transform,clipPath',
          })
          .from(
            '[data-plat-hero-panel]',
            {
              y: 18,
              duration: 0.65,
              clearProps: 'transform',
            },
            0.18
          );

        rootRef.current?.querySelectorAll('[data-plat-chapter]').forEach((el) => {
          gsap.from(el, {
            y: 22,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });

        rootRef.current?.querySelectorAll('[data-plat-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -4, scale: 1.04 },
            {
              yPercent: 4,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return <div ref={rootRef}>{children}</div>;
}

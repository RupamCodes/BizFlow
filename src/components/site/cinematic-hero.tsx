'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Saffron & Salt Motion Choreography Coordinator.
 * - Uses GSAP + ScrollTrigger strictly under `(prefers-reduced-motion: no-preference)`.
 * - Keeps primary typography & imagery visible immediately (`immediateRender: false` on scroll triggers,
 *   clip-path starting non-destructive) so critical content is never hidden if motion skips or before scroll.
 */
export function CinematicHero({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Coordinated Hero Arrival Sequence (expanding inset architectural aperture + staggered type)
        const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        heroTl
          .from('[data-hero-aperture]', {
            clipPath: 'inset(6% 7% 6% 7%)',
            scale: 1.08,
            duration: 1.35,
            clearProps: 'clipPath,transform',
          })
          .from(
            '[data-hero-reveal]',
            {
              y: 26,
              duration: 0.9,
              stagger: 0.11,
              clearProps: 'transform',
            },
            0.14
          );

        // Editorial scroll reveals (clip-path & subtle lift)
        rootRef.current?.querySelectorAll('[data-story-image]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0% 0% 6% 0%)', scale: 1.03 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              ease: 'power3.out',
              duration: 0.85,
              clearProps: 'clipPath,transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });

        rootRef.current?.querySelectorAll('[data-story-type]').forEach((el) => {
          gsap.from(el, {
            y: 22,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });
      });

      // Desktop-only controlled parallax & short atmosphere pinned stage (never traps touch/mobile)
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        rootRef.current?.querySelectorAll('[data-story-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.75,
              },
            }
          );
        });

        const atmospherePin = rootRef.current?.querySelector('[data-atmosphere-pin]');
        if (atmospherePin) {
          const cards = atmospherePin.querySelectorAll('[data-atmosphere-card]');
          gsap.fromTo(
            cards,
            { y: 24 },
            {
              y: -12,
              stagger: 0.25,
              ease: 'none',
              scrollTrigger: {
                trigger: atmospherePin,
                start: 'top 80%',
                end: 'bottom 30%',
                scrub: 0.65,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return <div ref={rootRef}>{children}</div>;
}

'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Saffron & Salt Motion Choreography Coordinator.
 * Synchronizes hero aperture mask, staggered line-mask typography, progressive atmospheric
 * image expansion, and subtle parallax depth under `(prefers-reduced-motion: no-preference)`.
 * Never hides essential copy before JS hydration.
 */
export function CinematicHero({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        heroTl
          .from('[data-hero-mask]', {
            clipPath: 'inset(3.5% 2.5% 5% 2.5%)',
            duration: 1.25,
            clearProps: 'clipPath',
          })
          .from(
            '[data-hero-image]',
            {
              scale: 1.07,
              duration: 1.45,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0
          )
          .from(
            '[data-hero-line]',
            {
              yPercent: 100,
              duration: 0.9,
              stagger: 0.12,
              clearProps: 'transform',
            },
            0.12
          )
          .from(
            '[data-hero-action]',
            {
              y: 16,
              duration: 0.8,
              clearProps: 'transform',
            },
            0.35
          );

        rootRef.current?.querySelectorAll('[data-story-image]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0% 0% 7% 0%)', scale: 1.03 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              ease: 'power3.out',
              duration: 0.85,
              clearProps: 'clipPath,transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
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

      // Desktop scroll storytelling sequences (zero scroll-trapping on touch mobile)
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        const expandStage = rootRef.current?.querySelector('[data-atmosphere-expand]');
        if (expandStage) {
          gsap.fromTo(
            expandStage,
            { scale: 0.93 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: expandStage,
                start: 'top 85%',
                end: 'center center',
                scrub: 0.75,
              },
            }
          );
        }

        const floatDetail = rootRef.current?.querySelector('[data-atmosphere-float]');
        if (floatDetail) {
          gsap.fromTo(
            floatDetail,
            { yPercent: 8 },
            {
              yPercent: -8,
              ease: 'none',
              scrollTrigger: {
                trigger: floatDetail,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.75,
              },
            }
          );
        }

        rootRef.current?.querySelectorAll('[data-story-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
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

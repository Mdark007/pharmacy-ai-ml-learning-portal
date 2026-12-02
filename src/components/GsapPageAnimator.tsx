"use client";
import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

interface GsapPageAnimatorProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Ultra-fast GSAP entrance animator for route switches.
 * Uses subtle non-blocking transform motion (no opacity:0 hide or ScrollTrigger lag)
 * so switching tabs renders immediately.
 */
export const GsapPageAnimator: React.FC<GsapPageAnimatorProps> = ({ children, className = '' }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || '/';

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const heroEls = gsap.utils.toArray<HTMLElement>('[data-gsap-hero]', root);
      if (heroEls.length > 0) {
        gsap.fromTo(
          heroEls,
          { y: 8 },
          {
            y: 0,
            duration: 0.18,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }

      const staggerGroups = gsap.utils.toArray<HTMLElement>('[data-gsap-stagger]', root);
      staggerGroups.forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[];
        if (items.length === 0) return;
        gsap.fromTo(
          items,
          { y: 6 },
          {
            y: 0,
            duration: 0.16,
            stagger: 0.018,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
};

"use client";
import React, { useEffect, useRef, useState } from 'react';

interface CursorAnimationProps {
  enabled?: boolean;
  className?: string;
}

// Check for prefers-reduced-motion media query
const prefersReducedMotion = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false;

export const CursorAnimation: React.FC<CursorAnimationProps> = ({
  enabled = true,
  className = ''
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [enabled]);

  // Smooth follower animation
  useEffect(() => {
    if (!enabled) return;
    if (prefersReducedMotion) {
      // When reduced motion is preferred, snap directly to position without animation
      if (followerRef.current) {
        followerRef.current.style.transform = `translate(${mousePosition.x}px, ${mousePosition.y}px)`;
      }
      return;
    }

    let followerX = mousePosition.x;
    let followerY = mousePosition.y;

    const animate = () => {
      if (followerRef.current) {
        followerX += (mousePosition.x - followerX) * 0.15;
        followerY += (mousePosition.y - followerY) * 0.15;

        followerRef.current.style.transform = `translate(${followerX}px, ${followerY}px)`;
      }
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [mousePosition, enabled, prefersReducedMotion]);

  return (
    <>
      <style jsx global>{`
        * {
          cursor: none !important;
        }
        a, button, input, select, textarea, [role="button"], [tabindex="0"] {
          cursor: none !important;
        }
        .cursor-default, .cursor-pointer, .cursor-text, .cursor-not-allowed {
          cursor: none !important;
        }
      `}</style>

      <div
        ref={cursorRef}
        className={`fixed pointer-events-none z-[9999] w-3 h-3 rounded-full bg-blue-600/80 mix-blend-difference transition-opacity duration-200 ${isVisible ? 'opacity-100' : 'opacity-0'} ${className}`}
        style={{
          transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      />
      <div
        ref={followerRef}
        className="fixed pointer-events-none z-[9998] w-8 h-8 rounded-full border-2 border-blue-500/40 transition-opacity duration-200 ${isVisible ? 'opacity-100' : 'opacity-0'}"
        style={{
          transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      />
    </>
  );
};

export default CursorAnimation;
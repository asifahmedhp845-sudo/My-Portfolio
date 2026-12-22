import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

/**
 * Desktop-only custom cursor: a small taupe dot that trails the pointer and
 * expands over interactive elements. Pointer-fine devices only, disabled for
 * reduced motion, never blocks clicks (pointer-events: none).
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    if (!dot) return;

    gsap.set(dot, { xPercent: -50, yPercent: -50, scale: 1, autoAlpha: 0 });
    const xTo = gsap.quickTo(dot, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(dot, 'y', { duration: 0.35, ease: 'power3' });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      gsap.to(dot, { autoAlpha: 1, duration: 0.25, overwrite: 'auto' });

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, [role="button"], input, textarea, [data-cursor]'
      );
      gsap.to(dot, {
        scale: interactive ? 2.4 : 1,
        opacity: interactive ? 0.55 : 1,
        duration: 0.3,
        overwrite: 'auto',
      });
    };

    const onLeave = () => gsap.to(dot, { autoAlpha: 0, duration: 0.3 });
    const onDown = () => gsap.to(dot, { scale: 0.8, duration: 0.15, overwrite: 'auto' });
    const onUp = () => gsap.to(dot, { scale: 1, duration: 0.2, overwrite: 'auto' });

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-3 w-3 rounded-full bg-accent-ink"
      style={{ willChange: 'transform' }}
    />
  );
}

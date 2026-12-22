import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

/**
 * GSAP-powered scroll reveals. Elements opt in with `data-reveal`
 * (optional value = delay in seconds). Content stays visible by default —
 * the hidden state is only applied when JS, GSAP and full motion are all
 * available, so a failed animation never hides content.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (els.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(els, { autoAlpha: 0, y: 40 });
      els.forEach((el) => {
        gsap.to(el, {
          autoAlpha: 1,
          y: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: parseFloat(el.dataset.reveal || '0'),
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return ref;
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

import { useEffect, type RefObject } from 'react';
import { getLenis } from '../lib/lenis';

const IDLE = 170;    // ms without scrolling before settling
const COMMIT = 0.15; // how far toward the next page counts as "I meant to turn it"

/**
 * For a pinned sideways section: once scrolling stops between two pages, glide to the
 * one the visitor was heading for. Any new wheel or touch input takes over at once,
 * and nothing happens outside the section, so you can always scroll in and out.
 */
export function useSnapPages(ref: RefObject<HTMLElement | null>, pages: number) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = window.scrollY;
    let direction = 1;
    let held = false;

    const settle = () => {
      const el = ref.current;
      if (!el || held || pages < 2) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      const y = window.scrollY - top;
      if (y <= 0 || y >= range) return;
      const at = (y / range) * (pages - 1);
      const base = Math.floor(at);
      const part = at - base;
      const page = direction > 0
        ? base + (part > COMMIT ? 1 : 0)
        : base + (part < 1 - COMMIT ? 0 : 1);
      const goal = top + (page / (pages - 1)) * range;
      if (Math.abs(goal - window.scrollY) < 3) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(goal, { duration: 0.55 });
      else window.scrollTo({ top: goal, behavior: 'smooth' });
    };
    const arm = () => { clearTimeout(timer); timer = setTimeout(settle, IDLE); };
    const onScroll = () => {
      if (Math.abs(window.scrollY - last) > 0.5) direction = window.scrollY > last ? 1 : -1;
      last = window.scrollY;
      arm();
    };
    // don't pull the page while a finger or the scrollbar is still holding it
    const down = () => { held = true; clearTimeout(timer); };
    const up = () => { held = false; arm(); };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [ref, pages]);
}

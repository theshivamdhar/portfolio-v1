import { useEffect } from 'react';
import Lenis from 'lenis';
import { setLenis } from '../../lib/lenis';

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.8, // quick enough to feel attached to the hand
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    setLenis(lenis);

    let frame = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => { cancelAnimationFrame(frame); setLenis(null); lenis.destroy(); };
  }, []);

  return null;
}

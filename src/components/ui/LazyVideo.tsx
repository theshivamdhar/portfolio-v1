import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface LazyVideoProps {
  src: string;
  poster?: string;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Loads the video file only when it is about to scroll into view, plays it while
 * visible and pauses it when it leaves. Visitors with reduced motion keep the poster.
 */
export default function LazyVideo({ src, poster, style, className }: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: '150px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !loaded) return;
    if (inView && !reduced) el.play().catch(() => { /* autoplay blocked: poster stays */ });
    else el.pause();
  }, [inView, loaded, reduced]);

  return (
    <video
      ref={ref}
      src={loaded && !reduced ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      className={className}
      style={style}
    />
  );
}

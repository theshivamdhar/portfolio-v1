import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface CountUpProps {
  value: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** thousands separators; turn off for years */
  group?: boolean;
}

/** Counts up to `value` the first time it scrolls into view. */
export default function CountUp({ value, from = 0, decimals = 0, prefix = '', suffix = '', group = true }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(from);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(from, value, { duration: 1.5, delay: 0.15, ease: [0.16, 1, 0.3, 1], onUpdate: setShown });
    return () => controls.stop();
  }, [inView, reduced, from, value]);

  const format = (n: number) =>
    prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: group }) + suffix;

  return (
    <span ref={ref} className="count-up">
      {/* the invisible final value reserves the width so nothing shifts while counting */}
      <span className="cu-size" aria-hidden="true">{format(value)}</span>
      <span className="cu-live" aria-hidden="true">{format(reduced ? value : shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

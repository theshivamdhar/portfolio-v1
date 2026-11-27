import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface AnimatedStrikeProps {
  children: React.ReactNode;
}

export function AnimatedStrike({ children }: AnimatedStrikeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.9 });

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ color: 'rgba(20,17,13,0.4)' }}>{children}</span>
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '50%',
          left: '-4%',
          width: '108%',
          height: '14px',
          transform: 'translateY(-50%) rotate(-2deg)',
          overflow: 'visible',
          pointerEvents: 'none',
        }}
        viewBox="0 0 100 14"
        preserveAspectRatio="none"
      >
        {/* Wavy path — hand-drawn quality, not a ruler line */}
        <motion.path
          d="M 0,7 C 15,5 30,9 45,6 C 60,3 72,8 85,6 C 92,5 97,7 100,7"
          fill="none"
          stroke="var(--red)"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.75 } : {}}
          transition={{
            pathLength: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
            opacity: { duration: 0.08 },
          }}
        />
      </svg>
    </span>
  );
}

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface DrawCircleProps {
  children: React.ReactNode;
  color?: string;
  strokeWidth?: number;
}

export function DrawCircle({ children, color = 'var(--red)', strokeWidth = 2.2 }: DrawCircleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.8 });

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-8px',
          left: '-10px',
          width: 'calc(100% + 20px)',
          height: 'calc(100% + 16px)',
          overflow: 'visible',
          pointerEvents: 'none',
        }}
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
      >
        {/* Deliberately imperfect — wobble gives hand-drawn quality */}
        <motion.path
          d="M 14,7 C 28,-5 72,-3 90,9 C 106,20 103,34 90,40 C 77,46 24,45 8,37 C -6,29 -2,16 14,7 Z"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{
            pathLength: { duration: 0.8, ease: [0.4, 0, 0.2, 1], delay: 0.1 },
            opacity: { duration: 0.05 },
          }}
        />
      </svg>
    </span>
  );
}

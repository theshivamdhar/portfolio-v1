import { useState } from 'react';
import { motion } from 'framer-motion';

// Period letter: lands hardest, radiates ink bleed on impact
export function PeriodLetter({ charIndex, cls }: { charIndex: number; cls: string }) {
  const delay = 0.1 + charIndex * 0.04;
  const [bleeding, setBleeding] = useState(false);
  return (
    <span className="period-letter-wrap">
      <motion.span
        className={`letter ${cls}`}
        style={{ color: 'var(--red)' }}
        initial={{ opacity: 0, scale: 1.4, filter: 'blur(3px)' }}
        animate={{ opacity: 1, scale: [1.4, 0.88, 1], filter: 'blur(0px)' }}
        transition={{
          delay,
          scale:   { duration: 0.55, times: [0, 0.58, 1], ease: 'easeOut' },
          filter:  { duration: 0.38, ease: 'easeOut' },
          opacity: { duration: 0.18, ease: 'easeOut' },
        }}
        onAnimationComplete={() => setBleeding(true)}
      >.</motion.span>
      {bleeding && (
        <motion.span
          className="period-ink-bleed"
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      )}
    </span>
  );
}

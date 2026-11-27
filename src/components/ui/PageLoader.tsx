import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PeriodLetter } from './StampLetters';
import { letterVariant } from './stampVariants';

// "SHIVAM DHAR." broken into per-letter data for the stamp animation
const LOAD_NAME = ['S', 'H', 'I', 'V', 'A', 'M'];
const LOAD_SURNAME = ['D', 'H', 'A', 'R']; // period handled by PeriodLetter

export function PageLoader({ onDone }: { onDone: () => void }) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [showName, setShowName] = useState(reducedMotion);
  const [showMasthead, setShowMasthead] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(onDone, 800);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setShowName(true), 700);
    const t2 = setTimeout(() => setShowMasthead(true), 1400);
    const t3 = setTimeout(onDone, 1900);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone, reducedMotion]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        userSelect: 'none',
      }}
    >
      {/* Crossed-out procrastination text — hidden in reduced-motion */}
      {!reducedMotion && (
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            style={{
              fontFamily: 'var(--ff-serif)',
              fontStyle: 'italic',
              fontSize: 18,
              color: 'var(--ink)',
              margin: 0,
              lineHeight: 1,
            }}
          >
            probably procrastinating right now
          </motion.p>

          {/* Red line draws left-to-right across the text */}
          <svg
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '50%',
              left: '-4%',
              width: '108%',
              height: '14px',
              transform: 'translateY(-50%) rotate(-1deg)',
              overflow: 'visible',
              pointerEvents: 'none',
            }}
            viewBox="0 0 100 14"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M 0,7 C 15,5 30,9 45,6 C 60,3 72,8 85,6 C 92,5 97,7 100,7"
              fill="none"
              stroke="var(--red)"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.75 }}
              transition={{
                delay: 0.55,
                pathLength: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.08, delay: 0.55 },
              }}
            />
          </svg>
        </div>
      )}

      {/* Name stamps in — same animation as Cover headline */}
      {showName && (
        <h1
          className="ink-bleed"
          style={{
            fontSize: 'clamp(36px, 7vw, 54px)',
            fontFamily: 'var(--ff-display)',
            fontWeight: 400,
            letterSpacing: '-0.02em',
            lineHeight: 0.9,
            margin: 0,
            textAlign: 'center',
          }}
        >
          <span style={{ display: 'block' }}>
            {LOAD_NAME.map((ch, i) => (
              <motion.span
                key={i}
                className="letter"
                custom={i}
                variants={letterVariant}
                initial="hidden"
                animate="visible"
                style={{ display: 'inline-block' }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
          <span style={{ display: 'block' }}>
            {LOAD_SURNAME.map((ch, i) => (
              <motion.span
                key={i}
                className="letter"
                custom={LOAD_NAME.length + i}
                variants={letterVariant}
                initial="hidden"
                animate="visible"
                style={{ display: 'inline-block' }}
              >
                {ch}
              </motion.span>
            ))}
            <PeriodLetter charIndex={LOAD_NAME.length + LOAD_SURNAME.length} cls="" />
          </span>
        </h1>
      )}

      {/* Masthead line fades in last */}
      <motion.div
        animate={{ opacity: showMasthead ? 0.5 : 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          fontFamily: 'var(--ff-mono)',
          fontSize: 9,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--ink)',
        }}
      >
        VOL. I &nbsp;·&nbsp; NO. 01 &nbsp;·&nbsp; DELHI → THE INTERNET
      </motion.div>
    </div>
  );
}

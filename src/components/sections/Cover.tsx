import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useAnimate, useReducedMotion, AnimatePresence } from 'framer-motion';
import Stamp from '../ui/Stamp';
import Ticker from '../ui/Ticker';
import WashiTape from '../ui/WashiTape';
import AvailableBadge from '../ui/AvailableBadge';
import DotField from '../dots/DotField';
import { goToSection } from '../../lib/navigate';
import PhotoDots from '../dots/PhotoDots';
import { PeriodLetter } from '../ui/StampLetters';
import { letterVariant } from '../ui/stampVariants';
import { tickerItems } from '../../data/content';
import { mastheadIssue } from '../../data/dates';

const NAME_CHARS = [
  { ch: 'S', cls: 'tilt-a' }, { ch: 'H', cls: 'tilt-b' }, { ch: 'I', cls: 'tilt-c' },
  { ch: 'V', cls: 'tilt-d' }, { ch: 'A', cls: 'tilt-e' }, { ch: 'M', cls: 'tilt-f' },
];
const SURNAME_CHARS = [
  { ch: 'D', cls: 'tilt-g' }, { ch: 'H', cls: 'tilt-h' }, { ch: 'A', cls: 'tilt-a amp' },
  { ch: 'R', cls: 'tilt-d' }, { ch: '.', cls: 'tilt-e', red: true },
];

const TAGLINES = ['are intuitive.', 'ship on time.', 'solve real problems.', 'look the part.'];

// Rotates only while the hero is on screen; static for reduced motion.
function RotatingTagline() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || !visible) return;
    const t = setInterval(() => setI((n) => (n + 1) % TAGLINES.length), 2400);
    return () => clearInterval(t);
  }, [reduced, visible]);
  return (
    <div ref={ref} className="hero-tagline" aria-live="off">
      <span className="ht-lead">I design and build things that</span>
      <span className="ht-slot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.em
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >{TAGLINES[i]}</motion.em>
        </AnimatePresence>
      </span>
    </div>
  );
}

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

// ─── Easter Egg: Web Audio stamp sound ───────────────────────────────────────
function playStampSound() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
    setTimeout(() => ctx.close(), 500);
  } catch {
    // Web Audio not available — fail silently
  }
}

// ─── Easter Egg: Receipt popup ────────────────────────────────────────────────
function EasterEggReceipt({ visible }: { visible: boolean }) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

  return (
    <motion.div
      className="easter-receipt"
      initial={{ opacity: 0, y: -20, rotate: -2 }}
      animate={visible ? { opacity: 1, y: 0, rotate: -1.5 } : { opacity: 0, y: -20, rotate: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      aria-hidden="true"
    >
      <div className="er-border-top" />
      <div className="er-line er-title">BUILDER CERTIFICATION ISSUED</div>
      <div className="er-line">TO: SHIVAM DHAR</div>
      <div className="er-line">DATE: {dateStr}, PROBABLY</div>
      <div className="er-line">VALIDITY: UNTIL NEXT NAP</div>
      <div className="er-dots">• • • • • • • • • • • • • • • • •</div>
      <div className="er-line er-small">KEEP THIS RECEIPT. YOU EARNED IT.</div>
    </motion.div>
  );
}

// ─── Stamp slam wrapper: y-slam from above + ink glow on land ────────────────
interface StampSlamProps {
  size: 'lg' | 'md' | 'sm';
  angle: number;
  label: string;
  delay: number;
  isBuilder?: boolean;
  onClick?: () => void;
}
function StampSlamWrapper({ size, angle, label, delay, isBuilder, onClick }: StampSlamProps) {
  const [landed, setLanded] = useState(false);
  return (
    <div className="stamp-slam-wrap" data-cursor="stamp">
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay, type: 'spring', stiffness: 500, damping: 20 }}
        onAnimationComplete={() => setLanded(true)}
        onClick={onClick}
        style={{ cursor: isBuilder ? 'pointer' : undefined }}
        title={isBuilder ? 'Click me...' : undefined}
      >
        <Stamp size={size} angle={angle}>{label}</Stamp>
      </motion.div>
      {landed && (
        <motion.span
          className="stamp-ink-glow"
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      )}
    </div>
  );
}

// ─── Stamp impressions that fly across hero ───────────────────────────────────
interface StampImpression { id: number; x: number; y: number; rotate: number; }

export default function Cover() {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [scope, animate] = useAnimate();
  const shakeTriggered = useRef(false);

  // Easter egg state
  const [impressions, setImpressions] = useState<StampImpression[]>([]);
  const [receiptVisible, setReceiptVisible] = useState(false);
  const eggCounter = useRef(0);

  // Hero shake after name reveal — fires once on load
  useEffect(() => {
    if (shakeTriggered.current) return;
    shakeTriggered.current = true;
    const lastLetterDelay = 0.1 + (NAME_CHARS.length + SURNAME_CHARS.length - 1) * 0.04;
    const totalRevealTime = (lastLetterDelay + 0.6) * 1000;

    const timer = setTimeout(async () => {
      if (!scope.current) return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;
      await animate(scope.current, {
        x: [0, -4, 3, -2, 1, 0],
        y: [0, 2, -1, 1, 0, 0],
      }, {
        duration: 0.4,
        ease: 'linear',
      });
    }, totalRevealTime + 100);

    return () => clearTimeout(timer);
  }, [animate, scope]);

  // Mouse parallax on name
  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      el.style.transform = `translate(${dx * 8}px, ${dy * 8}px)`;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Easter egg: Builder stamp clicked
  const handleBuilderClick = useCallback(() => {
    const hero = heroRef.current;
    if (!hero) return;

    eggCounter.current++;

    const count = 5 + Math.floor(Math.random() * 2);
    const newImpressions: StampImpression[] = Array.from({ length: count }, (_, i) => ({
      id: eggCounter.current * 100 + i,
      x: 8 + Math.random() * 75,
      y: 10 + Math.random() * 70,
      rotate: (Math.random() - 0.5) * 40,
    }));
    setImpressions(newImpressions);
    setReceiptVisible(true);
    document.body.classList.add('cursor-stamp');
    setTimeout(() => document.body.classList.remove('cursor-stamp'), 3000);
    playStampSound();
    setTimeout(() => setImpressions([]), 1600);
    setTimeout(() => setReceiptVisible(false), 2000);
  }, []);

  return (
    <section className="cover" data-section="hero" data-screen-label="01 Hero" ref={heroRef}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="stamp-roughen">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale={1.5} />
          </filter>
          <filter id="ink-bleed-soft">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={2} result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale={0.9} />
          </filter>
        </defs>
      </svg>

      {/* Easter egg: stamp impressions */}
      {impressions.map((imp) => (
        <motion.div
          key={imp.id}
          className="egg-stamp-impression"
          style={{ left: `${imp.x}%`, top: `${imp.y}%`, rotate: imp.rotate }}
          initial={{ opacity: 0, scale: 2 }}
          animate={{ opacity: [0, 0.7, 0.7, 0], scale: [2, 1, 1, 0.9] }}
          transition={{ duration: 1.5, times: [0, 0.15, 0.7, 1], ease: 'easeOut' }}
        >
          BUILDER
        </motion.div>
      ))}

      {/* Easter egg: receipt popup */}
      <EasterEggReceipt visible={receiptVisible} />

      <DotField tone="paper" />

      {/* masthead */}
      <motion.div
        className="hero-masthead"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <div className="left">Vol. I &nbsp;·&nbsp; No. 01 &nbsp;·&nbsp; Delhi → The Internet</div>
        <div className="center">— THE PERSONAL EDITION —</div>
        <div className="right">{mastheadIssue} &nbsp;·&nbsp; free, always</div>
      </motion.div>
      <motion.div
        className="hero-masthead-thick"
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
        style={{ transformOrigin: 'left' }}
        transition={{ delay: 0.85, duration: 0.5, ease: 'easeOut' }}
      />

      {/* ── Cover spread: words on the left, the whole photograph on the right ── */}
      <div className="cover-grid">
        <div className="cover-copy">
          <AvailableBadge className="hero-avail" />

          {/* name — wrapped in useAnimate scope for hero shake */}
          <h1 className="hero-name ink-bleed" ref={nameRef}>
            <span ref={scope} style={{ display: 'contents' }}>
              <span style={{ display: 'block' }}>
                {NAME_CHARS.map(({ ch, cls }, i) => (
                  <motion.span
                    key={i} className={`letter ${cls}`}
                    custom={i} variants={letterVariant}
                    initial="hidden" animate="visible"
                  >{ch}</motion.span>
                ))}
              </span>
              <span style={{ display: 'block' }}>
                {SURNAME_CHARS.map(({ ch, cls, red }, i) => {
                  const charIndex = NAME_CHARS.length + i;
                  if (ch === '.' && red) {
                    return <PeriodLetter key={i} charIndex={charIndex} cls={cls} />;
                  }
                  return (
                    <motion.span
                      key={i} className={`letter ${cls}`}
                      custom={charIndex} variants={letterVariant}
                      initial="hidden" animate="visible"
                      style={red ? { color: 'var(--red)' } : undefined}
                    >{ch}</motion.span>
                  );
                })}
              </span>
            </span>
          </h1>

          <RotatingTagline />

          <p className="cover-intro">
            Computer Science student at IILM University and web developer from Delhi.
          </p>

          <div className="cover-actions">
            <button type="button" className="cover-btn solid" onClick={(e) => goToSection('projects', e)}>
              See my work ↓
            </button>
            <a className="cover-btn" href="/Shivam_Dhar_CV.pdf" download="Shivam_Dhar_CV.pdf">Download CV</a>
          </div>
        </div>

        <motion.div
          className="cover-photo-cell"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45, ease: EASE }}
        >
          <figure className="cover-photo" data-cursor="photo">
            <WashiTape variant="corner" style={{ top: -14, left: 20, zIndex: 5 }} />
            <div className="cover-photo-frame">
            <img
              src="/images/hero-life-wall.jpg"
              srcSet="/images/hero-900.webp 900w, /images/hero-1448.webp 1448w"
              sizes="(max-width: 1023px) 92vw, 56vw"
              fetchPriority="high"
              width={1448}
              height={1086}
              alt="Shivam at Laracon India 2026 in front of the LIFE Magazine signing wall"
            />
              <PhotoDots speed={2} />
            </div>
            <figcaption>
              <span className="red">●</span> Plate I · The author at the LIFE wall — Laracon.in 2026, Ahmedabad.
            </figcaption>
          </figure>

          <div className="cover-stamp top">
            <StampSlamWrapper size="lg" angle={-8} label="Builder" delay={1.0} isBuilder onClick={handleBuilderClick} />
          </div>
          <div className="cover-stamp bottom">
            <StampSlamWrapper size="md" angle={5} label="Ships Things" delay={1.2} />
          </div>
        </motion.div>
      </div>

      <div className="cover-ticker">
        <Ticker items={tickerItems} />
      </div>
    </section>
  );
}

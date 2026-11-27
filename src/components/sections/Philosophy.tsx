import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { tools } from '../../data/content';
import DotField from '../dots/DotField';
import DotChapter from '../dots/DotChapter';
import { PrintRevealBlock } from '../ui/PrintReveal';
import { DrawCircle } from '../ui/DrawCircle';
import { AnimatedStrike } from '../ui/AnimatedStrike';

// Bidirectional FadeIn — entrance 0.6s, exit implicit via whileInView reset
function FadeIn({ children, delay = 0, className = '', style = {} }: {
  children: React.ReactNode; delay?: number; className?: string; style?: MotionStyle;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}


// Tools laid out on a "desk" that starts tilted away and flattens as it scrolls into view.
function ToolsBoard() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.94, 1]);
  return (
    <div ref={ref} className="tools-desk" style={{ perspective: 1000 }}>
      <motion.ul className="tools-board" style={{ rotateX, scale }}>
        {tools.map((t) => (
          <li key={t}><span className="tool-dot">●</span>{t}</li>
        ))}
      </motion.ul>
    </div>
  );
}

export default function Philosophy() {
  const toolsTrackRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion();

  // Coffee stain interaction
  const stainRef = useRef<HTMLDivElement>(null);
  const stainInView = useInView(stainRef, { once: true, amount: 0.05 });
  const [stainVisible, setStainVisible] = useState(false);
  const [stainPhase, setStainPhase] = useState<'idle' | 'spreading' | 'returning'>('idle');
  const [showOops, setShowOops] = useState(false);

  useEffect(() => {
    if (!stainInView) return;
    const t = setTimeout(() => setStainVisible(true), 2000);
    return () => clearTimeout(t);
  }, [stainInView]);

  const handleStainClick = () => {
    if (stainPhase !== 'idle' || !stainVisible) return;
    setStainPhase('spreading');
    setShowOops(true);
    setTimeout(() => {
      setStainPhase('returning');
      setTimeout(() => {
        setStainPhase('idle');
        setTimeout(() => setShowOops(false), 300);
      }, 600);
    }, 1500);
  };

  // Marquee speed-up on hover (Interaction #8)
  const handleMarqueeEnter = () => {
    if (isReducedMotion) return;
    const el = toolsTrackRef.current;
    if (!el) return;
    el.style.transition = 'animation-duration 300ms ease, filter 300ms ease';
    el.style.animationDuration = '8s';
    el.style.filter = 'blur(0.5px)';
  };
  const handleMarqueeLeave = () => {
    const el = toolsTrackRef.current;
    if (!el) return;
    el.style.transition = 'animation-duration 600ms ease, filter 600ms ease';
    el.style.animationDuration = '30s';
    el.style.filter = 'blur(0)';
  };

  return (
    <section className="sheet" data-section="philosophy" data-screen-label="02 Philosophy">
      <DotField sticky />

      <div className="sheet-inner">
        <DotChapter word="think." note="hover me. tap to blow it apart." />
        <header className="sec-head">
          <div className="sec-num ink-bleed">02</div>
          <div>
            {/* Printing press reveal (Interaction #3) */}
            <PrintRevealBlock style={{ display: 'block' }} delay={0}>
              <span className="sec-title">On Making, &amp; Other Quiet Religions</span>
            </PrintRevealBlock>
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <span className="notes-header-badge">notebook · spiral-bound</span>
              <span className="notes-header-badge" style={{ color: 'var(--red)', borderColor: 'var(--red)' }}>2 a.m. edition</span>
              <span className="notes-header-badge">pen · cheap red bic</span>
            </div>
          </div>
          <div className="sec-meta">page 14 / 14 · used</div>
        </header>

        <div className="notes-page">
          {/* coffee stain — fades in 2s after scroll, click to spread (decorative, behind content) */}
          <motion.div
            ref={stainRef}
            className="coffee-stain"
            onClick={handleStainClick}
            animate={{
              opacity: stainVisible ? 1 : 0,
              scale: stainPhase === 'spreading' ? 1.35 : 1,
              rotate: stainPhase === 'spreading' ? 7 : 0,
            }}
            transition={
              stainPhase === 'spreading'
                ? { type: 'spring', stiffness: 180, damping: 12 }
                : stainPhase === 'returning'
                ? { type: 'spring', stiffness: 300, damping: 25 }
                : { duration: 0.8 }
            }
            style={{ top: 330, left: '46%', pointerEvents: stainVisible ? 'auto' : 'none', cursor: stainVisible ? 'pointer' : 'default' }}
            aria-hidden="true"
          />
          <motion.div
            animate={{ opacity: showOops ? 1 : 0, y: showOops ? 0 : -6 }}
            transition={{ duration: 0.3 }}
            style={{ position: 'absolute', top: 520, left: '46%', fontFamily: 'var(--ff-hand)', fontSize: 22, color: 'var(--red)', rotate: -8, pointerEvents: 'none', zIndex: 3 }}
            aria-hidden="true"
          >
            oops.
          </motion.div>

          {/* Every margin note lives in the same row as the statement it annotates,
              so nothing can overlap at any width. */}

          {/* ── ROW 1 ── */}
          <div className="np-row">
            <div className="mn">
              <div className="star">★ ★ ★ ★ ☆</div>
              <div style={{ marginTop: 4 }}>note to self:</div>
              <div style={{ marginTop: 2, color: 'var(--ink)' }}>the problem is the product brief. stop waiting for someone to assign it.</div>
            </div>

            <div className="np-center">
              <FadeIn style={{ rotate: -2 }}>
                <div className="notes-statement" style={{ fontSize: 52 }}>
                  <DrawCircle>Build</DrawCircle>
                  {' from '}
                  <AnimatedStrike>frustration</AnimatedStrike>
                  <span className="add">clarity</span>.
                </div>
              </FadeIn>
              <FadeIn delay={0.05} style={{ rotate: 1.5 }}>
                <div className="notes-statement" style={{ fontSize: 44, color: 'var(--ink-soft)' }}>
                  The best tool is the one that{' '}
                  <AnimatedStrike>I understand</AnimatedStrike>
                  <span className="add">actually works</span>.
                </div>
              </FadeIn>
            </div>

            <div className="np-side">
              <div className="mn right">
                <div>p. 14</div>
                <div style={{ marginTop: 2 }}>★ entry no.7</div>
                <div style={{ marginTop: 2 }}>28 may 2026</div>
              </div>
              <motion.div
                initial={{ y: -40, opacity: 0, scale: 0.85 }}
                whileInView={{ y: 0, opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.3 }}
                style={{ rotate: 3, marginTop: 18 }}
              >
                <div className="notes-sticky">
                  <h4>tools i actually use rn:</h4>
                  <ul>
                    <li>Claude Code</li>
                    <li>Antigravity</li>
                    <li>Lovable</li>
                    <li>React + FastAPI</li>
                    <li>Electron</li>
                    <li>Figma <span style={{ color: 'var(--red)' }}>(sometimes)</span></li>
                    <li className="strike-rj">VS Code</li>
                    <li>Anything that doesn&apos;t fight me</li>
                  </ul>
                </div>
              </motion.div>
            </div>
          </div>

          {/* ── ROW 2 ── */}
          <div className="np-row">
            <div className="mn">
              <div>note to self:</div>
              <div style={{ marginTop: 2, color: 'var(--ink)' }}>taste is built by consuming things. watch more films. read more.</div>
            </div>

            <div className="np-center">
              <FadeIn delay={0.1} style={{ rotate: -1.5 }}>
                <div className="notes-statement" style={{ fontSize: 48 }}>
                  Don&apos;t ship until it works.<br />
                  <span style={{ fontSize: '0.85em', display: 'inline-block', marginTop: 8 }}>
                    Then don&apos;t stop shipping.
                  </span>
                </div>
              </FadeIn>
              <div className="scrap-handwritten np-aside" style={{ color: 'var(--red)', fontSize: 24, rotate: '-1deg' }}>
                ✦ this took me a year to admit.
              </div>
            </div>

            <div className="np-side">
              <div className="mn right">
                <div>★★★★★</div>
                <div style={{ marginTop: 2 }}>this one is real.</div>
              </div>
              <div className="scrap-handwritten np-aside" style={{ color: 'var(--red)', fontSize: 22, lineHeight: 1.05, rotate: '-6deg', marginTop: 28 }}>
                still true. annoyingly.
              </div>
            </div>
          </div>

          {/* ── ROW 3 ── */}
          <div className="np-row">
            <div className="mn">
              <div>note to self:</div>
              <div style={{ marginTop: 2, color: 'var(--ink)' }}>still figuring it out. that&apos;s fine.</div>
            </div>

            <div className="np-center">
              <FadeIn delay={0.15} style={{ rotate: 2 }}>
                <div className="notes-statement" style={{ fontSize: 52 }}>
                  I face a problem.<br />
                  <span style={{ fontSize: '0.72em', display: 'inline-block', marginTop: 8 }}>
                    I figure if I have it,{' '}
                    <AnimatedStrike>someone else does too</AnimatedStrike>
                    <span className="add">everyone does</span>.<br />
                    So I fix it.
                  </span>
                </div>
              </FadeIn>

              <div className="np-fieldrow">
                <FadeIn className="paper-card np-fieldnote" delay={0.2} style={{ rotate: -2, background: 'var(--dark-bg)', color: 'var(--paper)' }}>
                  <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, letterSpacing: '0.28em', color: 'rgba(243,236,222,0.5)', marginBottom: 6 }}>
                    FIELD NOTE — pinned to page
                  </div>
                  <div style={{ fontFamily: 'var(--ff-display)', fontSize: 48, lineHeight: 1, color: 'var(--paper)' }}>
                    2&nbsp;a.m.
                  </div>
                  <div style={{ fontFamily: 'var(--ff-serif)', fontStyle: 'italic', fontSize: 16, marginTop: 6, color: 'rgba(243,236,222,0.85)' }}>
                    is when the good ideas show up, wearing borrowed clothes
                    and asking if anyone has ramen.
                  </div>
                </FadeIn>
                <svg className="scribble-arrow np-arrow" viewBox="0 0 180 120" fill="none" aria-hidden="true">
                  <path d="M170 12 Q 130 10, 100 25 T 50 60 Q 35 70, 30 90" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <path d="M30 90 L 38 78 M 30 90 L 44 92" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
                <div className="scrap-handwritten" style={{ color: 'var(--red)', fontSize: 26, lineHeight: 1.1, rotate: '-6deg', maxWidth: 200 }}>
                  ← THIS one matters most.
                </div>
              </div>
            </div>

            <div className="np-side">
              <div className="mn right">
                <div>03:14 a.m.</div>
                <div style={{ marginTop: 2 }}>fridge is empty</div>
                <div style={{ marginTop: 2 }}>commit anyway</div>
              </div>
              <div className="scrap-handwritten np-aside" style={{ fontSize: 24, lineHeight: 1.1, color: 'var(--ink)', rotate: '2deg', marginTop: 36 }}>
                vibes are a craft.<br />
                <span style={{ color: 'var(--red)' }}>also</span> a craft.<br />
                the difference between alive<br />
                and dead is rarely the<br />
                framework — it is the<br />
                <DrawCircle>taste</DrawCircle><br />
                you spend on the parts<br />
                nobody will see.
              </div>
            </div>
          </div>

          {/* ── ROW 4 — pull quote ── */}
          <div className="np-row np-full">
            <div className="mn">
              <div>★ ★ ★ ☆ ☆</div>
              <div style={{ marginTop: 2 }}>not sure yet.</div>
            </div>
            <div className="np-center np-span">
              <FadeIn delay={0.25} style={{ rotate: -2 }}>
                <div className="notes-pullquote">
                  Sleeps a lot.<br />
                  <em>Ships when awake.</em>
                  <span className="bang">!!!</span>
                  <svg className="doodle-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                    <path d="M32 4 L37 26 L60 26 L41 40 L48 62 L32 48 L16 62 L23 40 L4 26 L27 26 Z"
                      stroke="currentColor" strokeWidth="3" fill="none" strokeLinejoin="round" />
                  </svg>
                </div>
              </FadeIn>
            </div>
          </div>

          <div className="draft-watermark">DRAFT</div>

          {/* Consolidated margin notes for narrow screens (inline margin notes are hidden there) */}
          <div className="mobile-margin-notes-block">
            {[
              'note to self: the problem is the product brief. stop waiting for someone to assign it.',
              'note to self: taste is built by consuming things. watch more films. read more.',
              'note to self: still figuring it out. that\'s fine.',
            ].map((note, i) => (
              <div className="mnb-item" key={i}>
                <span className="star">★</span>{note}
              </div>
            ))}
          </div>
        </div>

        {/* tools marquee — speed-up on hover (Interaction #8) */}
        <div className="tools-strip">
          <div className="tools-strip-head">
            <span className="smallcaps" style={{ color: 'var(--red)' }}>Tools of the trade</span>
            <span className="mono" style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-mute)' }}>kit · spec · subject to change without notice</span>
          </div>
          <ToolsBoard />
          <div
            className="tools-marquee"
            onMouseEnter={handleMarqueeEnter}
            onMouseLeave={handleMarqueeLeave}
          >
            <div ref={toolsTrackRef} className="tools-track tools-speed">
              {[...tools, ...tools].map((t, i) => (
                <span className="tool-tag" key={i}>
                  <span className="tool-dot">●</span>{t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

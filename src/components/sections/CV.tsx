import { motion, useInView, useReducedMotion, useScroll, useMotionValueEvent } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';
import { experience, education } from '../../data/content';
import { PrintRevealBlock } from '../ui/PrintReveal';
import DotField from '../dots/DotField';
import DotChapter from '../dots/DotChapter';
import DotMorph from '../dots/DotMorph';
import { briefcaseShape, capShape, cupShape } from '../dots/shapes';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { issuedLong, issuedShortLower } from '../../data/dates';
// Bidirectional timing: entrance 0.5s, exit 0.3s (60%)
const ENTRANCE = { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] };

// ─── Typewriter for "Shivam Dhar" ────────────────────────────────────────────
const TAB_SHAPES = [briefcaseShape, capShape, cupShape];

const TABS = ['Performance History', 'Technical Specifications', 'Hospitality Requirements'];

const TYPEWRITER_TEXT = 'Shivam Dhar';

function TypewriterName({ trigger }: { trigger: boolean }) {
  const [typed, setTyped] = useState('');
  const [cursorDone, setCursorDone] = useState(false);
  const isReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!trigger || isReducedMotion) return;
    let i = 0;
    let cursorTimer: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      i++;
      setTyped(TYPEWRITER_TEXT.slice(0, i));
      if (i >= TYPEWRITER_TEXT.length) {
        clearInterval(interval);
        // Cursor blinks 3 times then disappears (3 × 500ms = 1500ms)
        cursorTimer = setTimeout(() => setCursorDone(true), 1600);
      }
    }, 72);
    return () => { clearInterval(interval); if (cursorTimer) clearTimeout(cursorTimer); };
  }, [trigger, isReducedMotion]);

  const text = isReducedMotion ? TYPEWRITER_TEXT : typed;
  const showCursor = trigger && !isReducedMotion && !cursorDone;
  return (
    <em style={{ color: 'var(--red)', fontStyle: 'italic' }}>
      {text}
      {showCursor && <span className="typewriter-cursor" />}
    </em>
  );
}

// ─── SVG circle around "ACTIVE" word ─────────────────────────────────────────
function CircledWord({ children, trigger }: { children: React.ReactNode; trigger: boolean }) {
  return (
    <span className="active-circled">
      {children}
      <svg
        className="svg-circle-annotation"
        style={{ position: 'absolute', top: '-6px', left: '-10px', width: 'calc(100% + 20px)', height: 'calc(100% + 12px)' }}
        viewBox="0 0 80 28"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <ellipse
          className={`svg-circle-path${trigger ? ' animate' : ''}`}
          cx="40" cy="14" rx="36" ry="11"
          strokeDasharray="240"
          strokeDashoffset={trigger ? undefined : 240}
        />
      </svg>
    </span>
  );
}

export default function CV() {
  const riderRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(riderRef, { once: true, amount: 0.1 });

  // Tabs: on large screens the section is pinned and scroll progress picks the tab;
  // on small screens (or reduced motion) the tabs are plain buttons.
  const reduced = useReducedMotion();
  const pinned = useMediaQuery('(min-width: 1024px) and (min-height: 700px)') && !reduced;
  const pinRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  // the dots beside the name regroup into a different object for each tab
  const tabShape = useCallback(() => TAB_SHAPES[tab](230), [tab]);
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (pinned) setTab(Math.min(TABS.length - 1, Math.max(0, Math.floor(v * TABS.length))));
  });
  const selectTab = (i: number) => {
    setTab(i);
    const el = pinRef.current;
    if (pinned && el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((i + 0.5) / TABS.length) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
    }
  };

  return (
    <section className="sheet" data-section="experience" data-screen-label="04 Experience">
      <DotField sticky />
      <div className="sheet-inner" style={{ position: 'relative' }}>
        <DotChapter word="proof." note="the honest version." />
        <header className="sec-head">
          <div className="sec-num ink-bleed">04</div>
          <div>
            <PrintRevealBlock style={{ display: 'block' }} delay={0}>
              <span className="sec-title">Where I&apos;ve Been, &amp; Whom I&apos;ve Bothered</span>
            </PrintRevealBlock>
          </div>
          <div className="sec-meta">CV · Tour rider</div>
        </header>

        {/* Bidirectional rider container */}
        <div ref={pinRef} className={pinned ? 'cv-pin' : undefined} style={pinned ? { height: `${TABS.length * 90}vh` } : undefined}>
        <div className={pinned ? 'cv-pin-sticky' : undefined}>
        <motion.div
          className="rider"
          ref={riderRef}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'relative' }}
        >
          {/* Washi tape — left edge of Artist Rider box, full height, 22px wide */}
          <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, background: 'var(--red)', zIndex: 1, pointerEvents: 'none' }} />
          {/* CV margin note — rotated left side */}
          <div className="cv-margin-note" aria-hidden="true">
            this is the honest version.
          </div>

          {/* Coffee stain overlapping APPROVED stamp area */}
          <motion.div
            className="cv-coffee-stain"
            style={{
              bottom: '10%',
              right: '3%',
              transform: 'rotate(12deg)',
            }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            aria-hidden="true"
          />

          <div className="rider-head">
            <DotMorph className="rider-morph" build={tabShape} color="#14110D" />
            <h3 className="title">
              Artist Rider — <TypewriterName trigger={isInView} />
            </h3>
            <dl className="rider-meta">
              <div><dt>Tour</dt><dd>Delhi → The Internet</dd></div>
              <div><dt>Season</dt><dd>2024 — Present</dd></div>
              <div><dt>Document Ref</dt><dd>SD-CV-2026-V1</dd></div>
              <div><dt>Issued</dt><dd className="red">{issuedLong} · Delhi</dd></div>
            </dl>
          </div>
          <div className="rider-rule" />

          <div className="rider-tabs" role="tablist" aria-label="CV sections">
            {TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === i}
                className={tab === i ? 'on' : ''}
                onClick={() => selectTab(i)}
              >
                <span className="rt-num">{['I.', 'II.', 'III.'][i]}</span> {t}
              </button>
            ))}
          </div>

          <div className="rider-cols tabbed">
            {/* COL 1 — Experience */}
            <div className={`rider-col${tab === 0 ? ' on' : ''}`} role="tabpanel" aria-hidden={tab !== 0}>
              <div className="col-num">I.</div>
              <h4 className="col-head">Performance History</h4>
              {experience.map((e, i) => (
                <motion.div
                  className="rider-entry"
                  key={e.org}
                  initial={{ x: -30, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: 0.1 + i * 0.1, ...ENTRANCE }}
                >
                  <div className="req">{e.reqLabel}</div>
                  <h5 className="name">{e.org}</h5>
                  <dl className="row">
                    <dt>Role</dt><dd>{e.role}</dd>
                    <dt>Duration</dt><dd>{e.period}</dd>
                    <dt>Status</dt>
                    <dd className={e.status === 'active' ? 'status-active' : ''}>
                      {e.status === 'active' ? (
                        <CircledWord trigger={isInView}>● Active</CircledWord>
                      ) : 'Wrapped'}
                    </dd>
                  </dl>
                  {e.note && <p className="notes">{e.note}</p>}
                </motion.div>
              ))}
            </div>

            {/* COL 2 — Education */}
            <div className={`rider-col${tab === 1 ? ' on' : ''}`} role="tabpanel" aria-hidden={tab !== 1}>
              <div className="col-num">II.</div>
              <h4 className="col-head">Technical Specifications</h4>
              {education.map((e, i) => (
                <motion.div
                  className="rider-entry"
                  key={e.org}
                  initial={{ x: -30, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: 0.2 + i * 0.1, ...ENTRANCE }}
                >
                  <div className="req">{e.reqLabel}</div>
                  <h5 className="name">{e.org}</h5>
                  <dl className="row">
                    <dt>Capacity</dt><dd>{e.degree}</dd>
                    <dt>Status</dt>
                    <dd className={e.status === 'active' ? 'status-active' : ''}>
                      {e.status === 'active' ? '● Currently performing' : 'Wrapped'}
                    </dd>
                    {e.set && <><dt>Set</dt><dd>{e.set}</dd></>}
                    {!e.set && <><dt>Season</dt><dd>{e.period}</dd></>}
                  </dl>
                  {e.note && <p className="notes">{e.note}</p>}
                </motion.div>
              ))}
            </div>

            {/* COL 3 — Hospitality */}
            <div className={`rider-col${tab === 2 ? ' on' : ''}`} role="tabpanel" aria-hidden={tab !== 2}>
              <div className="col-num">III.</div>
              <h4 className="col-head">Hospitality Requirements</h4>

              <motion.div
                className="rider-entry"
                initial={{ x: -30, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: 0.3, ...ENTRANCE }}
              >
                <div className="req">Required on arrival</div>
                <ul className="rider-list">
                  <li>Interesting problems</li>
                  <li>People who actually ship things</li>
                  <li>A fast internet connection</li>
                  <li>Strong opinions, loosely held</li>
                  <li className="check">Coffee. The real kind.</li>
                </ul>
              </motion.div>

              <motion.div
                className="rider-entry"
                initial={{ x: -30, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: 0.4, ...ENTRANCE }}
              >
                <div className="req">Technical rider</div>
                <ul className="rider-list">
                  <li className="check">Claude Code · Antigravity · Lovable</li>
                  <li className="check">React · FastAPI · Electron · Python</li>
                  <li className="check">Canva · Figma · Wix Studio</li>
                  <li className="check">ChatGPT · Gemini · Shopify · Git</li>
                </ul>
              </motion.div>

              <motion.div
                className="rider-entry"
                initial={{ x: -30, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: 0.5, ...ENTRANCE }}
              >
                <div className="req">Languages spoken</div>
                <dl className="row">
                  <dt>Hindi</dt><dd>Native</dd>
                  <dt>English</dt><dd>Fluent</dd>
                  <dt>Sarcasm</dt><dd className="status-active">● First language</dd>
                </dl>
              </motion.div>

              <motion.div
                className="rider-entry"
                style={{ borderBottom: 0 }}
                initial={{ x: -30, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: 0.6, ...ENTRANCE }}
              >
                <div className="req">Management contact</div>
                <p className="notes" style={{ fontStyle: 'normal', fontFamily: 'var(--ff-mono)', fontSize: 12, letterSpacing: '0.04em', lineHeight: 1.65 }}>
                  workwithshivamd@gmail.com<br />
                  <span style={{ color: 'var(--ink-mute)' }}>
                    available for bookings, collabs, and
                    interesting problems only.
                  </span>
                </p>
              </motion.div>
            </div>
          </div>

          <div className="rider-footer">
            <span>This rider is legally binding in at least two countries · probably</span>
            <span className="sig">Shivam Dhar</span>
          </div>

          {/* CV download — press feel, same as contact submit */}
          <motion.a
            href="/cv.pdf"
            download="Shivam_Dhar_CV.pdf"
            data-cursor="stamp"
            whileHover={{ y: -1, boxShadow: '0 4px 10px rgba(0,0,0,0.18)' }}
            whileTap={{ scaleY: 0.92, scaleX: 0.98, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            style={{
              display: 'inline-block',
              marginTop: 20,
              transformOrigin: 'bottom center',
              fontFamily: 'var(--ff-mono)',
              fontSize: 11,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              border: '1.5px solid var(--ink)',
              padding: '10px 20px',
              color: 'var(--ink)',
              textDecoration: 'none',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            Download CV ↓
          </motion.a>

          {/* APPROVED stamp — slams from above, ink spreads on impact */}
          <motion.div
            className="approved-stamp"
            data-cursor="stamp"
            initial={{ y: -40, scale: 1.4, opacity: 0, rotate: -15 }}
            whileInView={{ y: 0, scale: 1, opacity: 0.78, rotate: -8 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              delay: 0.8,
              type: 'spring',
              stiffness: 600,
              damping: 18,
            }}
            style={{ position: 'absolute', bottom: '12%', right: '6%', zIndex: 5, pointerEvents: 'auto' }}
          >
            APPROVED
            <span className="sub">witnessed · {issuedShortLower}</span>
            {/* Ink spread — CSS animation fires after stamp lands (~1.2s) */}
            <div
              className="ink-spread"
              style={{
                width: 120,
                height: 120,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </motion.div>
        </motion.div>
        </div>
        </div>
      </div>
    </section>
  );
}

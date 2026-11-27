import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import Stamp from '../ui/Stamp';
import { useMagnet } from '../../hooks/useMagnet';
import WashiTape from '../ui/WashiTape';
import { DevelopImage } from '../ui/DevelopImage';
import CountUp from '../ui/CountUp';
import DotField from '../dots/DotField';
import DotChapter from '../dots/DotChapter';
import { projects, type Stat } from '../../data/content';
import { useMediaQuery } from '../../hooks/useMediaQuery';

// ─── Stamp Slam Animation (Interaction #1) ────────────────────────────────────
// Hidden: scale(2) opacity(0) rotate(-15deg)
// Stamp slam animation timing
// Visible: scale(1) opacity(1) rotate(-8deg) with spring
// Exit (60% duration): scale(2) opacity(0) rotate(-15deg), easeOut, no spring

function SlamStamp({ angle, children }: { angle: number; children: React.ReactNode }) {
  const isReducedMotion = useReducedMotion();

  if (isReducedMotion) {
    return <Stamp size="md" angle={angle}>{children}</Stamp>;
  }

  return (
    <motion.div
      initial={{ scale: 2, opacity: 0, rotate: -15 }}
      whileInView={{ scale: 1, opacity: 1, rotate: angle }}
      exit={{ scale: 2, opacity: 0, rotate: -15 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        default: {
          type: 'spring',
          stiffness: 400,
          damping: 15,
          delay: 0.4, // 400ms after card appears
        },
        // Exit overridden via custom CSS shadow trick:
        // We use onViewportLeave to set a faster exit
      }}
      style={{
        display: 'inline-block',
        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0))',
      }}
    >
      <Stamp size="md" angle={0}>{children}</Stamp>
    </motion.div>
  );
}

// Typographic stand-in for projects without a screenshot (Chrome Screen Timer).
const TIMER_ROWS: Array<[string, number, string]> = [
  ['youtube.com', 82, '2h 41m'],
  ['reddit.com', 47, '1h 18m'],
  ['github.com', 30, '0h 52m'],
  ['docs.google.com', 14, '0h 23m'],
];
function TimerCard({ label }: { label: string }) {
  return (
    <div className="proj-image proj-typo-card" data-cursor="photo">
      <div className="ptc-head">
        <span>Today · screen time</span>
        <span className="ptc-live">● tracking</span>
      </div>
      <div className="ptc-big">5h 14m</div>
      <div className="ptc-sub">it was supposed to be 20 minutes.</div>
      <ul className="ptc-rows">
        {TIMER_ROWS.map(([site, pct, t]) => (
          <li key={site}>
            <span className="ptc-site">{site}</span>
            <span className="ptc-bar"><i style={{ width: `${pct}%` }} /></span>
            <span className="ptc-time">{t}</span>
          </li>
        ))}
      </ul>
      <div className="ptc-foot">{label} · illustration</div>
    </div>
  );
}

// Typographic file card for work that has no screenshot to show.
function FileCard({ card, label }: { card: { head: string; big: string; sub: string; rows: string[][] }; label: string }) {
  return (
    <div className="proj-image proj-typo-card" data-cursor="photo">
      <div className="ptc-head"><span>{card.head}</span></div>
      <div className="ptc-big">{card.big}</div>
      <div className="ptc-sub">{card.sub}</div>
      <ul className="ptc-facts">
        {card.rows.map(([k, v]) => (
          <li key={v}><span>{k}</span>{v}</li>
        ))}
      </ul>
      <div className="ptc-foot">{label}</div>
    </div>
  );
}

type Project = typeof projects[number];
const accentStyle = (p: Project) => ({ ['--accent' as string]: p.accent }) as React.CSSProperties;

// ─── Shared pieces (used by both the vertical list and the pinned showcase) ───
function ProjectMedia({ p, idx, total, stampAngle }: { p: Project; idx: number; total: number; stampAngle: number }) {
  return (
    <div className="proj-media">
      <div className="proj-edition xl">
        Ed. {String(idx + 1).padStart(2, '0')}<span className="of">/ {String(total).padStart(2, '0')}</span>
      </div>
      {p.img ? (
        <motion.div
          className={`proj-image ${p.mobile ? 'mobile' : ''}`}
          data-cursor="photo"
          whileHover={{ y: -8 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {/* Corner tape — top-left of project image */}
          <WashiTape variant="corner" width={40} style={{ top: 8, left: -4, zIndex: 5 }} />
          <DevelopImage src={p.img} alt={`${p.name} — ${p.media}`} />
        </motion.div>
      ) : p.card ? (
        <FileCard card={p.card} label={p.media} />
      ) : (
        <TimerCard label={p.media} />
      )}
      {p.featured && (
        <div className="featured-overlay">
          <motion.div
            className="fe-bar xl"
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 20 }}
          >Featured</motion.div>
        </div>
      )}
      <div className="stamp-overlay">
        <SlamStamp angle={stampAngle}>{p.stamp}</SlamStamp>
      </div>
      <div className="proj-meta-strip">
        <span><span className="dot">●</span> {p.tags[0]}</span>
        <span>&middot;</span>
        <span>Fig.&nbsp;{p.n}</span>
        <span>&middot;</span>
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.2em' }}>{p.media}</span>
      </div>
    </div>
  );
}

function ProjectText({ p }: { p: Project }) {
  // Magnetic "Read the case study" link
  const { ref: linkRef, onMouseMove: linkMouseMove, onMouseLeave: linkMouseLeave } = useMagnet();
  return (
    <div className="proj-text">
      <div className="proj-feature-tag">{p.tag}</div>
      <h3 className="proj-name">{p.name.replace(/\.$/, '')}<span style={{ color: 'var(--accent, var(--red))' }}>.</span></h3>
      <p className="proj-dek">{p.dek}</p>
      {p.stats && (
        <dl className="proj-stats">
          {(p.stats as Stat[]).map(({ label, ...n }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd><CountUp {...n} /></dd>
            </div>
          ))}
        </dl>
      )}
      <div className="proj-body">
        {p.body.map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <div className="proj-tags">
        {p.tags.map((t, i) => (
          <span className={`t ${i === 0 ? 'red' : ''}`} key={t}>{t}</span>
        ))}
      </div>
      {p.aside && <div className="proj-aside">{p.aside}</div>}
      {p.link && (
        <a
          ref={linkRef as React.Ref<HTMLAnchorElement>}
          className="proj-link"
          href={`https://${p.link}`}
          target="_blank"
          rel="noreferrer"
          onMouseMove={linkMouseMove}
          onMouseLeave={linkMouseLeave}
        >
          {p.link}&nbsp;&nbsp;→
        </a>
      )}
    </div>
  );
}

// ─── Vertical list (phones, tablets, short screens, reduced motion) ───────────
function ProjectSpread({ p, idx, total }: { p: Project; idx: number; total: number }) {
  const reverse = idx % 2 === 1;
  const isReducedMotion = useReducedMotion();
  return (
    <motion.article
      className={`proj-spread ${reverse ? 'reverse' : ''}`}
      style={accentStyle(p)}
      initial={isReducedMotion ? {} : { opacity: 0, x: -60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <ProjectMedia p={p} idx={idx} total={total} stampAngle={reverse ? 6 : -6} />
      <ProjectText p={p} />
    </motion.article>
  );
}

// ─── Pinned horizontal showcase (desktop) ─────────────────────────────────────
// A tall wrapper scrolls vertically while its sticky child stays put; scroll
// progress slides a wide track sideways, one project per screen.
function ProjectPanel({ p, idx, total }: { p: Project; idx: number; total: number }) {
  const openProject = (e: React.MouseEvent) => {
    if (!p.link || (e.target as Element).closest('a, button')) return;
    window.open(`https://${p.link}`, '_blank', 'noopener,noreferrer');
  };
  return (
    <article
      className="showcase-panel"
      style={{ ...accentStyle(p), flex: `0 0 ${100 / total}%` }}
      data-cursor={p.link ? 'open' : undefined}
      data-accent={p.link ? p.accent : undefined}
      onClick={openProject}
    >
      <div className="sp-inner">
        <ProjectMedia p={p} idx={idx} total={total} stampAngle={idx % 2 ? 6 : -6} />
        <ProjectText p={p} />
      </div>
    </article>
  );
}

function ProjectShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', `-${((n - 1) / n) * 100}%`]);
  const barOpacity = useTransform(scrollYProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);
  const barColor = useTransform(scrollYProgress, projects.map((_, i) => i / (n - 1)), projects.map((p) => p.accent));
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  return (
    <div ref={ref} className="showcase" style={{ height: `${n * 100}vh` }}>
      <div className="showcase-sticky">
        <DotField color={projects[active].accent} />
        <motion.div className="showcase-track" style={{ x, width: `${n * 100}%` }}>
          {projects.map((p, i) => <ProjectPanel key={p.name} p={p} idx={i} total={n} />)}
        </motion.div>
        <motion.div className="showcase-progress" style={{ opacity: barOpacity }}>
          <nav className="showcase-index" aria-label="Projects">
            {projects.map((p, i) => (
              <button
                key={p.name}
                type="button"
                className={i === active ? 'on' : ''}
                style={i === active ? { borderBottomColor: p.accent } : undefined}
                onClick={() => goTo(i)}
                aria-label={`Go to ${p.name}`}
                aria-current={i === active}
              >{p.n}</button>
            ))}
          </nav>
          <div className="showcase-rule"><motion.i style={{ scaleX: scrollYProgress, background: barColor }} /></div>
        </motion.div>
      </div>
    </div>
  );
}

export default function Work() {
  const reduced = useReducedMotion();
  const pinned = useMediaQuery('(min-width: 1024px) and (min-height: 700px)') && !reduced;

  return (
    <section className={`sheet${pinned ? ' work-sheet' : ''}`} data-section="projects" data-screen-label="03 Projects">
      {!pinned && <DotField sticky />}
      <div className="sheet-inner">
        <DotChapter word="make." note="eight pieces of work. scroll on." />
        <header className="sec-head" style={{ alignItems: 'stretch' }}>
          <div className="sec-num ink-bleed">03</div>
          <div>
            <motion.div
              className="drop-block"
              style={{ fontSize: 'clamp(34px, 5vw, 64px)', marginBottom: 12, display: 'inline-block' }}
              initial={{ x: -80, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: [0, 0, 0.2, 1] }}
            >
              Selected Works /
            </motion.div>
            <div className="sec-title" style={{ fontSize: 'clamp(28px, 3.4vw, 44px)', marginTop: 4 }}>
              in chronological disarray
            </div>
          </div>
          <div className="sec-meta">{projects.length} of ∞ · the rest live on github</div>
        </header>

        {!pinned && projects.map((p, i) => (
          <div key={p.name}>
            <ProjectSpread p={p} idx={i} total={projects.length} />
            {i < projects.length - 1 && (
              <div className="dingbat-divider">
                <span className="line" />
                <span>✦</span>
                <span>✦</span>
                <span>✦</span>
                <span className="line" />
              </div>
            )}
          </div>
        ))}
      </div>
      {pinned && <ProjectShowcase />}
    </section>
  );
}

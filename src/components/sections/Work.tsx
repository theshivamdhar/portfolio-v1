import { useRef, useState } from 'react';
import ShotColumn from '../ui/ShotColumn';
import WorkPhone from './WorkPhone';
import { useSnapPages } from '../../hooks/useSnapPages';
import { goToSection } from '../../lib/navigate';
import { motion, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import Stamp from '../ui/Stamp';
import { useMagnet } from '../../hooks/useMagnet';
import WashiTape from '../ui/WashiTape';
import { DevelopImage } from '../ui/DevelopImage';
import DotField from '../dots/DotField';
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

// Figures are shown at their real value straight away: a half-counted number reads as a false one.
const formatStat = ({ value, decimals = 0, prefix = '', suffix = '', group = true }: Omit<Stat, 'label'>) =>
  prefix + value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: group }) + suffix;

/** A work-site sign for projects that are still being built or repaired. */
function WorksSign({ label }: { label: string }) {
  return (
    <span className="works-sign">
      <span className="works-label"><i aria-hidden="true" />{label}</span>
    </span>
  );
}
const accentStyle = (p: Project) => ({ ['--accent' as string]: p.accent }) as React.CSSProperties;

// ─── Shared pieces (used by both the vertical list and the pinned showcase) ───
function ProjectMedia({ p, idx, total, stampAngle }: { p: Project; idx: number; total: number; stampAngle: number }) {
  return (
    <div className="proj-media">
      <div className="proj-edition xl">
        Ed. {String(idx + 1).padStart(2, '0')}<span className="of">/ {String(total).padStart(2, '0')}</span>
      </div>
      {p.shots ? (
        <ShotColumn shots={p.shots} name={p.name.replace(/\.$/, '')} />
      ) : p.img ? (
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
      <div className={`stamp-overlay${p.worksStamp ? ' works' : ''}`}>
        {p.worksStamp ? <WorksSign label={p.stamp} /> : <SlamStamp angle={stampAngle}>{p.stamp}</SlamStamp>}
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
              <dd>{formatStat(n)}</dd>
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
      data-panel
      style={{ ...accentStyle(p), flex: `0 0 ${100 / total}%` }}
      data-cursor={p.link ? 'open' : undefined}
      data-accent={p.link ? p.accent : undefined}
      onClick={openProject}
    >
      <div className="sp-inner">
        <ProjectMedia p={p} idx={idx} total={projects.length} stampAngle={idx % 2 ? 6 : -6} />
        <ProjectText p={p} />
      </div>
    </article>
  );
}

function ProjectShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const stops = projects.map((_, i) => i / (n - 1));
  const accents = projects.map((p) => p.accent);
  const labels = projects.map((p) => ({ short: p.n, long: p.name }));
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', `-${((n - 1) / n) * 100}%`]);
  const barColor = useTransform(scrollYProgress, stops, accents);
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));
  useSnapPages(ref, n);

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  return (
    <div ref={ref} className="showcase" data-showcase style={{ height: `${n * 85 + 15}vh` }}>
      <div className="showcase-sticky">
        <DotField color={accents[active]} />
        <motion.div className="showcase-track" style={{ x, width: `${n * 100}%` }}>
          {projects.map((p, i) => <ProjectPanel key={p.name} p={p} idx={i} total={n} />)}
        </motion.div>
        <div className="showcase-progress">
          <div className="showcase-foot">
            <span className="sf-title"><b>02</b> Selected works</span>
            <nav className="showcase-index" aria-label="Projects">
              {labels.map((l, i) => (
                <button
                  key={l.long}
                  type="button"
                  className={i === active ? 'on' : ''}
                  style={i === active ? { borderBottomColor: accents[i] } : undefined}
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${l.long}`}
                  aria-current={i === active}
                >{l.short}</button>
              ))}
            </nav>
            <span className="sf-count" aria-live="polite">{active + 1} / {n}</span>
            <button type="button" className="sf-skip" onClick={(e) => goToSection('about', e)}>Skip work →</button>
          </div>
          <div className="showcase-rule" data-rule><motion.i style={{ scaleX: scrollYProgress, background: barColor }} /></div>
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const reduced = useReducedMotion();
  const pinned = useMediaQuery('(min-width: 1024px) and (min-height: 600px)') && !reduced;
  // anything smaller than the desktop layout, as long as the screen is tall enough to pin
  const touchPinned = useMediaQuery('(min-height: 520px)') && !reduced && !pinned;
  const list = !pinned && !touchPinned;

  return (
    <section className={`sheet${pinned ? ' work-sheet' : ''}${touchPinned ? ' work-sheet mshow-sheet' : ''}`} data-section="projects" data-screen-label="02 Projects">
      {list && <DotField sticky />}
      {list && (
      <div className="sheet-inner">
        <header className="sec-head" style={{ alignItems: 'stretch' }}>
          <div className="sec-num ink-bleed">02</div>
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
              client work first
            </div>
          </div>
          <div className="sec-meta">{projects.length} of ∞ · the rest live on github</div>
        </header>

        {projects.map((p, i) => (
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
      )}
      {pinned && <ProjectShowcase />}
      {touchPinned && (
        <WorkPhone
          accentStyle={(i) => accentStyle(projects[i])}
          renderProject={(i) => (
            <>
              <ProjectMedia p={projects[i]} idx={i} total={projects.length} stampAngle={i % 2 ? 6 : -6} />
              <ProjectText p={projects[i]} />
            </>
          )}
        />
      )}
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/content';
import { goToSection } from '../../lib/navigate';
import DotField from '../dots/DotField';

/**
 * Phones and tablets: ordinary downward scrolling turns the pages sideways.
 *
 * The screen is pinned while a tall wrapper scrolls past. For each project the scroll
 * first moves up through that project's text (only as far as it overflows the screen),
 * then slides the next project in. Nothing is cut off, hidden or behind a button.
 */

const REST = 46;       // px of scroll where a page holds still before and after reading
const COMMIT = 0.3;    // how far into a page turn counts as "I meant to turn it"
const IDLE = 190;      // ms without scrolling before a half-turned page settles

interface Segment { readFrom: number; overflow: number; turnFrom: number; }
interface Plan { segments: Segment[]; turn: number; total: number; }

function buildPlan(overflows: number[], turn: number): Plan {
  let at = 0;
  const segments = overflows.map((overflow, i) => {
    const readFrom = at + REST;
    const turnFrom = readFrom + overflow + REST;
    at = i < overflows.length - 1 ? turnFrom + turn : turnFrom;
    return { readFrom, overflow, turnFrom };
  });
  return { segments, turn, total: at };
}

/** For a scroll distance `s`: which page (fractional while turning) is showing. */
function pageAt(plan: Plan, s: number) {
  let page = 0;
  for (let i = 0; i < plan.segments.length - 1; i++) {
    const done = (s - plan.segments[i].turnFrom) / plan.turn;
    if (done <= 0) break;
    page = i + Math.min(1, done);
  }
  return page;
}

export default function WorkPhone({ renderProject, accentStyle }: {
  renderProject: (index: number) => React.ReactNode;
  accentStyle: (index: number) => React.CSSProperties;
}) {
  const n = projects.length;
  const wrap = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const plan = useRef<Plan>(buildPlan(Array(n).fill(0), 300));
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = wrap.current, pin = sticky.current, window_ = view.current, row = track.current;
    if (!root || !pin || !window_ || !row) return;
    const pages = [...row.children] as HTMLElement[];
    const bodies = pages.map((p) => p.firstElementChild as HTMLElement);
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let direction = 1;
    let lastY = window.scrollY;
    let touching = false;

    const render = () => {
      frame = 0;
      const p = plan.current;
      const s = Math.min(p.total, Math.max(0, -root.getBoundingClientRect().top));
      const page = pageAt(p, s);
      row.style.transform = `translate3d(${-(page / n) * 100}%, 0, 0)`;
      bodies.forEach((body, i) => {
        const seg = p.segments[i];
        const y = Math.min(seg.overflow, Math.max(0, s - seg.readFrom));
        body.style.transform = `translate3d(0, ${-y}px, 0)`;
        pages[i].classList.toggle('has-more', seg.overflow - y > 4);
      });
      const fraction = page / (n - 1);
      if (bar.current) bar.current.style.transform = `scaleX(${p.total ? s / p.total : 0})`;
      root.dataset.progress = String(fraction); // Dot rides along using this
      setActive(Math.round(page));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(render); };

    const measure = () => {
      const room = window_.clientHeight;
      const overflows = bodies.map((body) => Math.max(0, Math.ceil(body.offsetHeight - room)));
      plan.current = buildPlan(overflows, Math.round(Math.max(240, room * 0.55)));
      root.style.height = `${pin.offsetHeight + plan.current.total}px`;
      queue();
    };

    // a page left half-turned glides to one side; never while a finger is on the screen
    const settle = () => {
      if (touching) return;
      const p = plan.current;
      const top = root.getBoundingClientRect().top + window.scrollY;
      const s = window.scrollY - top;
      for (let i = 0; i < n - 1; i++) {
        const from = p.segments[i].turnFrom;
        const done = (s - from) / p.turn;
        if (done <= 0.01 || done >= 0.99) continue;
        const forward = direction > 0 ? done > COMMIT : done > 1 - COMMIT;
        // land just inside the resting zone on either side of the turn
        window.scrollTo({ top: top + (forward ? from + p.turn + 8 : from - 8), behavior: 'smooth' });
        return;
      }
    };
    const arm = () => { clearTimeout(timer); timer = setTimeout(settle, IDLE); };
    const onScroll = () => {
      if (Math.abs(window.scrollY - lastY) > 0.5) direction = window.scrollY > lastY ? 1 : -1;
      lastY = window.scrollY;
      queue();
      arm();
    };
    const touchStart = () => { touching = true; clearTimeout(timer); };
    const touchEnd = () => { touching = false; arm(); };

    // Pages off to the side would otherwise load their pictures only as they slide in,
    // changing height under the visitor's finger. Fetch them as the section gets close.
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      row.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    }, { rootMargin: '150% 0px' });
    // (waiting for the first scroll keeps these from competing with the cover photo)
    const startPreload = () => preload.observe(root);
    if (window.scrollY > 40) startPreload();
    else window.addEventListener('scroll', startPreload, { once: true, passive: true });

    const observer = new ResizeObserver(measure);
    [pin, window_, ...bodies].forEach((el) => observer.observe(el));
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchend', touchEnd, { passive: true });
    window.addEventListener('touchcancel', touchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      observer.disconnect();
      preload.disconnect();
      window.removeEventListener('scroll', startPreload);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchend', touchEnd);
      window.removeEventListener('touchcancel', touchEnd);
    };
  }, [n]);

  return (
    <div ref={wrap} className="mshow" data-showcase>
      <div ref={sticky} className="mshow-sticky">
        <DotField color={projects[active].accent} />
        <div ref={view} className="mshow-view">
          <div ref={track} className="mshow-track" style={{ width: `${n * 100}%` }}>
            {projects.map((p, i) => (
              <article key={p.name} className="mshow-page" data-panel style={{ ...accentStyle(i), width: `${100 / n}%` }}>
                <div className="mshow-body proj-spread">{renderProject(i)}</div>
              </article>
            ))}
          </div>
        </div>
        <div className="mshow-foot">
          <div className="mshow-info">
            <span aria-live="polite"><b style={{ color: projects[active].accent }}>{active + 1}</b> / {n}</span>
            <span className="mshow-hint">scroll ↓</span>
            <button type="button" onClick={(e) => goToSection('about', e)}>Skip work →</button>
          </div>
          <div className="mshow-rule" data-rule><i ref={bar} style={{ background: projects[active].accent }} /></div>
        </div>
      </div>
    </div>
  );
}

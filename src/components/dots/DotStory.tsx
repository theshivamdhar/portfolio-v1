import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';
import { codeShape, moonShape, rocketShape, tangleShape, textShape, type Point } from './shapes';
import { goToSection } from '../../lib/navigate';

type ShapeName = 'tangle' | 'question' | 'moon' | 'code' | 'rocket' | 'word';

// How something gets made. The lines are the ones from the Philosophy notebook.
const CHAPTERS: Array<{ shape: ShapeName; lead: string; accent: string; sub: string; color: string }> = [
  { shape: 'tangle', lead: 'It starts with something that ', accent: 'annoys me.', sub: 'A boring spreadsheet. A file I can’t find. Hours that just vanished.', color: '#E8503A' },
  { shape: 'question', lead: 'If I have this problem, ', accent: 'others do too.', sub: 'So the problem becomes the brief. No need to wait for someone to assign it.', color: '#E8C48A' },
  { shape: 'moon', lead: 'Then it’s ', accent: '2 a.m.', sub: 'That’s when the good ideas show up, asking if anyone has ramen.', color: '#8FB0F0' },
  { shape: 'code', lead: 'So I ', accent: 'build it.', sub: 'And I don’t ship until it works.', color: '#6FC3C9' },
  { shape: 'rocket', lead: 'Then I ', accent: 'ship it.', sub: 'And then I don’t stop shipping.', color: '#F0915A' },
  { shape: 'word', lead: 'Now ', accent: 'you try.', sub: 'Type anything. The dots will spell it.', color: '#E8503A' },
];

const DEFAULT_WORD = 'hello';
const IDEAS = ['ship it', 'hire me?', 'wow'];

const CREAM = '#EFE3C8';
const TAU = Math.PI * 2;

interface Particle { x: number; y: number; vx: number; vy: number; seed: number; r: number; }

function StoryCanvas({ chapter, word }: { chapter: number; word: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const shapes = useRef<Record<ShapeName, Point[]> | null>(null);
  const wordRef = useRef(word);

  // build the shapes once the display font is ready, so the numbers use the site's typeface
  useEffect(() => {
    let cancelled = false;
    const count = window.innerWidth < 768 ? 850 : 1600;
    const build = () => {
      if (cancelled) return;
      shapes.current = {
        tangle: tangleShape(count),
        question: textShape('?', Math.round(count * 0.75)),
        moon: moonShape(count),
        code: codeShape(count),
        rocket: rocketShape(Math.round(count * 0.82)),
        word: textShape(wordRef.current.trim() || DEFAULT_WORD, count),
      };
    };
    // never wait more than a moment for the font; the fallback serif still reads well
    const font = document.fonts.load('400 200px "DM Serif Display"').catch(() => []);
    Promise.race([font, new Promise((r) => setTimeout(r, 1500))]).then(build);
    return () => { cancelled = true; };
  }, []);

  // re-spell whenever the visitor types
  useEffect(() => {
    wordRef.current = word;
    if (shapes.current) {
      shapes.current.word = textShape(word.trim() || DEFAULT_WORD, window.innerWidth < 768 ? 850 : 1600);
    }
  }, [word]);

  const draw = useCallback(({ ctx, width, height, time, dt, pointer }: Frame) => {
    ctx.clearRect(0, 0, width, height);
    const set = shapes.current;
    if (!set) return;

    const cx = width / 2;
    const cy = height * 0.42;
    const scale = Math.min(width / 480, (height * 0.52) / 440, 1.35);
    const info = CHAPTERS[chapter];
    const targets = set[info.shape];

    if (!particles.current.length) {
      particles.current = Array.from({ length: set.tangle.length }, () => ({
        x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0,
        seed: Math.random(), r: 1.3 + Math.random() * 1.5,
      }));
    }

    const jitter = info.shape === 'tangle' ? 5 : 1.6;
    const launching = info.shape === 'rocket';
    const accent = new Path2D(), cream = new Path2D(), dim = new Path2D();
    const damping = Math.pow(0.82, dt);

    particles.current.forEach((p, i) => {
      let tx: number, ty: number;
      let spare = false;
      if (i < targets.length) {
        tx = cx + targets[i].x * scale;
        ty = cy + targets[i].y * scale;
      } else if (launching) {
        // spare dots become exhaust, streaming out of the engine
        const flow = (p.seed + time * 0.55) % 1;
        const spread = (((i * 29) % 101) / 100 - 0.5) * (26 + flow * 150);
        tx = cx + spread * scale;
        ty = cy + (150 + flow * 150) * scale;
        if (flow < 0.06) { p.x = tx; p.y = ty; p.vx = 0; p.vy = 0; }
      } else {
        spare = true;
        const a = p.seed * TAU + time * 0.07;
        const rad = (235 + ((i * 37) % 70)) * scale;
        tx = cx + Math.cos(a) * rad;
        ty = cy + Math.sin(a) * rad * 0.86;
      }
      // gentle breathing so a finished shape never sits completely still
      tx += Math.sin(time * (jitter > 2 ? 9 : 1.4) + p.seed * 40) * jitter;
      ty += Math.cos(time * (jitter > 2 ? 8 : 1.2) + p.seed * 60) * jitter;

      const pull = (0.016 + p.seed * 0.018) * dt;
      p.vx += (tx - p.x) * pull;
      p.vy += (ty - p.y) * pull;
      if (pointer.inside) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 110 && d > 0.1) {
          const push = (1 - d / 110) * 5 * dt;
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
      }
      p.vx *= damping;
      p.vy *= damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const radius = (spare ? p.r * 0.7 : p.r) * Math.max(0.75, scale);
      const path = spare ? dim : p.seed < 0.34 ? cream : accent;
      path.moveTo(p.x + radius, p.y);
      path.arc(p.x, p.y, radius, 0, TAU);
    });

    ctx.globalAlpha = 0.32; ctx.fillStyle = CREAM; ctx.fill(dim);
    ctx.globalAlpha = 1; ctx.fillStyle = CREAM; ctx.fill(cream);
    ctx.fillStyle = info.color; ctx.fill(accent);
  }, [chapter]);

  useCanvasLoop(ref, draw);
  return <canvas ref={ref} className="story-canvas" aria-hidden="true" />;
}

function PinnedStory() {
  const ref = useRef<HTMLElement>(null);
  const n = CHAPTERS.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [chapter, setChapter] = useState(0);
  const [word, setWord] = useState('');
  const typing = useRef(false);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    // a phone keyboard resizes and nudges the page; don't swap chapters while someone is typing
    if (!typing.current) setChapter(Math.min(n - 1, Math.max(0, Math.floor(v * n))));
  });
  const c = CHAPTERS[chapter];
  const playing = c.shape === 'word';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => document.body.classList.toggle('in-story', e.isIntersecting),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    io.observe(el);
    return () => { io.disconnect(); document.body.classList.remove('in-story'); };
  }, []);

  return (
    <section ref={ref} className="story" data-screen-label="Dot story" aria-label="How I make things" style={{ height: `${n * 75 + 30}vh` }}>
      <div className="story-sticky">
        <StoryCanvas chapter={chapter} word={word} />
        <div className="story-caption">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={chapter}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.3 }}
            >
              <p className="story-line">{c.lead}<em style={{ color: c.color }}>{c.accent}</em></p>
              <p className="story-sub">{c.sub}</p>
              {playing && (
                <form className="story-play" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
                  <input
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    onFocus={() => { typing.current = true; }}
                    onBlur={() => { typing.current = false; }}
                    maxLength={12}
                    placeholder="type a word…"
                    aria-label="Type a word for the dots to spell"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <div className="story-ideas">
                    {IDEAS.map((w) => <button key={w} type="button" onClick={() => setWord(w)}>{w}</button>)}
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="story-pips" aria-hidden="true">
            {CHAPTERS.map((x, i) => <i key={x.shape} className={i <= chapter ? 'on' : ''} />)}
          </div>
        </div>
        <button type="button" className="story-skip" onClick={(e) => goToSection('projects', e)}>
          {playing ? 'See the work ↓' : 'Skip to work →'}
        </button>
      </div>
    </section>
  );
}

// Reduced motion: the same words as a calm, static list.
function StaticStory() {
  const steps = CHAPTERS.filter((c) => c.shape !== 'word');
  return (
    <section className="story story-static" aria-label="How I make things">
      <ol>
        {steps.map((c, i) => (
          <li key={c.shape}>
            <strong style={{ color: c.color }}>{String(i + 1).padStart(2, '0')}</strong>
            <p className="story-line">{c.lead}<em style={{ color: c.color }}>{c.accent}</em></p>
            <p className="story-sub">{c.sub}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function DotStory() {
  return useReducedMotion() ? <StaticStory /> : <PinnedStory />;
}

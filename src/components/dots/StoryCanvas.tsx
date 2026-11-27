import { useCallback, useEffect, useRef } from 'react';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';
import { codeShape, moonShape, rocketShape, tangleShape, textShape, type Point } from './shapes';
import { CHAPTERS, DEFAULT_WORD, type ShapeName } from './storyChapters';

const CREAM = '#EFE3C8';
const TAU = Math.PI * 2;

interface Particle { x: number; y: number; vx: number; vy: number; seed: number; r: number; }

export default function StoryCanvas({ chapter, word }: { chapter: number; word: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const shapes = useRef<Record<ShapeName, Point[]> | null>(null);
  const wordRef = useRef(word);

  // build the shapes once the display font is ready, so the numbers use the site's typeface
  useEffect(() => {
    let cancelled = false;
    const count = window.innerWidth < 768 ? 650 : 900;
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
      shapes.current.word = textShape(word.trim() || DEFAULT_WORD, window.innerWidth < 768 ? 650 : 900);
    }
  }, [word]);

  // Dot dives into the stage and bursts: every particle starts at the centre
  const burst = useRef(false);
  useEffect(() => {
    const go = () => { burst.current = true; };
    window.addEventListener('dot-burst', go);
    return () => window.removeEventListener('dot-burst', go);
  }, []);

  const draw = useCallback(({ ctx, width, height, time, dt, pointer }: Frame) => {
    ctx.clearRect(0, 0, width, height);
    const set = shapes.current;
    if (!set) return;

    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width / 470, height / 470, 1.35);
    const info = CHAPTERS[chapter];
    const targets = set[info.shape];

    if (!particles.current.length) {
      particles.current = Array.from({ length: set.tangle.length }, () => ({
        x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0,
        seed: Math.random(), r: 1.3 + Math.random() * 1.5,
      }));
    }

    if (burst.current) {
      burst.current = false;
      for (const p of particles.current) {
        const angle = Math.random() * TAU, speed = 6 + Math.random() * 26;
        p.x = cx; p.y = cy;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
      }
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

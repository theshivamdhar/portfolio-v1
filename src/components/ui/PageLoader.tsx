import { useCallback, useEffect, useRef, useState } from 'react';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';

/**
 * The opening, shown on every load and reload. The name gathers out of ink dots, the red
 * full stop drops in, wakes up (that is Dot) and says something, then the sheet lifts.
 * Each reload uses the next entrance and greeting, so two in a row never look the same.
 *
 * Its clock only advances while frames are really being drawn, so it cannot be used up
 * in a background or pre-loaded tab before anyone has seen it.
 */

const SHOW = 3.4;        // seconds of animation actually seen
const SKIP_AFTER = 1.2;  // a tap can skip it, but only once it has been noticed
const DROP_AT = 1.05;
const EYES_AT = 1.55;
const SAY_AT = 1.85;
const TAU = Math.PI * 2;
const STEPS = ['mixing the ink', 'setting the type', 'printing your copy', 'ready.'];
const TAKES = [
  { entrance: 'burst', line: 'hi. i’m dot.' },
  { entrance: 'rain', line: 'oh good, you’re back.' },
  { entrance: 'press', line: 'fresh copy, just for you.' },
] as const;
type Entrance = (typeof TAKES)[number]['entrance'];

/** Moves to the next take on every load; storage is only a nicety. */
function pickTake() {
  try {
    const next = (Number(localStorage.getItem('loader-take') ?? -1) + 1) % TAKES.length;
    localStorage.setItem('loader-take', String(next));
    return TAKES[next];
  } catch {
    return TAKES[Math.floor(Math.random() * TAKES.length)];
  }
}

interface P { x: number; y: number; sx: number; sy: number; delay: number; r: number; red: boolean; }
interface Art { dots: P[]; stop: { x: number; y: number; r: number }; w: number; h: number; }

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

/** Where each dot starts from, and when, for the three entrances. */
function origin(kind: Entrance, x: number, y: number, row: number, w: number, h: number) {
  if (kind === 'rain') return { sx: x + (Math.random() - 0.5) * 30, sy: -20 - Math.random() * h * 0.5, delay: Math.random() * 0.45 + (x / w) * 0.2 };
  if (kind === 'press') return { sx: row % 2 ? w + 60 + Math.random() * 80 : -60 - Math.random() * 80, sy: y, delay: clamp((y - h * 0.3) / (h * 0.4)) * 0.55 };
  const angle = Math.atan2(y - h / 2, x - w / 2) + (Math.random() - 0.5) * 0.9;
  const far = Math.max(w, h) * (0.45 + Math.random() * 0.35);
  return { sx: w / 2 + Math.cos(angle) * far, sy: h / 2 + Math.sin(angle) * far, delay: Math.random() * 0.4 };
}

/** Draws the two-line name off screen and turns the ink into dots. */
function build(width: number, height: number, kind: Entrance): Art | null {
  const cv = document.createElement('canvas');
  cv.width = Math.round(width);
  cv.height = Math.round(height);
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) return null;
  const font = (px: number) => `400 ${px}px "DM Serif Display", Georgia, serif`;
  c.font = font(100);
  const size = Math.min((width * 0.86) / (c.measureText('SHIVAM').width / 100), height * 0.27, 230);
  c.font = font(size);
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#000';
  const first = c.measureText('SHIVAM').width;
  const second = c.measureText('DHAR').width;
  const dot = size * 0.115;
  const left = (width - Math.max(first, second + dot * 3)) / 2;
  const base1 = height / 2 - size * 0.04;
  const base2 = base1 + size * 0.88;
  const step = Math.max(2.7, size / 40);
  // an outline thickens the serif hairlines, which otherwise break into loose dots
  c.strokeStyle = '#000';
  c.lineJoin = 'round';
  c.lineWidth = step * 0.9;
  for (const [word, y] of [['SHIVAM', base1], ['DHAR', base2]] as const) {
    c.fillText(word, left, y);
    c.strokeText(word, left, y);
  }

  const data = c.getImageData(0, 0, cv.width, cv.height).data;
  const aStart = left + c.measureText('DH').width;
  const aEnd = left + c.measureText('DHA').width;
  const dots: P[] = [];
  let row = 0;
  for (let y = 0; y < cv.height; y += step * 0.87, row++) {
    for (let x = (row % 2) * (step / 2); x < cv.width; x += step) {
      if (data[(Math.floor(y) * cv.width + Math.floor(x)) * 4 + 3] < 120) continue;
      dots.push({
        x, y, ...origin(kind, x, y, row, width, height),
        r: step * (0.5 + Math.random() * 0.16),
        red: y > base1 + size * 0.08 && x > aStart && x < aEnd, // the red "A" of the cover
      });
    }
  }
  return { dots, stop: { x: left + second + dot * 1.6, y: base2 - dot, r: dot }, w: width, h: height };
}

interface Clock {
  /** called every drawn frame with seconds shown and where the full stop is */
  (t: number, stop: { x: number; y: number; r: number }): void;
}

function DotName({ entrance, still, onFrame }: { entrance: Entrance; still: boolean; onFrame: Clock }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const art = useRef<Art | null>(null);
  const [ready, setReady] = useState(0);
  const fontReady = useRef(false);
  const started = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    // give the display font a moment, but never keep the visitor waiting for it
    const font = document.fonts.load('400 120px "DM Serif Display"').catch(() => []);
    Promise.race([font, new Promise((r) => setTimeout(r, 500))]).then(() => {
      if (cancelled) return;
      fontReady.current = true;
      art.current = null;
      setReady(1);
    });
    return () => { cancelled = true; };
  }, []);

  const draw = useCallback(({ ctx, width, height, time }: Frame) => {
    ctx.clearRect(0, 0, width, height);
    if (!fontReady.current) return;
    if (!art.current || art.current.w !== width || art.current.h !== height) art.current = build(width, height, entrance);
    const a = art.current;
    if (!a) return;
    if (started.current === null) started.current = time;
    const t = still ? 10 : time - started.current;

    const ink = new Path2D(), red = new Path2D();
    for (const d of a.dots) {
      const p = clamp((t - d.delay) / 0.75);
      if (p === 0) continue;
      const e = easeOut(p);
      // once assembled, a slow wave keeps the letters alive
      const wave = p === 1 && !still ? Math.sin(d.x * 0.03 - t * 6) * 1.1 : 0;
      const x = d.sx + (d.x - d.sx) * e, y = d.sy + (d.y - d.sy) * e + wave;
      const r = d.r * (0.4 + 0.6 * e);
      const path = d.red ? red : ink;
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    }
    ctx.fillStyle = '#14110D'; ctx.fill(ink);
    ctx.fillStyle = '#C92A1C'; ctx.fill(red);

    const { x, y, r } = a.stop;
    const grow = 1 + clamp((t - EYES_AT) / 0.25) * 0.55;
    const R = r * grow;
    const centreY = y - (R - r);
    onFrame(still ? SHOW : t, { x, y: centreY, r: R });

    // the full stop: falls, squashes, bounces twice, then wakes up and looks around
    const fall = (t - DROP_AT) / 0.34;
    if (fall <= 0) return;
    let lift: number, squash = 0;
    if (fall < 1) lift = (1 - fall * fall) * height * 0.42;
    else {
      const after = clamp((t - DROP_AT - 0.34) / 0.45);
      lift = Math.abs(Math.sin(after * Math.PI * 2)) * (1 - after) * r * 3.2;
      squash = Math.max(0, 1 - after * 5) * 0.38;
      // ink splashes where it lands
      if (after < 1) {
        ctx.fillStyle = `rgba(201,42,28,${(1 - after) * 0.8})`;
        for (let i = 0; i < 12; i++) {
          const angle = Math.PI + (i / 11) * Math.PI;
          const reach = r + after * r * 5;
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.55, r * 0.2 * (1 - after), 0, TAU);
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = '#C92A1C';
    ctx.beginPath();
    ctx.ellipse(x, centreY - lift + R * squash, R * (1 + squash), R * (1 - squash), 0, 0, TAU);
    ctx.fill();

    const open = clamp((t - EYES_AT) / 0.18);
    if (open <= 0) return;
    // look left, look right, back to the visitor, blink
    const gaze = t < 1.95 ? 0 : t < 2.3 ? -1 : t < 2.65 ? 1 : 0;
    const blink = t > 2.85 && t < 2.97 ? 0.12 : 1;
    const eyeY = centreY - lift - R * 0.14;
    for (const side of [-1, 1]) {
      const eyeX = x + side * R * 0.39;
      ctx.fillStyle = '#F7F0E2';
      ctx.beginPath(); ctx.ellipse(eyeX, eyeY, R * 0.33, R * 0.33 * open * blink, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#14110D';
      ctx.beginPath(); ctx.ellipse(eyeX + gaze * R * 0.13, eyeY + R * 0.04, R * 0.17, R * 0.17 * open * blink, 0, 0, TAU); ctx.fill();
    }
  }, [entrance, still, onFrame]);

  useCanvasLoop(ref, draw, still, ready);
  return <canvas ref={ref} className="loader-canvas" aria-hidden="true" />;
}

export function PageLoader({ onDone }: { onDone: () => void }) {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [take] = useState(pickTake);
  const bubble = useRef<HTMLParagraphElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const seen = useRef(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);

  const onFrame = useCallback<Clock>((t, stop) => {
    seen.current = t;
    const progress = clamp(t / (SHOW - 0.35));
    if (bar.current) bar.current.style.clipPath = `inset(0 ${(1 - progress) * 100}% 0 0)`;
    if (status.current) status.current.textContent = STEPS[Math.min(STEPS.length - 1, Math.floor(progress * (STEPS.length - 0.01)))];
    const el = bubble.current;
    if (el) {
      // sits just under Dot so it never covers the name, kept inside the screen
      const half = el.offsetWidth / 2;
      el.style.left = `${Math.min(window.innerWidth - half - 12, Math.max(half + 12, stop.x))}px`;
      el.style.top = `${stop.y + stop.r + 16}px`;
      el.style.setProperty('--tail', `${stop.x - Math.min(window.innerWidth - half - 12, Math.max(half + 12, stop.x))}px`);
      el.classList.toggle('show', t > SAY_AT);
    }
    if (!still && t >= SHOW) finish();
  }, [still, finish]);

  useEffect(() => {
    // reduced motion shows one still frame; also a safety net that only counts visible time
    let visibleMs = 0;
    const limit = still ? 900 : 9000;
    const tick = setInterval(() => {
      if (document.visibilityState === 'visible') visibleMs += 100;
      if (visibleMs >= limit) finish();
    }, 100);
    // Only a deliberate tap, Escape or Enter skips. Not any key: holding Ctrl to reload,
    // or leftover scroll momentum, used to dismiss it before it could be seen.
    const skip = () => { if (seen.current >= SKIP_AFTER) finish(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') skip(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', skip);
    return () => {
      clearInterval(tick);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', skip);
    };
  }, [still, finish]);

  return (
    <div className="loader" role="status" aria-label="Loading Shivam Dhar's portfolio">
      <DotName entrance={take.entrance} still={still} onFrame={onFrame} />
      <p ref={bubble} className="loader-bubble" aria-hidden="true">{take.line}</p>
      <div className="loader-top" aria-hidden="true">
        <span>Vol. I · No. 01</span><span>Delhi → The Internet</span>
      </div>
      <div className="loader-bottom" aria-hidden="true">
        <span ref={status}>{STEPS[0]}</span>
        <i ref={bar} />
        <small>tap to skip</small>
      </div>
    </div>
  );
}

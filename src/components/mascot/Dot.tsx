import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';
import { journeyTarget, type Mode } from './journey';

/** "Dot": the red full stop from "DHAR.", come to life. */

const SECTION_LINES: Record<string, string> = {
  about: 'scroll slowly. i’ll do the tricks.',
  experience: 'i’m running the printer.',
  contact: 'go on, press it. he reads everything.',
};
const POKES = ['hey!', 'that tickles.', 'i used to be punctuation.', 'poke me again. i dare you.', 'ok, now go see the work.'];
const HIDDEN_KEY = 'dot-hidden';
const TAU = Math.PI * 2;
const SLEEP_AFTER = 14000;

function readHidden() {
  try { return sessionStorage.getItem(HIDDEN_KEY) === '1'; } catch { return false; }
}

function DotBody({ hopAt, still, look: journey }: {
  hopAt: { current: number };
  still: boolean;
  look: { current: { color: string; face: number; shadow: number } };
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const look = useRef({ x: 0, y: 0 });
  const lastMove = useRef(0);

  useEffect(() => {
    const wake = () => { lastMove.current = performance.now(); };
    wake();
    const events = ['pointermove', 'scroll', 'keydown', 'pointerdown'] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, wake));
  }, []);

  const draw = useCallback(({ ctx, width, height, time, dt, pointer }: Frame) => {
    ctx.clearRect(0, 0, width, height);
    const s = width / 96;
    if (!(s > 0)) return; // the dot grid below steps by s: zero would never end
    const now = performance.now();
    const asleep = !still && now - lastMove.current > SLEEP_AFTER;
    const since = (now - hopAt.current) / 1000;
    const hopping = since < 0.6;
    const hop = hopping ? Math.abs(Math.sin((since / 0.6) * Math.PI * 2)) * (1 - since / 0.6) * 15 : 0;
    const breath = Math.sin(time * (asleep ? 1.4 : 2.6)) * 0.025;
    const cx = 48 * s;
    const cy = (56 - hop) * s;
    const R = 29 * s;

    // shadow
    const { color, face, shadow } = journey.current;
    ctx.fillStyle = `rgba(20,17,13,${0.18 * shadow})`;
    ctx.beginPath();
    ctx.ellipse(cx, 90 * s, (24 - hop * 0.5) * s, 4 * s, 0, 0, TAU);
    ctx.fill();

    // body: a halftone ball with a rippling rim
    const body = new Path2D();
    const gap = 4.6 * s;
    let row = 0;
    for (let y = -R - 6 * s; y <= R + 6 * s; y += gap * 0.87, row++) {
      for (let x = -R - 6 * s + (row % 2) * (gap / 2); x <= R + 6 * s; x += gap) {
        const a = Math.atan2(y, x);
        const rim = R * (1 + 0.045 * Math.sin(a * 5 + time * 2.4));
        const ex = x / (1 - breath), ey = y / (1 + breath);
        const d = Math.hypot(ex, ey);
        if (d > rim) continue;
        const r = gap * (d > rim - gap ? 0.42 : 0.62);
        body.moveTo(cx + x + r, cy + y);
        body.arc(cx + x, cy + y, r, 0, TAU);
      }
    }
    ctx.fillStyle = color;
    ctx.fill(body);

    // eyes follow the pointer
    const rect = ctx.canvas.getBoundingClientRect();
    const px = pointer.x < -9000 ? null : pointer.x + rect.left;
    let tx: number, ty: number;
    if (px !== null) {
      const dx = px - (rect.left + cx), dy = pointer.y + rect.top - (rect.top + cy);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 160);
      tx = (dx / d) * reach; ty = (dy / d) * reach;
    } else {
      tx = Math.sin(time * 0.7) * 0.6; ty = Math.sin(time * 1.1) * 0.25;
    }
    look.current.x += (tx - look.current.x) * Math.min(1, 0.16 * dt);
    look.current.y += (ty - look.current.y) * Math.min(1, 0.16 * dt);

    const blink = !still && time % 4.2 < 0.13;
    ctx.globalAlpha = face; // the full stop has no face until it escapes
    for (const side of [-1, 1]) {
      const ex = cx + side * 11 * s + look.current.x * 2.5 * s;
      const ey = cy - 5 * s + look.current.y * 2.5 * s;
      if (asleep || blink || hopping) {
        ctx.strokeStyle = '#F3ECDE';
        ctx.lineWidth = 2.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (hopping) ctx.arc(ex, ey + 3 * s, 5.5 * s, Math.PI * 1.15, Math.PI * 1.85); // happy
        else { ctx.moveTo(ex - 5 * s, ey); ctx.lineTo(ex + 5 * s, ey); }
        ctx.stroke();
      } else {
        ctx.fillStyle = '#F3ECDE';
        ctx.beginPath(); ctx.arc(ex, ey, 8 * s, 0, TAU); ctx.fill();
        ctx.fillStyle = '#14110D';
        ctx.beginPath(); ctx.arc(ex + look.current.x * 3.2 * s, ey + look.current.y * 3.2 * s, 4 * s, 0, TAU); ctx.fill();
        ctx.fillStyle = '#F3ECDE';
        ctx.beginPath(); ctx.arc(ex + look.current.x * 3.2 * s - 1.4 * s, ey + look.current.y * 3.2 * s - 1.6 * s, 1.3 * s, 0, TAU); ctx.fill();
      }
    }

    ctx.globalAlpha = 1;

    if (asleep && face > 0.9) {
      ctx.fillStyle = color;
      for (let k = 0; k < 3; k++) {
        const f = (time * 0.35 + k / 3) % 1;
        ctx.globalAlpha = 1 - f;
        ctx.beginPath();
        ctx.arc(cx + (20 + f * 16) * s, cy - (28 + f * 22) * s, (1.5 + f * 2.5) * s, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }, [hopAt, still, journey]);

  useCanvasLoop(ref, draw, still);
  return <canvas ref={ref} className="dot-pal-canvas" aria-hidden="true" />;
}

export default function Dot({ section }: { section: string }) {
  const still = useReducedMotion() ?? false;
  const [hidden, setHidden] = useState(readHidden);
  const [line, setLine] = useState('');
  const [mode, setMode] = useState<Mode>(still ? 'corner' : 'home');
  const wrap = useRef<HTMLDivElement>(null);
  const look = useRef({ color: '#C92A1C', face: still ? 1 : 0, shadow: still ? 1 : 0 });
  const hopAt = useRef(-10000);
  const pokes = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const spoken = useRef(new Set<string>());

  const say = useCallback((text: string, ms = 3600) => {
    clearTimeout(timer.current);
    setLine(text);
    timer.current = setTimeout(() => setLine(''), ms);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // one remark per section, only while Dot is resting where its bubble fits
  const resting = mode === 'corner' || mode === 'print';
  useEffect(() => {
    const key = mode === 'landed' ? 'contact' : section;
    if (hidden || (!resting && mode !== 'landed') || spoken.current.has(key) || !SECTION_LINES[key]) return;
    const t = setTimeout(() => { spoken.current.add(key); say(SECTION_LINES[key]); }, 700);
    return () => clearTimeout(t);
  }, [section, hidden, resting, mode, say]);

  // ── the journey: every frame, ease toward wherever the page says Dot should be ──
  useEffect(() => {
    const body = document.body;
    const clear = () => body.classList.remove('dot-journey', 'dot-away', 'dot-landed');
    if (hidden || still) { clear(); return; }

    let frame = 0, last = performance.now(), current: Mode = 'home';
    const pos = { x: -100, y: -100, size: 10, alpha: 0 };
    const tick = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      const t = journeyTarget(current);
      if (t.mode !== current) {
        if (t.mode === 'burst') window.dispatchEvent(new Event('dot-burst'));
        if (current === 'home') { pos.x = t.from?.x ?? t.x; pos.y = t.from?.y ?? t.y; pos.size = t.from?.size ?? t.size; }
        if (t.mode === 'landed' || t.mode === 'burst') hopAt.current = now;
        current = t.mode;
        setMode(t.mode);
        if (t.mode !== 'corner' && t.mode !== 'print' && t.mode !== 'landed') setLine('');
      }
      const k = 1 - Math.pow(1 - t.follow, dt);
      pos.x += (t.x - pos.x) * k;
      pos.y += (t.y - pos.y) * k;
      pos.size += (t.size - pos.size) * k;
      pos.alpha += (t.alpha - pos.alpha) * (1 - Math.pow(0.75, dt));
      look.current.color = t.color;
      look.current.face = t.face;
      look.current.shadow = t.shadow;

      const el = wrap.current;
      if (el) {
        // the canvas is 80px; the body centre sits at (40, 46.7) and is 48px wide
        el.style.transform = `translate3d(${pos.x - 40}px, ${pos.y - 46.7}px, 0) scale(${pos.size / 48})`;
        el.style.opacity = String(current === 'home' ? 0 : pos.alpha);
      }
      body.classList.add('dot-journey');
      body.classList.toggle('dot-away', current !== 'home');
      // "landed": the button fills once Dot has actually arrived
      body.classList.toggle('dot-landed', current === 'landed' && Math.hypot(t.x - pos.x, t.y - pos.y) < 40);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); clear(); };
  }, [hidden, still]);

  const setHiddenSaved = (value: boolean) => {
    setHidden(value);
    try { sessionStorage.setItem(HIDDEN_KEY, value ? '1' : '0'); } catch { /* storage unavailable */ }
  };

  if (hidden) {
    return (
      <button type="button" className="dot-pal-return" onClick={() => setHiddenSaved(false)} aria-label="Bring Dot back" />
    );
  }

  return (
    <>
      <div ref={wrap} className={`dot-pal mode-${still ? 'still' : mode}`}>
        <button
          type="button"
          className="dot-pal-body"
          data-cursor="link"
          tabIndex={resting || still ? 0 : -1}
          aria-label="Poke Dot, the site mascot"
          onClick={() => {
            hopAt.current = performance.now();
            say(POKES[pokes.current++ % POKES.length], 2600);
          }}
        >
          <DotBody hopAt={hopAt} still={still} look={look} />
        </button>
        {(resting || still) && (
          <button type="button" className="dot-pal-close" onClick={() => setHiddenSaved(true)} aria-label="Hide Dot">×</button>
        )}
      </div>
      <AnimatePresence>
        {line && (
          <motion.p
            key={line}
            className={`dot-pal-bubble${mode === 'landed' ? ' over-button' : ''}`}
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.22 }}
          >
            {line}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

import { useEffect, useRef } from 'react';
import { DOT_NAV_EVENT, scrollNow, type DotNavDetail } from '../../lib/navigate';

const COVER = 380;   // ms for the dots to flood the screen
const HOLD = 90;     // ms fully covered, while the page jumps underneath
const REVEAL = 420;  // ms for them to clear
const GAP = 36;
const TAU = Math.PI * 2;

/** A wave of ink dots covers the screen, the page jumps, and the wave clears. */
export default function DotTransition() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    let safety: ReturnType<typeof setTimeout> | undefined;
    let busy = false;

    const finish = () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      canvas.style.display = 'none';
      busy = false;
    };

    const onNav = (event: Event) => {
      const { id, x, y } = (event as CustomEvent<DotNavDetail>).detail;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { scrollNow(id); return; }
      if (busy) return;
      busy = true;

      const w = window.innerWidth, h = window.innerHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.display = 'block';

      const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) || 1;
      const full = GAP * 0.78; // big enough for neighbouring dots to close every gap
      let jumped = false;
      let start = 0;

      const jump = () => { if (!jumped) { jumped = true; scrollNow(id); } };
      // if frames stall (background tab), still arrive and never leave the screen covered
      safety = setTimeout(() => { jump(); finish(); }, COVER + HOLD + REVEAL + 800);

      const tick = (now: number) => {
        if (!start) start = now;
        const t = now - start;
        if (t >= COVER) jump();
        const clearing = t > COVER + HOLD;
        const p = clearing ? (t - COVER - HOLD) / REVEAL : Math.min(1, t / COVER);
        ctx.clearRect(0, 0, w, h);
        const ink = new Path2D(), red = new Path2D();
        let row = 0;
        for (let gy = 0; gy < h + GAP; gy += GAP, row++) {
          for (let gx = (row % 2) * (GAP / 2); gx < w + GAP; gx += GAP) {
            const wave = Math.hypot(gx - x, gy - y) / far; // 0 at the click, 1 at the far corner
            const local = Math.min(1, Math.max(0, (p * 1.6 - wave) / 0.6));
            const size = clearing ? 1 - local : local;
            if (size <= 0.02) continue;
            const target = !clearing && local < 0.55 ? red : ink; // red leading edge
            target.moveTo(gx + full * size, gy);
            target.arc(gx, gy, full * size, 0, TAU);
          }
        }
        ctx.fillStyle = '#C92A1C'; ctx.fill(red);
        ctx.fillStyle = '#14110D'; ctx.fill(ink);
        if (clearing && p >= 1) { finish(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener(DOT_NAV_EVENT, onNav);
    return () => { window.removeEventListener(DOT_NAV_EVENT, onNav); finish(); };
  }, []);

  return <canvas ref={ref} className="dot-transition" aria-hidden="true" />;
}

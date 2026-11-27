import { useCallback, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';

const TONES = {
  paper: { base: '20,17,13', hot: '201,42,28', alpha: 0.16 },
  ink:   { base: '243,236,222', hot: '232,80,58', alpha: 0.17 },
};
const GAP = 24;
const REACH = 170;
const TAU = Math.PI * 2;

/** A living halftone screen: slow waves cross it, and dots swell and turn red near the pointer. */
export default function DotField({ tone = 'paper', color, sticky = false }: {
  tone?: keyof typeof TONES;
  /** hex colour for the dots near the pointer and the wave crests */
  color?: string;
  /** for tall sections: a screen-sized canvas that stays with the viewport */
  sticky?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;

  const draw = useCallback(({ ctx, width, height, time, pointer }: Frame) => {
    const c = TONES[tone];
    ctx.clearRect(0, 0, width, height);
    // dots are grouped by strength so each group needs only one fill call
    const calm = [new Path2D(), new Path2D(), new Path2D()];
    const hot = new Path2D();
    // only compute the rows that are actually on screen (the canvas can be much taller)
    const top = ctx.canvas.getBoundingClientRect().top;
    const first = Math.max(0, Math.floor(-top / GAP)) * GAP + GAP / 2;
    const end = Math.min(height, window.innerHeight - top + GAP);
    for (let y = first; y < end; y += GAP) {
      for (let x = GAP / 2; x < width; x += GAP) {
        const wave = Math.sin(x * 0.011 + y * 0.007 - time * 1.5) * Math.sin(x * 0.004 - y * 0.012 + time * 0.8);
        const level = Math.max(0, wave);
        let near = 0, px = x, py = y;
        if (pointer.inside) {
          const dx = x - pointer.x, dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < REACH) {
            near = (1 - d / REACH) ** 2;
            px += (dx / (d || 1)) * near * 14;
            py += (dy / (d || 1)) * near * 14;
          }
        }
        const radius = 0.7 + level * 2.5 + near * 4;
        const path = near > 0.08 ? hot : calm[Math.min(2, Math.floor(level * 3))];
        path.moveTo(px + radius, py);
        path.arc(px, py, radius, 0, TAU);
      }
    }
    calm.forEach((p, i) => { ctx.fillStyle = `rgba(${c.base},${c.alpha * (0.6 + i * 0.4)})`; ctx.fill(p); });
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = color ?? `rgb(${c.hot})`;
    ctx.fill(hot);
    // with a custom colour, the wave crests are tinted too
    if (color) { ctx.globalAlpha = 0.2; ctx.fill(calm[2]); }
    ctx.globalAlpha = 1;
  }, [tone, color]);

  useCanvasLoop(ref, draw, reduced);
  const canvas = <canvas ref={ref} className={sticky ? 'dot-field-screen' : 'dot-field'} aria-hidden="true" />;
  return sticky ? <div className="dot-field-track">{canvas}</div> : canvas;
}

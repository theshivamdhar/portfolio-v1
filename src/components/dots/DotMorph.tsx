import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanvasLoop, type Frame } from '../../hooks/useCanvasLoop';
import type { Point } from './shapes';

interface P { x: number; y: number; vx: number; vy: number; seed: number; }

interface DotMorphProps {
  /** builds the target points; give it a stable identity (module constant or useCallback) */
  build: () => Point[];
  color: string;
  accent?: string;
  className?: string;
}

const TAU = Math.PI * 2;

/**
 * Dots that gather into a shape, regroup when `build` changes, scatter from the pointer,
 * and burst apart when tapped. The shape is fitted to the canvas.
 */
export default function DotMorph({ build, color, accent = '#C92A1C', className = '' }: DotMorphProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;
  const targets = useRef<{ points: Point[]; w: number; h: number; cx: number; cy: number } | null>(null);
  const dots = useRef<P[]>([]);
  const burst = useRef(false);
  const [ready, setReady] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const make = () => {
      if (cancelled) return;
      const points = build();
      if (!points.length) return;
      const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      targets.current = { points, w: maxX - minX || 1, h: maxY - minY || 1, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
      setReady((n) => n + 1);
    };
    const font = document.fonts.load('400 200px "DM Serif Display"').catch(() => []);
    Promise.race([font, new Promise((r) => setTimeout(r, 1500))]).then(make);
    return () => { cancelled = true; };
  }, [build]);

  const draw = useCallback(({ ctx, width, height, time, dt, pointer }: Frame) => {
    ctx.clearRect(0, 0, width, height);
    const t = targets.current;
    if (!t) return;
    const scale = Math.min((width * 0.92) / t.w, (height * 0.86) / t.h);
    const ox = width / 2 - t.cx * scale, oy = height / 2 - t.cy * scale;
    const radius = Math.max(1.7, Math.min(4.2, 4 * scale));

    while (dots.current.length < t.points.length) {
      dots.current.push({ x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0, seed: Math.random() });
    }
    dots.current.length = t.points.length;

    const main = new Path2D(), second = new Path2D();
    const damping = Math.pow(0.82, dt);
    const explode = burst.current;
    burst.current = false;

    dots.current.forEach((d, i) => {
      const goal = t.points[i];
      let tx = ox + goal.x * scale, ty = oy + goal.y * scale;
      if (reduced) { d.x = tx; d.y = ty; }
      else {
        // a slow ripple travels across the finished shape
        ty += Math.sin(goal.x * 0.025 - time * 2.2) * radius * 0.9;
        tx += Math.cos(time * 1.3 + d.seed * 50) * radius * 0.35;
        const pull = (0.014 + d.seed * 0.018) * dt;
        d.vx += (tx - d.x) * pull;
        d.vy += (ty - d.y) * pull;
        if (explode) { d.vx += (Math.random() - 0.5) * 38; d.vy += (Math.random() - 0.5) * 38; }
        if (pointer.inside) {
          const dx = d.x - pointer.x, dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 90 && dist > 0.1) {
            const push = (1 - dist / 90) * 6 * dt;
            d.vx += (dx / dist) * push;
            d.vy += (dy / dist) * push;
          }
        }
        d.vx *= damping; d.vy *= damping;
        d.x += d.vx * dt; d.y += d.vy * dt;
      }
      const path = d.seed < 0.2 ? second : main;
      const r = radius * (0.65 + d.seed * 0.6);
      path.moveTo(d.x + r, d.y);
      path.arc(d.x, d.y, r, 0, TAU);
    });
    ctx.fillStyle = color; ctx.fill(main);
    ctx.fillStyle = accent; ctx.fill(second);
  }, [color, accent, reduced]);

  // `ready` restarts the single still frame once the points exist (reduced motion)
  useCanvasLoop(ref, draw, reduced, ready);
  return <canvas ref={ref} className={`dot-morph ${className}`} aria-hidden="true" onPointerDown={() => { burst.current = true; }} />;
}

import { useEffect, useRef, type RefObject } from 'react';

export interface Frame {
  ctx: CanvasRenderingContext2D;
  width: number;   // CSS pixels
  height: number;  // CSS pixels
  time: number;    // seconds of animation actually shown
  dt: number;      // frame length relative to 60fps (1 = 16.7ms), capped
  pointer: { x: number; y: number; inside: boolean };
}

/**
 * Runs `draw` every frame on a canvas that fills its CSS box. Handles pixel ratio and
 * resizing, and stops the loop while the canvas is off screen or the tab is hidden.
 * With `still`, draws a single frame (reduced motion).
 */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: (f: Frame) => void,
  still = false,
  /** change this to redraw the still frame once data has arrived */
  version = 0,
) {
  const drawRef = useRef(draw);
  useEffect(() => { drawRef.current = draw; }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0, height = 0, raf = 0, last = 0, time = 0, visible = false;
    let mx = -9999, my = -9999;

    const render = (dt: number) => {
      // a hidden canvas measures 0x0; drawing code sizes its loops from this, so skip it
      if (!width || !height) return;
      const r = canvas.getBoundingClientRect();
      const x = mx - r.left, y = my - r.top;
      drawRef.current({
        ctx, width, height, time, dt,
        pointer: { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height },
      });
    };
    const tick = (now: number) => {
      const ms = last ? Math.min(50, now - last) : 16.7;
      last = now;
      time += ms / 1000;
      render(ms / 16.7);
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = visible && !document.hidden && !still;
      if (run && !raf) { last = 0; raf = requestAnimationFrame(tick); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) render(1);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(canvas);
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const leave = () => { mx = my = -9999; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', sync);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [canvasRef, still, version]);
}

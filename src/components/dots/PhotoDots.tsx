import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Dot { x: number; y: number; sx: number; sy: number; delay: number; color: string; }

const FLY = 1.0;       // seconds each dot travels
const STAGGER = 0.7;   // spread of start times
const FADE = 0.55;     // dots dissolve into the real photograph

/** "50% 14%" / "center top" -> fractions, matching how the browser crops with object-fit: cover */
function anchor(position: string): [number, number] {
  const read = (v: string | undefined) => {
    if (!v) return 0.5;
    if (v.endsWith('%')) return parseFloat(v) / 100;
    return v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 1 : 0.5;
  };
  const [x, y] = position.split(' ');
  return [read(x), read(y)];
}

/**
 * Put next to an <img> inside a position:relative parent. A paper cover hides the photo
 * until it scrolls into view, then thousands of dots coloured from the picture fly in,
 * assemble it and dissolve into the sharp original. Plays once. If anything fails, the
 * cover is removed and the photo is simply there.
 */
export default function PhotoDots({ delay = 0, speed = 1 }: { delay?: number; /** 2 = twice as fast */ speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const img = canvas?.parentElement?.querySelector('img');
    if (!canvas || !ctx || !img || reduced) return;
    let raf = 0;
    let cancelled = false;
    let started = false;

    const play = () => {
      if (cancelled) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = img.offsetWidth, h = img.offsetHeight;
      if (!w || !h || !img.naturalWidth) { setDone(true); return; }
      canvas.style.left = `${img.offsetLeft}px`;
      canvas.style.top = `${img.offsetTop}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cell = Math.max(5, Math.sqrt((w * h) / 4200));
      const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) { setDone(true); return; }
      // sample exactly the part of the picture that is visible on the page
      const style = getComputedStyle(img);
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (style.objectFit === 'cover') {
        const k = Math.max(w / sw, h / sh);
        const [ax, ay] = anchor(style.objectPosition);
        sx = (sw - w / k) * ax; sy = (sh - h / k) * ay; sw = w / k; sh = h / k;
      }
      // an uncropped ("contain") picture only fills part of its box: put the dots there
      let dx = 0, dy = 0, dw = cols, dh = rows;
      if (style.objectFit === 'contain') {
        const k = Math.min(w / sw, h / sh);
        dw = (sw * k) / cell; dh = (sh * k) / cell;
        dx = (cols - dw) / 2; dy = (rows - dh) / 2;
      }
      let data: Uint8ClampedArray;
      try {
        if (style.objectFit === 'cover') octx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
        else octx.drawImage(img, dx, dy, dw, dh);
        data = octx.getImageData(0, 0, cols, rows).data;
      } catch { setDone(true); return; }

      const dots: Dot[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          if (data[i + 3] < 40) continue;
          const angle = Math.random() * Math.PI * 2;
          const far = w * (0.3 + Math.random() * 0.55);
          const x = c * cell + cell / 2, y = r * cell + cell / 2;
          dots.push({
            x, y, sx: x + Math.cos(angle) * far, sy: y + Math.sin(angle) * far,
            delay: Math.random() * STAGGER,
            color: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
          });
        }
      }

      let start = 0;
      const tick = (now: number) => {
        // wait until the full-screen page loader has gone, so the show is not hidden behind it
        if (!start && document.querySelector('[data-page-loader]')) { raf = requestAnimationFrame(tick); return; }
        if (!start) start = now + delay * 1000;
        const t = Math.max(0, (now - start) / 1000) * speed;
        const fade = Math.max(0, (t - STAGGER - FLY) / FADE);
        ctx.clearRect(0, 0, w, h);
        canvas.style.background = 'transparent';
        canvas.style.opacity = String(Math.max(0, 1 - fade));
        ctx.fillStyle = '#e9e1cf';
        ctx.fillRect(0, 0, w, h);
        for (const d of dots) {
          const p = Math.min(1, Math.max(0, (t - d.delay) / FLY));
          if (p === 0) continue;
          const e = 1 - (1 - p) ** 3;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(d.sx + (d.x - d.sx) * e, d.sy + (d.y - d.sy) * e, (cell * (0.55 + 0.62 * e)) / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (fade >= 1) { setDone(true); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      io.disconnect();
      if (img.complete) play();
      else {
        img.addEventListener('load', play, { once: true });
        img.addEventListener('error', () => setDone(true), { once: true });
      }
    }, { threshold: 0.25 });
    io.observe(canvas);

    return () => { cancelled = true; io.disconnect(); cancelAnimationFrame(raf); img.removeEventListener('load', play); };
  }, [reduced, delay, speed]);

  if (reduced || done) return null;
  return <canvas ref={ref} className="photo-dots" aria-hidden="true" />;
}

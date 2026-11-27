import { useEffect, useRef, useState } from 'react';
import { useCursor, type CursorState } from '../../context/cursorState';

/**
 * CustomCursor — Red dot + trailing ring cursor.
 *
 * Cursor states are driven by [data-cursor] HTML attributes on elements.
 * Sections add data-cursor="photo|video|stamp|scan" to their containers.
 * Links/buttons are detected automatically via mouseover.
 * Dark section (Contact) inverts ring to cream.
 */

const POOL_SIZE = 12;
const DOT_INTERVAL_MS = 40;
const DOT_FADE_MS = 600;

const LABELS: Record<CursorState, string | null> = {
  default: null,
  link: null,
  photo: 'HOLD',
  stamp: null,
  video: 'PLAY',
  scan: 'SCAN',
  open: 'OPEN',
};

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [stampMode, setStampMode] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [accent, setAccent] = useState<string | null>(null);

  const ringPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  // Ink dot trail pool
  const dotPoolRef = useRef<HTMLDivElement[]>([]);
  const poolIndexRef = useRef(0);
  const lastDotTimeRef = useRef(0);
  const lastMousePos = useRef({ x: -999, y: -999 });
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cursor context — stable setState ref so useEffect closure is safe
  const { state: cursorState, setState } = useCursor();
  const setStateRef = useRef(setState);
  useEffect(() => { setStateRef.current = setState; }, [setState]);
  const isDarkRef = useRef(false);
  const contactElRef = useRef<Element | null>(null);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch) return;

    // Cache Contact section element for dark detection
    contactElRef.current = document.querySelector('[data-section="contact"]');

    // ─── Create dot pool ───
    if (!isReducedMotion) {
      const pool: HTMLDivElement[] = [];
      for (let i = 0; i < POOL_SIZE; i++) {
        const d = document.createElement('div');
        d.className = 'ink-dot';
        d.style.cssText = `
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 99997;
          opacity: 0;
          transform: translate(-50%, -50%);
          background: var(--red, #C92A1C);
          will-change: opacity, transform;
        `;
        document.body.appendChild(d);
        pool.push(d);
      }
      dotPoolRef.current = pool;
    }

    let mouseX = 0, mouseY = 0;

    const spawnDot = (x: number, y: number) => {
      if (isReducedMotion) return;
      const now = performance.now();
      if (now - lastDotTimeRef.current < DOT_INTERVAL_MS) return;
      lastDotTimeRef.current = now;

      const dot = dotPoolRef.current[poolIndexRef.current % POOL_SIZE];
      if (!dot) return;
      poolIndexRef.current++;

      const size = 2 + Math.random() * 2;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.opacity = '0.6';
      dot.style.animation = 'none';
      void dot.offsetWidth;
      dot.style.animation = `inkDotFade ${DOT_FADE_MS}ms ease-out forwards`;
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.left = mouseX + 'px';
        dotRef.current.style.top = mouseY + 'px';
      }

      // Dark section detection — check if cursor is within Contact bounds
      if (contactElRef.current) {
        const rect = contactElRef.current.getBoundingClientRect();
        const nowDark = mouseY >= rect.top && mouseY <= rect.bottom &&
                        mouseX >= rect.left && mouseX <= rect.right;
        if (nowDark !== isDarkRef.current) {
          isDarkRef.current = nowDark;
          setIsDark(nowDark);
        }
      }

      // Spawn trail dot
      const dx = mouseX - lastMousePos.current.x;
      const dy = mouseY - lastMousePos.current.y;
      if (Math.sqrt(dx * dx + dy * dy) > 2) {
        lastMousePos.current = { x: mouseX, y: mouseY };
        spawnDot(mouseX, mouseY);
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        idleTimerRef.current = setTimeout(() => {}, 150);
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const tick = () => {
      ringPos.current.x = lerp(ringPos.current.x, mouseX, 0.12);
      ringPos.current.y = lerp(ringPos.current.y, mouseY, 0.12);
      if (ringRef.current) {
        ringRef.current.style.left = ringPos.current.x + 'px';
        ringRef.current.style.top = ringPos.current.y + 'px';
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    // Cursor state from data-cursor attributes + link detection
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element;
      const cursorEl = t?.closest('[data-cursor]');
      const isLink = !!(t?.closest('a, button, [role="button"], .scrap-item, .proj-link'));
      const newState: CursorState =
        (cursorEl?.getAttribute('data-cursor') as CursorState) ||
        (isLink ? 'link' : 'default');
      setStateRef.current(newState);
      setAccent(cursorEl?.getAttribute('data-accent') ?? null);
    };

    // Watch for body stamp-cursor class (easter egg)
    const observer = new MutationObserver(() => {
      setStampMode(document.body.classList.contains('cursor-stamp'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      dotPoolRef.current.forEach(d => d.parentNode?.removeChild(d));
    };
  }, []);

  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return null;

  const label = LABELS[cursorState];
  const darkCls = isDark ? ' cursor-dark' : '';
  const stampCls = stampMode ? ' stamp-mode' : '';

  return (
    <>
      <div
        ref={dotRef}
        className={`custom-cursor-dot state-${cursorState}${darkCls}${stampCls}`}
      />
      <div
        ref={ringRef}
        className={`custom-cursor-ring state-${cursorState}${darkCls}${stampCls}`}
        style={accent ? ({ ['--cursor-accent' as string]: accent } as React.CSSProperties) : undefined}
      >
        {label && <span className="cursor-label">{label}</span>}
      </div>
    </>
  );
}

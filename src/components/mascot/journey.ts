/** Where the escaped full stop should be, worked out from what is on screen right now. */

export type Mode = 'home' | 'escape' | 'ride' | 'burst' | 'corner' | 'print' | 'landed';

export interface Target {
  mode: Mode;
  x: number; y: number;      // centre of Dot's body, in screen pixels
  size: number;              // body diameter
  alpha: number;
  follow: number;            // 0..1, how tightly Dot sticks to the target each frame
  color: string;
  face: number;              // 0 = a plain full stop, 1 = eyes open
  shadow: number;
  from?: { x: number; y: number; size: number };
}

const RED = '#C92A1C';
const ESCAPE_AT = 6; // px of scroll before the full stop breaks loose

const rect = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

let glyph: { key: string; size: number; dx: number; ascent: number; fontAscent: number; fontHeight: number; line: number } | null = null;

/** The on-screen circle of the "." in the name: measured from the font, not guessed. */
export function periodCircle() {
  const el = document.querySelector<HTMLElement>('.cover .period-letter-wrap > .letter');
  if (!el) return null;
  const box = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const key = `${style.fontSize}|${document.fonts.status}`;
  if (!glyph || glyph.key !== key) {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return null;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = ctx.measureText('.');
    const width = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
    glyph = {
      key,
      size: width,
      dx: width / 2 - m.actualBoundingBoxLeft,
      ascent: m.actualBoundingBoxAscent,
      fontAscent: m.fontBoundingBoxAscent,
      fontHeight: m.fontBoundingBoxAscent + m.fontBoundingBoxDescent,
      line: parseFloat(style.lineHeight) || parseFloat(style.fontSize),
    };
  }
  const baseline = box.top + (glyph.line - glyph.fontHeight) / 2 + glyph.fontAscent;
  return { x: box.left + glyph.dx, y: baseline - glyph.ascent + glyph.size / 2, size: glyph.size };
}

export function journeyTarget(previous: Mode): Target {
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const phone = W < 768;
  const rest = phone ? 40 : 48;
  const corner = { x: W - (phone ? 34 : 54), y: H - (phone ? 36 : 54) };
  const base = { alpha: 1, color: RED, face: 1, shadow: 1 };

  // 1. still the full stop
  const home = periodCircle();
  if (window.scrollY <= ESCAPE_AT && home) {
    return { ...base, mode: 'home', ...home, follow: 1, face: 0, shadow: 0 };
  }

  // 6. land on "Let's talk"
  const talk = rect('[data-talk]');
  if (talk && talk.top < H * 0.82 && talk.bottom > H * 0.12) {
    return { ...base, mode: 'landed', x: talk.left + (phone ? 34 : 74), y: talk.top + talk.height / 2, size: previous === 'landed' ? (phone ? 38 : 72) : rest, follow: 0.16, shadow: 0 };
  }

  // 3. burst into the story's dots when the first About sheet is front and centre
  const stage = rect('.story-player .sp-stage');
  if (stage) {
    const midY = stage.top + stage.height / 2;
    const cover = rect('.about.stacked .paper-page.second');
    const covered = cover ? cover.top < midY : false;
    if (!covered && midY > H * 0.18 && midY < H * 0.82) {
      return { ...base, mode: 'burst', x: stage.left + stage.width / 2, y: midY, size: previous === 'burst' ? 90 : rest, alpha: previous === 'burst' ? 0 : 1, follow: 0.14, shadow: 0 };
    }
  }

  // 2. ride the Work progress line, in the current project's colour
  const showEl = document.querySelector<HTMLElement>('[data-showcase]');
  const show = showEl?.getBoundingClientRect();
  const rule = rect('[data-rule]');
  if (show && rule && show.top <= 2 && show.bottom >= H - 2) {
    // the phone layout reports its sideways progress itself (reading doesn't move Dot)
    const progress = showEl?.dataset.progress !== undefined
      ? Number(showEl.dataset.progress)
      : clamp(-show.top / Math.max(1, show.height - H), 0, 1);
    const panels = document.querySelectorAll<HTMLElement>('[data-panel]');
    const panel = panels[Math.round(progress * (panels.length - 1))];
    const size = W < 768 ? 20 : 24;
    return {
      ...base, mode: 'ride',
      x: clamp(rule.left + rule.width * progress, size, W - size), y: rule.top - size / 2 + 2,
      size, follow: 0.32, shadow: 0, color: panel?.style.getPropertyValue('--accent') || RED,
    };
  }

  // 4. lead the receipt printer
  const paper = rect('[data-receipt]');
  if (paper && paper.top < H * 0.7 && paper.bottom > H * 0.3) {
    const y = clamp(Math.min(H * 0.86, paper.bottom) - 14, 110, H - 40);
    return { ...base, mode: 'print', x: Math.min(W - 30, paper.right + (phone ? 4 : 46)), y, size: phone ? 28 : 40, follow: 0.2, shadow: 0 };
  }

  // 1b. the escape itself: tied to the scroll, with two shrinking bounces
  const run = H * 0.55;
  if (home && window.scrollY < run) {
    const t = clamp((window.scrollY - ESCAPE_AT) / (run - ESCAPE_AT), 0, 1);
    const hop = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * H * 0.16;
    const startY = home.y + window.scrollY; // where the period sat before the page moved
    return {
      ...base, mode: 'escape',
      x: home.x + (corner.x - home.x) * smooth(t),
      y: startY + (corner.y - startY) * smooth(t) - hop,
      size: home.size + (rest - home.size) * smooth(t),
      follow: 0.45, face: clamp((t - 0.12) * 4, 0, 1), shadow: t,
      from: home,
    };
  }

  // otherwise: keep the visitor company in the corner
  return { ...base, mode: 'corner', ...corner, size: rest, follow: 0.12 };
}

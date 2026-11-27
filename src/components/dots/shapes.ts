export interface Point { x: number; y: number; }

const SIZE = 440; // shapes are drawn in a square this size, then centred on screen

/** Draws something in black on a hidden canvas and returns evenly spaced points inside the ink. */
function sample(paint: (c: CanvasRenderingContext2D) => void, count: number): Point[] {
  const cv = document.createElement('canvas');
  cv.width = cv.height = SIZE;
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) return [];
  c.fillStyle = c.strokeStyle = '#000';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineCap = c.lineJoin = 'round';
  paint(c);
  const data = c.getImageData(0, 0, SIZE, SIZE).data;

  let step = 14;
  let found: Point[] = [];
  // tighten the lattice until the shape holds about `count` points
  for (; step >= 3; step -= 0.5) {
    found = [];
    let row = 0;
    for (let y = step / 2; y < SIZE; y += step, row++) {
      for (let x = step / 2 + (row % 2) * (step / 2); x < SIZE; x += step) {
        if (data[(Math.floor(y) * SIZE + Math.floor(x)) * 4 + 3] > 128) {
          found.push({ x: x - SIZE / 2, y: y - SIZE / 2 });
        }
      }
    }
    if (found.length >= count) break;
  }
  // shuffle so that morphing between shapes mixes the dots instead of sliding in rows
  for (let i = found.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [found[i], found[j]] = [found[j], found[i]];
  }
  return found.slice(0, count);
}

export function textShape(text: string, count: number, italic = false): Point[] {
  return sample((c) => {
    const font = (px: number) => `${italic ? 'italic ' : ''}400 ${px}px "DM Serif Display", Georgia, serif`;
    c.font = font(200);
    const px = Math.min(300, (200 * (SIZE - 20)) / c.measureText(text).width);
    c.font = font(px);
    c.fillText(text, SIZE / 2, SIZE / 2);
  }, count);
}

type Ctx = CanvasRenderingContext2D;
const path = (c: Ctx, pts: number[][]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
};

/** A knotted scribble: the thing that is annoying me. */
export function tangleShape(count: number): Point[] {
  return sample((c) => {
    const m = SIZE / 2;
    c.lineWidth = 11;
    const pts: number[][] = [];
    for (let t = 0; t <= Math.PI * 2; t += 0.01) {
      const wobble = 1 + 0.22 * Math.sin(t * 11);
      pts.push([m + Math.sin(t * 3 + 0.5) * 165 * wobble * 0.9, m + Math.sin(t * 5) * 140 * wobble * 0.9]);
    }
    path(c, pts);
    c.stroke();
  }, count);
}

/** A crescent moon with a few stars: 2 a.m. */
export function moonShape(count: number): Point[] {
  return sample((c) => {
    c.beginPath(); c.arc(205, 230, 165, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(290, 175, 145, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over';
    const star = (x: number, y: number, r: number) => {
      path(c, Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const d = i % 2 ? r * 0.32 : r;
        return [x + Math.cos(a) * d, y + Math.sin(a) * d];
      }));
      c.fill();
    };
    star(330, 120, 46); star(392, 232, 28); star(296, 238, 22);
  }, count);
}

/** A rocket: shipped. */
export function rocketShape(count: number): Point[] {
  return sample((c) => {
    c.beginPath();
    c.moveTo(220, 18);
    c.bezierCurveTo(320, 95, 318, 225, 282, 322);
    c.lineTo(158, 322);
    c.bezierCurveTo(122, 225, 120, 95, 220, 18);
    c.fill();
    path(c, [[160, 218], [86, 330], [86, 372], [166, 322]]); c.fill();
    path(c, [[280, 218], [354, 330], [354, 372], [274, 322]]); c.fill();
    path(c, [[180, 334], [260, 334], [244, 368], [196, 368]]); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(220, 158, 38, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over';
  }, count);
}

export function codeShape(count: number): Point[] {
  return sample((c) => {
    c.lineWidth = 40;
    const line = (pts: number[][]) => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    };
    line([[130, 125], [40, 220], [130, 315]]);
    line([[310, 125], [400, 220], [310, 315]]);
    line([[255, 100], [185, 340]]);
  }, count);
}

/** Work history. */
export function briefcaseShape(count: number): Point[] {
  return sample((c) => {
    c.lineWidth = 26;
    path(c, [[160, 140], [160, 92], [280, 92], [280, 140]]); c.stroke();
    c.fillRect(46, 140, 348, 232);
    c.clearRect(46, 232, 348, 18);
    c.fillRect(190, 214, 60, 54);
  }, count);
}

/** Education. */
export function capShape(count: number): Point[] {
  return sample((c) => {
    path(c, [[220, 78], [420, 166], [220, 254], [20, 166]]); c.fill();
    path(c, [[112, 228], [220, 278], [328, 228], [328, 322], [220, 372], [112, 322]]); c.fill();
    c.lineWidth = 16;
    path(c, [[376, 186], [376, 310]]); c.stroke();
    c.beginPath(); c.arc(376, 330, 24, 0, Math.PI * 2); c.fill();
  }, count);
}

/** Hospitality: coffee, the real kind. */
export function cupShape(count: number): Point[] {
  return sample((c) => {
    path(c, [[90, 180], [300, 180], [280, 370], [110, 370]]); c.fill();
    c.lineWidth = 28;
    c.beginPath(); c.arc(305, 255, 55, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.lineWidth = 17;
    for (const x of [135, 195, 255]) {
      c.beginPath(); c.moveTo(x, 145);
      c.bezierCurveTo(x - 38, 112, x + 38, 92, x, 52);
      c.stroke();
    }
  }, count);
}

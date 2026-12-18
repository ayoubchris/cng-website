/**
 * "Current": the drawing kit. Everything is made of fine lines of light in three colours
 * (gensets amber, solar gold, storage teal). Used by the page-long cable (Flow) and the Built to evolve scene.
 */
export type RGB = [number, number, number];
export const COL: RGB[] = [[255, 138, 31], [255, 210, 63], [31, 224, 192]];
/** Overlapping light adds up; the genset ribbon starts redder so it stays amber and never reads as solar gold. */
export const RIBBON: RGB[] = [[255, 104, 22], COL[1], COL[2]];
export const WHITE: RGB = [255, 255, 255];
export const DEEP = '#070c20';

export const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const bez = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
export const dbez = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c); };

type Shape = 'head' | 'saw' | 'flat' | 'gable' | 'dome' | 'step';
export type Building = { k: number; a: number; b: number; h: number; t: Shape };
export type Box = { x: number; y: number; w: number; h: number };
export type Sky = Box & { band: number };
export type Strand = { s: Building; x: number; h: number; u: number; r: number };
type G = CanvasRenderingContext2D;

/** The site: every building belongs to the source that made room for it. */
export const SITE: Building[] = [
  { k: 0, a: 0, b: 0.16, h: 0.9, t: 'head' }, { k: 0, a: 0.17, b: 0.36, h: 0.4, t: 'saw' },
  { k: 1, a: 0.37, b: 0.48, h: 0.58, t: 'flat' }, { k: 1, a: 0.49, b: 0.63, h: 0.32, t: 'gable' },
  { k: 2, a: 0.64, b: 0.7, h: 0.62, t: 'dome' }, { k: 2, a: 0.705, b: 0.765, h: 0.62, t: 'dome' },
  { k: 2, a: 0.775, b: 0.885, h: 0.8, t: 'flat' }, { k: 1, a: 0.895, b: 0.995, h: 0.46, t: 'step' }
];

/** Roofline height at f (0..1 across the building). */
export const roof = (s: { t: Shape; h: number }, f: number) => {
  if (s.t === 'saw') return s.h * (0.66 + 0.34 * (1 - ((f * 3) % 1)));
  if (s.t === 'dome') return s.h * (0.84 + 0.16 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)));
  if (s.t === 'gable') return s.h * (0.7 + 0.3 * (1 - Math.abs(2 * f - 1)));
  if (s.t === 'step') return s.h * (f < 0.45 ? 0.72 : 1);
  if (s.t === 'head') return s.h * (f < 0.2 ? 0.2 + 3.3 * f : f < 0.48 ? 0.86 : 0.86 - (f - 0.48) * 1.5);
  return s.h;
};

/** Every strand of light ends as one upright line of one building. */
export const strands: Strand[][] = [[], [], []];
SITE.forEach(s => {
  const n = Math.round((s.b - s.a) / 0.005);
  for (let i = 0; i <= n; i++) strands[s.k].push({ s, x: lerp(s.a, s.b, i / n), h: roof(s, Math.min(i / n, 0.9999)), u: 0, r: ((i * 37 + s.a * 1000) % 23) / 23 });
});
strands.forEach(l => l.forEach((q, i) => { q.u = (i / (l.length - 1)) * 2 - 1; }));

/* ---------- strokes ---------- */
export const line = (g: G, ...pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const face = (g: G, pts: number[][], fill: string) => {
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.globalCompositeOperation = 'source-over'; g.fillStyle = DEEP; g.fill(); g.fillStyle = fill; g.fill();
  g.globalCompositeOperation = 'lighter'; g.stroke();
};
export const halo = (g: G, x: number, y: number, r: number, c: RGB, a: number) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0));
  g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
};
/** A container seen from slightly above. */
const box = (g: G, o: Box, c: RGB, z: number) => {
  const dx = -o.h * 0.22, dy = -o.h * 0.3, { x, y, w, h } = o;
  g.lineWidth = Math.max(1.1, 2 * z); g.lineJoin = 'round'; g.strokeStyle = rgba(mix(c, WHITE, 0.25), 0.95);
  face(g, [[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]], rgba(c, 0.2));
  face(g, [[x, y], [x + dx, y + dy], [x + dx, y + h + dy], [x, y + h]], rgba(c, 0.08));
  face(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], rgba(c, 0.12));
  return [dx, dy];
};

/* ---------- the three machines ---------- */
export function genset(g: G, o: Box, t: number, z: number, louvres = 15) {
  const c = COL[0], { x, y, w, h } = o;
  halo(g, x + w * 0.5, y + h * 0.5, w * 0.95, c, 0.2);
  const [dx, dy] = box(g, o, c, z);
  g.lineWidth = Math.max(1, 1.5 * z);
  [0.5, 0.68, 0.86].forEach((f, i) => { // cooling fans on the roof
    const cx = x + w * f + dx / 2, cy = y + dy / 2, rx = w * 0.07, ry = h * 0.085;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
    for (let b = 0; b < 3; b++) { const a = t * 0.9 + b * 2.094 + i; line(g, [cx, cy], [cx + Math.cos(a) * rx * 0.85, cy + Math.sin(a) * ry * 0.85]); }
  });
  const ex = x + w * 0.16 + dx / 2, ey = y + dy / 2; // exhaust
  line(g, [ex - w * 0.022, ey], [ex - w * 0.022, ey - h * 0.4]); line(g, [ex + w * 0.022, ey], [ex + w * 0.022, ey - h * 0.4]);
  g.beginPath(); g.ellipse(ex, ey - h * 0.4, w * 0.022, h * 0.02, 0, 0, 7); g.stroke();
  [0.2, 0.38].forEach(f => line(g, [x + w * f, y + h * 0.08], [x + w * f, y + h * 0.92])); // doors, control panel
  g.strokeRect(x + w * 0.05, y + h * 0.2, w * 0.1, h * 0.26);
  g.fillStyle = rgba(mix(c, WHITE, 0.4), 0.85); g.fillRect(x + w * 0.065, y + h * 0.245, w * 0.07, h * 0.07);
  g.lineWidth = Math.max(0.8, 1.3 * z); g.strokeStyle = rgba(c, 0.8);
  for (let i = 0; i < louvres; i++) { const ly = y + h * lerp(0.1, 0.9, i / (louvres - 1)); line(g, [x + w * 0.44, ly], [x + w, ly]); }
  [0.23, 0.41].forEach(f => line(g, [x + w * f, y + h * 0.46], [x + w * f, y + h * 0.6]));
}

/** Solar table. The box is the panel's outline: its bottom edge is where the ribbon leaves. */
export function panel(g: G, o: Box, sun: { x: number; y: number; r: number }, t: number, z: number) {
  const c = COL[1], cx = o.x + o.w / 2, by = o.y + o.h;
  halo(g, sun.x, sun.y, sun.r * 4.4, c, 0.42);
  g.strokeStyle = rgba(mix(c, WHITE, 0.2), 0.95); g.lineWidth = Math.max(1.1, 2 * z); g.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + t * 0.05, r1 = sun.r * (i % 2 ? 1.62 : 1.95);
    line(g, [sun.x + Math.cos(a) * sun.r * 1.28, sun.y + Math.sin(a) * sun.r * 1.28], [sun.x + Math.cos(a) * r1, sun.y + Math.sin(a) * r1]);
  }
  g.fillStyle = rgba(mix(c, WHITE, 0.3), 1); g.beginPath(); g.arc(sun.x, sun.y, sun.r, 0, 7); g.fill();
  const X = (f: number, v: number) => lerp(o.x, o.x + o.w, f) + (1 - v) * (o.w * 0.1 + (0.5 - f) * o.w * 0.2), Y = (v: number) => by - o.h * (1 - v);
  halo(g, cx, by - o.h / 2, o.w * 0.8, c, 0.14);
  face(g, [[X(0, 0), Y(0)], [X(1, 0), Y(0)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]], rgba(c, 0.17));
  g.lineWidth = Math.max(1, 1.6 * z);
  for (let i = 1; i < 6; i++) line(g, [X(i / 6, 0), Y(0)], [X(i / 6, 1), Y(1)]);
  [0.31, 0.64].forEach(v => line(g, [X(0, v), Y(v)], [X(1, v), Y(v)]));
}

/** Battery container with four cabinets that fill up as p runs from 0 to 1. */
export function battery(g: G, o: Box, p: number, z: number) {
  const c = COL[2], { x, y, w, h } = o, n = 4, pad = w * 0.05, cw = (w - pad * (n + 1)) / n;
  halo(g, x + w * 0.5, y + h * 0.5, w * 0.95, c, 0.2); box(g, o, c, z);
  for (let i = 0; i < n; i++) {
    const cx = x + pad + i * (cw + pad);
    g.lineWidth = Math.max(1, 1.5 * z); g.strokeRect(cx, y + h * 0.18, cw, h * 0.68);
    g.fillStyle = rgba(c, 0.95); g.fillRect(cx + cw * 0.32, y + h * 0.11, cw * 0.36, h * 0.07);
    for (let j = 0; j < 4; j++) { const on = smooth((p - 0.12 - (i * 4 + j) * 0.03) / 0.12); g.fillStyle = rgba(c, 0.12 + 0.78 * on); g.fillRect(cx + cw * 0.14, y + h * (0.72 - j * 0.16), cw * 0.72, h * 0.105); }
  }
}

/* ---------- the site ---------- */
const rise = (x: number, p: number) => smooth((p - 0.62 - x * 0.14) / 0.24);
export const bandY = (sky: Sky, q: Strand, z: number) => sky.y + 8 * z + q.x * sky.band;

/**
 * End the stroke here and carry on from the same spot. A long line that runs both across and down costs the graphics chip
 * its whole bounding box, so strands are drawn in short pieces (with butt ends and added light, the joints don't show).
 */
export const PIECE = 6;
export const cut = (g: G, x: number, y: number) => { g.stroke(); g.beginPath(); g.moveTo(x, y); };

/** Carry a strand on from the end of its ribbon: along the ground, round the corner and up into its building. */
export function runUp(g: G, sky: Sky, q: Strand, p: number, z: number) {
  const by = bandY(sky, q, z), tx = sky.x + q.x * sky.w, r = Math.min(Math.max(5, 13 * z), q.x * sky.w), front = (p - 0.56) / 0.24;
  if (front <= 0) return;
  const fx = sky.x + clamp(front) * sky.w;
  if (fx < tx - r) { g.lineTo(fx, by); return; }
  g.lineTo(tx - r, by); cut(g, tx - r, by); g.quadraticCurveTo(tx, by, tx, by - r); g.lineTo(tx, sky.y - q.h * sky.h * rise(q.x, p));
}

export function buildings(g: G, sky: Sky, prog: number[], t: number, z: number) {
  SITE.forEach(s => {
    const c = mix(COL[s.k], WHITE, 0.3), gr = rise((s.a + s.b) / 2, prog[s.k]);
    if (gr < 0.01) return;
    const X = (f: number) => sky.x + lerp(s.a, s.b, f) * sky.w, Y = (h: number) => sky.y - h * sky.h * gr, x0 = X(0), x1 = X(1);
    g.strokeStyle = rgba(c, 0.95 * gr); g.lineWidth = Math.max(1.2, 2.2 * z); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x0, sky.y);
    for (let i = 0; i <= 60; i++) { const f = Math.min(i / 60, 0.9999); g.lineTo(X(f), Y(roof(s, f))); }
    g.lineTo(x1, sky.y); g.stroke();
    if (s.t === 'head') { // mine headframe: winding wheel and bracing
      const r = Math.min((x1 - x0) * 0.21, sky.h * 0.06), cx = X(0.34), cy = Y(s.h * 0.86) - r * 1.05;
      g.fillStyle = DEEP; g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; g.stroke();
      for (let i = 0; i < 3; i++) { const a = t * 0.25 + (i * Math.PI) / 3; line(g, [cx - Math.cos(a) * r, cy - Math.sin(a) * r], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      for (let i = 0; i < 5; i++) { const a = Y(s.h * (0.04 + i * 0.16)), b = Y(s.h * (0.2 + i * 0.16)); line(g, [X(0.2), a], [X(0.48), b]); line(g, [X(0.48), a], [X(0.2), b]); line(g, [X(0.2), b], [X(0.48), b]); }
    }
    if (s.t === 'flat' || s.t === 'step') { // lit windows
      const cols = Math.max(4, Math.round((x1 - x0) / 22)), pitch = (x1 - x0) / cols, ww = pitch * 0.5, rows = Math.floor((s.h * sky.h * (s.t === 'step' ? 0.72 : 1)) / (pitch * 1.25)) - 1;
      g.globalCompositeOperation = 'source-over';
      for (const light of [false, true]) { // all the dark openings, then all the lights: one colour at a time is quicker to draw
        g.fillStyle = light ? rgba(mix(COL[s.k], WHITE, 0.72), 0.95 * gr) : DEEP; const m = light ? 0 : 1.5;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          if (light && ((i * 7 + j * 5 + s.a * 100) | 0) % 4 === 0) continue;
          g.fillRect(x0 + pitch * (i + 0.5) - ww / 2 - m, sky.y - (j + 1.1) * pitch * 1.25 * gr - ww * 0.6 - m, ww + m * 2, ww * 1.15 + m * 2);
        }
      }
      g.globalCompositeOperation = 'lighter';
    }
  });
}

/** Light the site throws into the sky behind it. */
export function skyGlow(g: G, sky: Sky, prog: number[]) {
  const lit = prog.map(p => smooth((p - 0.62) / 0.38));
  halo(g, sky.x + sky.w * 0.5, sky.y - sky.h * 0.25, sky.w * 0.95, mix(COL[0], COL[1], lit[1] * 0.6), 0.1 * lit[0] + 0.05 * lit[1] + 0.05 * lit[2]);
}

/** A small light travelling along a strand. */
export function spark(g: G, x: number, y: number, r: number, c: RGB, a: number) {
  halo(g, x, y, r, mix(c, WHITE, 0.4), 0.95 * a); g.fillStyle = rgba(WHITE, a); g.beginPath(); g.arc(x, y, r * 0.17, 0, 7); g.fill();
}

/**
 * How often the ribbons are redrawn (ms between drawings). Every strand is drawn again each time, so this is what the
 * page costs to run: full rate only while something is being drawn in; after that the slow drift needs few drawings.
 * The travelling lights are the one quick thing left, so they sit on a small layer of their own (sparkLayer).
 */
export const PACE = { draw: 14, rest: 83, sparks: 30 };

/** A canvas that only holds the travelling lights: it wipes just the spots it drew last time. */
export function sparkLayer(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!; let old: number[][] = [];
  return {
    size(w: number, h: number) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; old = []; } },
    start(d: number, top = 0) { for (const r of old) g.clearRect(r[0], r[1], r[2], r[3]); old = []; g.setTransform(d, 0, 0, d, 0, -top * d); g.globalCompositeOperation = 'lighter'; },
    dot(x: number, y: number, r: number, c: RGB, a: number) { spark(g, x, y, r, c, a); old.push([x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4]); },
  };
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

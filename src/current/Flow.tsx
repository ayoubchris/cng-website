import { useEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COL, PACE, PIECE, RIBBON, battery, bandY, bez, buildings, clamp, cut, dbez, genset, lerp, panel, reducedMotion, rgba, runUp, skyGlow, smooth, sparkLayer, strands, type Box, type Sky } from './kit';

/**
 * The page's power cable. Three ribbons of light (gensets, solar, storage) leave the machines in the hero
 * and run down the page; scrolling pulls the power along, and each part of the page switches on as it arrives.
 *
 * Markup it reads (positions come from CSS, so each breakpoint can route the cable its own way):
 *   [data-machine="0|1|2"]  the hero's genset, solar table and battery (the ribbons start under them)
 *   [data-flow="a"|"b"]     waypoints, in page order; the element's centre is the point, its width the ribbon's width.
 *                           data-dir says which way the ribbon runs through it: v (down, the default), h (across)
 *                           or c (arrives from above, leaves sideways)
 *   [data-flow="a-end"]     where cable A plugs in (from the left, horizontally)
 *   [data-plug-l|-r="x,y"]  on a drawing: the spot (fractions of its box) where a cable from its left or right plugs in
 *   [data-flow="b-start"]   where cable B picks the power up again (under the Built to evolve site)
 *   [data-finale]           the box cable B draws the finished site into
 *   [data-tap="0,1"]        a card the cable reaches with a short branch of those colours: it ends on the card's
 *                           drawing, or on the rule above its text. Also gets .is-on, like data-power
 *   [data-out]              on a data-tap: its equipment makes power, so the branch starts at the drawing and runs down into
 *                           the cable, with lights travelling out along it
 *   [data-power]            switches on (.is-on) once about 15% of it is on screen, wherever the cable is
 * Reduced motion: everything is drawn and switched on from the start, and nothing moves.
 */
type Dir = 'v' | 'h' | 'c';
type Pt = { x: number; y: number; w: number; d?: Dir };
type Seg = { p: number[]; q: number[]; w0: number; w1: number };
type Track = { x: Float32Array; y: Float32Array; tx: Float32Array; ty: Float32Array; w: Float32Array; s: Float32Array; n: number };
type Path = { tracks: Track[]; start: number[]; S: number; kind: 'a' | 'b'; half: number[]; sky?: Sky; front: number; target: number };
type Tap = { el: HTMLElement; path: Path; i0: number; ks: number[]; ex: number; ty: number; dir: number; spread: number; t: number; out: boolean };

const vseg = (a: Pt, b: Pt): Seg => { const dy = b.y - a.y; return { p: [a.x, a.x, b.x, b.x], q: [a.y, a.y + dy * 0.5, b.y - dy * 0.5, b.y], w0: a.w, w1: b.w }; };
/** From one waypoint to the next. Two the same way make an S; down-then-across (or back) is a straight run and one round corner. */
function link(a: Pt, b: Pt, rMax: number): Seg[] {
  const from = a.d === 'h' || a.d === 'c' ? 'h' : 'v', to = b.d === 'h' ? 'h' : 'v', dx = b.x - a.x, dy = b.y - a.y;
  if (from === to) return from === 'v' ? [vseg(a, b)] : [{ p: [a.x, a.x + dx * 0.5, b.x - dx * 0.5, b.x], q: [a.y, a.y, b.y, b.y], w0: a.w, w1: b.w }];
  const r = Math.min(Math.abs(dx), Math.abs(dy), rMax), sx = Math.sign(dx), sy = Math.sign(dy), K = 0.5523;
  // the width changes evenly along the whole way, so a corner never shows a shoulder
  const l1 = Math.abs(from === 'v' ? dy : dx) - r, l2 = r * 1.5708, l3 = Math.abs(from === 'v' ? dx : dy) - r, wide = (s: number) => lerp(a.w, b.w, s / (l1 + l2 + l3 || 1));
  const corner = from === 'v' ? { x: a.x, y: b.y } : { x: b.x, y: a.y };
  const i: Pt = from === 'v' ? { x: a.x, y: b.y - sy * r, w: wide(l1) } : { x: b.x - sx * r, y: a.y, w: wide(l1) };
  const o: Pt = from === 'v' ? { x: a.x + sx * r, y: b.y, w: wide(l1 + l2) } : { x: b.x, y: a.y + sy * r, w: wide(l1 + l2) };
  const run = (s: Pt, e: Pt): Seg[] => (Math.hypot(e.x - s.x, e.y - s.y) < 1 ? [] : [{ p: [s.x, lerp(s.x, e.x, 1 / 3), lerp(s.x, e.x, 2 / 3), e.x], q: [s.y, lerp(s.y, e.y, 1 / 3), lerp(s.y, e.y, 2 / 3), e.y], w0: s.w, w1: e.w }]);
  return [...run(a, i), { p: [i.x, lerp(i.x, corner.x, K), lerp(o.x, corner.x, K), o.x], q: [i.y, lerp(i.y, corner.y, K), lerp(o.y, corner.y, K), o.y], w0: i.w, w1: o.w }, ...run(o, b)];
}

/** points every `gap` px: the ribbon's waves are long, so it needs few of them (every strand draws each one, every frame) */
function sample(segs: Seg[], s0: number, gap: number): Track {
  const xs: number[] = [], ys: number[] = [], txs: number[] = [], tys: number[] = [], ws: number[] = [], ss: number[] = [];
  let s = s0, px = NaN, py = NaN;
  segs.forEach(({ p, q, w0, w1 }, si) => {
    let len = 0; for (let i = 1; i <= 16; i++) len += Math.hypot(bez(p[0], p[1], p[2], p[3], i / 16) - bez(p[0], p[1], p[2], p[3], (i - 1) / 16), bez(q[0], q[1], q[2], q[3], i / 16) - bez(q[0], q[1], q[2], q[3], (i - 1) / 16));
    const n = Math.max(2, Math.ceil(len / gap));
    for (let i = si ? 1 : 0; i <= n; i++) {
      const v = i / n, x = bez(p[0], p[1], p[2], p[3], v), y = bez(q[0], q[1], q[2], q[3], v);
      let tx = dbez(p[0], p[1], p[2], p[3], v), ty = dbez(q[0], q[1], q[2], q[3], v); const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
      if (!Number.isNaN(px)) s += Math.hypot(x - px, y - py);
      px = x; py = y; xs.push(x); ys.push(y); txs.push(tx); tys.push(ty); ws.push(lerp(w0, w1, smooth(v))); ss.push(s);
    }
  });
  const f = (a: number[]) => Float32Array.from(a);
  return { x: f(xs), y: f(ys), tx: f(txs), ty: f(tys), w: f(ws), s: f(ss), n: xs.length };
}
/** first index whose value is >= v */
const seek = (a: Float32Array, n: number, v: number) => { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; };

export function Flow({ root }: { root: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null), lights = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, cv = canvas.current, lv = lights.current;
    if (!el || !cv || !lv) return;
    const g = cv.getContext('2d')!, still = reducedMotion(), sparks = sparkLayer(lv);
    let paths: Path[] = [], taps: Tap[] = [], machines: Box[] = [], heroBottom = 0, finaleTop = Infinity;
    let W = 0, vh = 0, ch = 0, z = 1, tip = 190, narrow = false, raf = 0, last = 0, time = 0, finale = still ? 1 : 0.56;
    // the canvas is half a screen taller than the window: it stays put (at `top`) while the page scrolls over it, and only moves when the view nears its edge
    let top = -1, maxTop = 0, endY = Infinity, ahead = 0, seenY = 0, dirty = true, drawn = 0, lit = 0, gap = 16; // gap: the usual time between frames on this device
    const boot = performance.now();

    const vis = (n: Element) => n.getClientRects().length > 0;
    const all = <T extends Element = HTMLElement>(sel: string) => [...el.querySelectorAll<T>(sel)].filter(vis);
    // where things will rest: a block still waiting to slide in (data-reveal) is measured without its offset
    const box = (n: Element) => { const r = n.getBoundingClientRect(), o = el.getBoundingClientRect(), v = n.closest('[data-reveal]'), dy = v ? new DOMMatrix(getComputedStyle(v).transform).m42 : 0; return { x: r.left - o.left, y: r.top - o.top - dy, w: r.width, h: r.height }; };
    const centre = (n: HTMLElement): Pt => { const b = box(n); return { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w / 2, d: n.dataset.dir as Dir | undefined }; };
    /** the spot a cable coming from the left (or right) plugs into, if the element is or holds a drawing with one */
    const plug = (n: Element, side: 'l' | 'r') => {
      const at = [n, ...n.querySelectorAll(`[data-plug-${side}]`)].find(e => e.hasAttribute(`data-plug-${side}`) && vis(e)); if (!at) return null;
      const b = box(at), [fx, fy] = at.getAttribute(`data-plug-${side}`)!.split(',').map(Number); return { x: b.x + b.w * fx, y: b.y + b.h * fy };
    };

    const layout = () => {
      W = el.clientWidth; vh = window.innerHeight; narrow = W < 760; z = narrow ? Math.min(1, W / 420) : Math.min(1.15, Math.max(0.75, W / 1440)); tip = narrow ? 120 : 190 * z;
      const rMax = narrow ? 56 : 130, gap = narrow ? 13 : 22;
      machines = all('[data-machine]').map(box);
      const hero = el.querySelector('.cur-hero'); heroBottom = hero ? box(hero).y + box(hero).h : 0;
      const pts = (k: string) => all(`[data-flow="${k}"]`).map(centre);
      const old = paths;
      paths = [];
      // cable A: from the three machines down to the last stage of How it works
      const A = pts('a'), aEnd = all('[data-flow="a-end"]')[0];
      if (machines.length === 3 && A.length && aEnd) {
        // it comes down beside the drawing, turns into it and ends on it
        const e = box(aEnd), at = plug(aEnd, 'l') ?? { x: e.x, y: e.y + e.h / 2 }, l = A[A.length - 1], end: Pt = { ...at, w: narrow ? 7 : 16 * z, d: 'h' };
        const common: Seg[] = A.slice(1).flatMap((p, i) => link(A[i], p, rMax)).concat(link(l, end, rMax));
        const shared = sample(common, 0, gap);
        const tracks = machines.map(m => {
          const port: Pt = { x: m.x + m.w / 2, y: m.y + m.h, w: m.w * 0.46 }, lead = sample([vseg(port, A[0])], 0, gap);
          return join(lead, shared);
        });
        paths.push({ kind: 'a', tracks, start: tracks.map(t => t.s[0]), half: machines.map(m => m.w * 0.46), S: shared.s[shared.n - 1], front: 0, target: 0 });
      }
      // cable B: from under the evolve site to the finale, where it draws a new site
      const B = pts('b'), bStart = all('[data-flow="b-start"]')[0], fin = all('[data-finale]')[0];
      if (B.length && bStart && fin) {
        const sb = box(bStart), f = box(fin), band = Math.min(120, f.h * 0.22) * (narrow ? 0.5 : 1);
        const sky: Sky = { x: f.x, w: f.w, y: f.y + f.h - band - 8 * z, h: f.h - band - 8 * z, band };
        const start: Pt = { x: sb.x + sb.w / 2, y: sb.y, w: sb.w / 2 }, G: Pt = { x: sky.x, y: sky.y + band * 0.62, w: 52 * z, d: 'h' };
        const segs = [start, ...B].flatMap((p, i) => link(p, B[i] ?? G, rMax));
        const t = sample(segs, 0, gap);
        paths.push({ kind: 'b', tracks: [t, t, t], start: [0, 0, 0], half: [sb.w / 2, sb.w / 2, sb.w / 2], S: t.s[t.n - 1], sky, front: 0, target: 0 });
        finaleTop = box(fin.closest('section') ?? fin).y;
      }
      paths.forEach((p, i) => { const o = old[i]; if (o && o.kind === p.kind) { const k = (p.S + tip) / (o.S + tip); p.front = o.front * (o.front > 0 ? k : 1); p.target = o.target * (o.target > 0 ? k : 1); } else if (p.kind === 'a') p.front = p.target = -1e4; });
      if (still) paths.forEach(p => { p.front = p.target = p.S + tip; });
      // where the cable branches off to each card
      const pathAt = (y: number) => paths.find(p => { const t = p.tracks[0]; return y >= t.y[0] && y <= t.y[t.n - 1] + 40; }) ?? null;
      const oldTaps = new Map(taps.map(t => [t.el, t.t]));
      taps = all('[data-tap]').flatMap(n => {
        const b = box(n), mid = b.y + b.h * 0.5, p = pathAt(mid); if (!p) return [];
        const tr = p.tracks[0], right = tr.x[seek(tr.y, tr.n, mid)] < b.x + b.w / 2, art = plug(n, right ? 'l' : 'r'), at = art ?? { x: right ? b.x : b.x + b.w, y: b.y + 1 };
        const out = n.hasAttribute('data-out'), i0 = seek(tr.y, tr.n, at.y + (out ? (narrow ? 64 : 120) : narrow ? -80 : -170)); // it leaves the cable above the drawing, or joins it below
         if (n.querySelector('[data-flow]') || (!art && n.matches('.cur-chapter'))) return []; // the cable itself ends there, or there is nothing to plug into
        return [{ el: n, path: p, i0, ks: (n.dataset.tap ?? '0').split(',').map(Number), ex: at.x, ty: at.y, dir: right ? 1 : -1, spread: narrow ? 9 : 22 * z, t: oldTaps.get(n) ?? (still ? 0 : -1), out }];
      });
      ch = Math.min(el.scrollHeight, Math.round(vh * 1.5));
      const d = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = W * d; cv.height = ch * d; cv.style.height = lv.style.height = `${ch}px`;
      sparks.size(cv.width, cv.height); maxTop = el.scrollHeight - ch; top = -1;
      endY = Math.max(heroBottom, ...paths.map(p => (p.sky ? Infinity : p.tracks[0].y[p.tracks[0].n - 1]))) + 150;
    };
    const join = (a: Track, b: Track): Track => {
      const cat = (x: Float32Array, y: Float32Array) => { const r = new Float32Array(a.n + b.n - 1); r.set(x.subarray(0, a.n)); r.set(y.subarray(1), a.n); return r; };
      // the lead-in counts up to 0, where the shared cable starts
      const s = new Float32Array(a.n + b.n - 1);
      for (let i = 0; i < a.n; i++) s[i] = a.s[i] - a.s[a.n - 1];
      for (let i = 1; i < b.n; i++) s[a.n - 1 + i] = b.s[i];
      return { x: cat(a.x, b.x), y: cat(a.y, b.y), tx: cat(a.tx, b.tx), ty: cat(a.ty, b.ty), w: cat(a.w, b.w), s, n: a.n + b.n - 1 };
    };

    /** where strand u of colour k sits at sample i; the strands close to a point at the cable's front */
    const at = (p: Path, k: number, i: number, u: number, qx: number, by: number, front: number): [number, number] => {
      const tr = p.tracks[k], s = tr.s[i], w = tr.w[i], lam = narrow ? 150 : 230;
      const turn = s / lam + k * 0.7 + 0.5 * Math.sin(time * 0.22 + s * 0.0016 + k * 2);
      let off = w * (0.8 * u * Math.cos(turn + u * 0.8) + 0.6 * Math.sin(s / (lam * 0.8) - time * 0.24 + k * 2.09));
      const e0 = smooth((s - p.start[k]) / 320), from = p.kind === 'a' ? -u * p.half[k] : -(2 * qx - 1) * p.half[k];
      off = lerp(from, off, e0);
      const open = smooth(((p.kind === 'a' ? Math.min(front, p.S) : front) - s) / tip);
      off *= open;
      const y = tr.y[i] + tr.tx[i] * off;
      // cable B ends as the ground of the new site: each strand finds its own line
      return [tr.x[i] - tr.ty[i] * off, p.kind === 'a' ? y : lerp(y, lerp(tr.y[tr.n - 1], by, open), smooth((s - (p.S - 170)) / 170))];
    };
    /** fade a stretch of cable out along a line, so it never starts or stops with a hard edge */
    const wipe = (x0: number, y0: number, x1: number, y1: number, half: number, a: number, past: number) => {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
      const f = g.createLinearGradient(0, 0, len, 0); for (const v of [0, 0.25, 0.5, 0.75, 1]) f.addColorStop(v, `rgba(0,0,0,${a * smooth(v)})`);
      g.fillStyle = f; g.fillRect(0, -half, len + past, half * 2); g.restore();
    };

    const done = (p: Path) => p.front >= p.S;
    /** how far colour k has run: behind the cable's front by its lag, and on arrival at the page not before its machine is on */
    const reach = (p: Path, k: number) => {
      const lead = p.kind === 'a' && !still ? p.start[k] + Math.max(0, (performance.now() - boot) / 1000 - 0.9 - k * 1.3) * 900 + ahead : Infinity, lag = [80, 0, 40][k] * z * smooth((p.S - p.front) / 120);
      return { lead, lag, front: Math.min(p.front - lag, lead) };
    };
    /** a branch's middle line, in the direction its power runs: from the cable to the card, or out of the equipment into the cable */
    const branch = (tp: Tap) => {
      const tr = tp.path.tracks[0], sx = tr.x[tp.i0], sy = tr.y[tp.i0], { ex, ty: ey } = tp;
      const bend = ex - tp.dir * Math.min(90, Math.abs(ex - sx) * 0.5);
      if (!tp.out) return { P: [sx, sx, bend, ex], Q: [sy, sy + (ey - sy) * 0.7, ey, ey], sy, ey };
      const l = (sy - ey) * 0.65; // it arrives running the way the cable runs there, so it merges and never crosses
      return { P: [ex, bend, sx - tr.tx[tp.i0] * l, sx], Q: [ey, ey, sy - tr.ty[tp.i0] * l, sy], sy, ey };
    };
    /** slow lights carried along the strands */
    const drawLights = (sy: number) => {
      sparks.start(cv.width / W, top);
      for (const p of paths) for (let k = 0; k < 3; k++) {
        const tr = p.tracks[k], list = strands[k], { front } = reach(p, k);
        for (let n = 0; n < 6; n++) {
          const s = (n * 1500 + k * 500 + time * 120) % p.S; if (s > front - tip) continue;
          const i = seek(tr.s, tr.n, s); if (tr.y[i] < Math.max(top, sy - 60) || tr.y[i] > Math.min(top + ch, sy + vh + 60)) continue;
          const f = i ? clamp((s - tr.s[i - 1]) / (tr.s[i] - tr.s[i - 1] || 1)) : 1, q = list[(n * 23 + 5) % list.length], by = p.sky ? bandY(p.sky, q, z) : 0;
          const b = at(p, k, i, q.u, q.x, by, front), a = i ? at(p, k, i - 1, q.u, q.x, by, front) : b; // between two points, so it glides
          sparks.dot(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 15 * z, COL[k], clamp((s - p.start[k]) / 200));
        }
      }
      // and out of the equipment, into the cable
      for (const tp of taps) {
        if (!tp.out || tp.t < 0 || time - tp.t < 1.1 || tp.ty < Math.max(top, sy - 260) || tp.ty > Math.min(top + ch, sy + vh + 60)) continue;
        const { P, Q } = branch(tp), trip = (Math.abs(P[3] - P[0]) + Math.abs(Q[3] - Q[0])) / 105;
        tp.ks.forEach((k, ki) => {
          const v = ((time - tp.t - 1.1 + ki * 1.7) % (trip + 1.6)) / trip; if (v > 1) return;
          sparks.dot(bez(P[0], P[1], P[2], P[3], v), bez(Q[0], Q[1], Q[2], Q[3], v), 13 * z, COL[k], Math.min(1, v / 0.12, (1 - v) / 0.2));
        });
      }
    };
    const draw = () => {
      const d = cv.width / W;
      g.setTransform(d, 0, 0, d, 0, -top * d);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, top, W, ch);
      g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      const y0 = top - 60, y1 = top + ch + 60, sinceBoot = (performance.now() - boot) / 1000;
      const heroOn = (k: number) => (still ? 1 : clamp((sinceBoot - 0.5 - k * 1.3) / 0.7));
      for (const p of paths) {
        const tips = [-1e9, -1e9, -1e9]; g.lineCap = 'butt';
        for (const k of [0, 2, 1]) {
          const tr = p.tracks[k], list = strands[k], stride = narrow ? 2 : 1;
          if (tr.y[tr.n - 1] < y0 && !(p.kind === 'b')) continue;
          const { lead, lag, front } = reach(p, k), ends = p.kind === 'b' && done(p);
          if (front <= p.start[k]) continue;
          tips[k] = Math.min(front + (front < lead ? lag : 0), p.S); // where this colour's ribbon has got to
          let i0 = Math.max(0, seek(tr.y, tr.n, y0) - 2); const i1 = Math.min(tr.n - 1, seek(tr.y, tr.n, y1) + 1);
          if (ends) i0 = Math.min(i0, Math.max(0, seek(tr.s, tr.n, p.S - 400)));
          for (let j = 0; j < list.length; j += stride) {
            const q = list[j], edge = j < 2 || j > list.length - 3, end = Math.min(front, p.S);
            if (end <= tr.s[i0]) continue;
            const by = p.sky ? bandY(p.sky, q, z) : 0;
            g.strokeStyle = rgba(RIBBON[k], edge ? 1 : 0.55); g.lineWidth = (edge ? 1.9 : 1.05) * Math.max(0.75, z);
            g.beginPath();
            let i = i0, px = 0, py = 0;
            for (; i <= i1 && tr.s[i] <= end; i++) { // smooth curves from midpoint to midpoint, so few points still make round corners
              const [x, y] = at(p, k, i, q.u, q.x, by, front), mx = (px + x) / 2, my = (py + y) / 2;
              if (i === i0) g.moveTo(x, y); else { g.quadraticCurveTo(px, py, mx, my); if ((i - i0) % PIECE === 0) cut(g, mx, my); }
              px = x; py = y;
            }
            g.lineTo(px, py); if (i === tr.n) cut(g, px, py);
            if (ends && i > i1 && p.sky) runUp(g, p.sky, q, finale, z);
            g.stroke();
          }
        }
        g.lineCap = 'round';
        const tr = p.tracks[0], ended = p.S, got = tips.filter(v => v > -1e8), lead = Math.min(...got);
        if (p.kind === 'b' && lead >= p.S && p.sky) { // arrived: the light runs on along the ground of the new site, soft edge first
          const run = clamp((finale - 0.56) / 0.24) * p.sky.w, x = p.sky.x + run, q = Math.min(tip * 0.6, p.sky.x * 0.3 + run);
          if (!still && run < p.sky.w) wipe(x - q, p.sky.y + p.sky.band / 2, x, p.sky.y + p.sky.band / 2, p.sky.band * 0.8, 1, p.sky.w + tip);
        } else if (lead < ended && Math.max(...got) - lead < 2) { // still on its way: the front melts into the dark
          const j = seek(tr.s, tr.n, Math.max(lead, 0)), tk = lead < 0 ? p.tracks[tips.indexOf(lead)] : tr, i = lead < 0 ? seek(tk.s, tk.n, lead) : j, q = tip * 0.6;
          wipe(tk.x[i] - tk.tx[i] * q, tk.y[i] - tk.ty[i] * q, tk.x[i], tk.y[i], tk.w[i] * 1.1 + 12, p.kind === 'a' ? smooth((ended - lead) / 60) : 1, 24);
        }
        if (p.kind === 'b' && tr.y[0] > y0 - 200 && tr.y[0] < y1) { const l = Math.min(130 * z, tr.y[tr.n - 1]); wipe(tr.x[0], tr.y[0] + l, tr.x[0], tr.y[0], tr.w[0] * 1.6 + 20, 1, 40); } // and it rises softly from under the site
        if (p.kind === 'b' && p.sky) skyGlow(g, p.sky, [finale, finale, finale]); // after the fades, which would cut into it
        if (p.kind === 'b' && p.sky && finale > 0.6) buildings(g, p.sky, [finale, finale, finale], time, z);
      }
      // the branches that plug each card in
      for (const tp of taps) {
        if (tp.t < 0) continue;
        const pr = still ? 1 : smooth((time - tp.t) / 1.1);
        if (pr <= 0 || tp.ty < y0 - 200 || tp.ty > y1 + 200) continue;
        const { P, Q, sy, ey } = branch(tp);
        tp.ks.forEach((k, ki) => {
          const lane = (ki - (tp.ks.length - 1) / 2) * (narrow ? 4 : 8);
          // it melts into the cable at one end and closes to a point on the drawing at the other
          const ink = (a: number) => { const f = g.createLinearGradient(0, sy, 0, sy + (ey - sy) * 0.6); f.addColorStop(0, rgba(RIBBON[k], 0)); f.addColorStop(1, rgba(RIBBON[k], a)); return f; }, hard = ink(0.95), soft = ink(0.5);
          for (let j = 0; j < 12; j++) {
            const v = j / 11 - 0.5, outer = j === 0 || j === 11;
            g.strokeStyle = outer ? hard : soft; g.lineWidth = (outer ? 1.6 : 1) * Math.max(0.75, z);
            g.beginPath();
            for (let m = 0; m <= 28; m++) {
              const q = (m / 28) * pr, n = (v * tp.spread + lane) * Math.min(smooth(q / (tp.out ? 0.65 : 0.35)), smooth((pr - q) / ((tp.out ? 0.35 : 0.65) * pr))) + v * 1.5;
              let tx = dbez(P[0], P[1], P[2], P[3], q), ty = dbez(Q[0], Q[1], Q[2], Q[3], q); const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
              const x = bez(P[0], P[1], P[2], P[3], q) - ty * n, y = bez(Q[0], Q[1], Q[2], Q[3], q) + tx * n;
              if (m) g.lineTo(x, y); else g.moveTo(x, y);
            }
            g.stroke();
          }
        });
      }
      // the machines in the hero
      if (top < heroBottom && machines.length === 3) {
        const [gen, pan, bat] = machines;
        [0, 1, 2].forEach(k => {
          const a = heroOn(k); if (a <= 0) return;
          g.globalAlpha = a;
          if (k === 0) genset(g, gen, time, z, narrow ? 7 : 13);
          else if (k === 1) panel(g, pan, { x: pan.x + pan.w * 0.84, y: pan.y - pan.h * 0.78, r: pan.h * 0.3 }, time, z);
          else battery(g, bat, a, z);
          g.globalAlpha = 1;
        });
      }
    };

    const tick = (ms: number) => {
      const since = ms - (last || ms), dt = Math.min(0.05, since / 1000); last = ms;
      if (since > 0 && since < 500) gap = lerp(gap, since, since > gap ? 0.2 : 0.03); // quick to notice a struggling device, slow to push it again
      const pace = gap < 22 ? PACE.draw : Math.min(PACE.rest, gap * 3);
      if (!still) time += dt;
      const sy = window.scrollY, going = sy - seenY; seenY = sy;
      const moved = top < 0 || (going < 0 && top > 0 && sy - top < vh * 0.15) || (going > 0 && top < maxTop && top + ch - sy - vh < vh * 0.15);
      if (moved) { // further ahead the way the page is going
        top = Math.max(0, Math.min(sy - vh * (going > 0 ? 0.1 : going < 0 ? 0.4 : 0.25), maxTop));
        cv.style.transform = lv.style.transform = `translateY(${top}px)`;
      }
      const bottom = sy + vh >= document.documentElement.scrollHeight - 4, yT = Math.max(sy + vh * 0.72, heroBottom + 40);
      // is the stretch just behind a front at s on the canvas? If not, its progress needs no drawing
      const shows = (t: Track, s: number) => { const y = t.y[seek(t.s, t.n, s)]; return y > top - 60 && y - tip - 100 < top + ch; };
      for (const p of paths) {
        const t = p.tracks[0], end = p.S + tip;
        // the last section in view: the cable runs on to the end, so the new site is drawn before you reach it
        const want = bottom || (p.kind === 'b' && sy + vh * 0.85 > finaleTop) ? end : t.s[seek(t.y, t.n, yT)] + (yT > t.y[t.n - 1] ? p.S : 0);
        p.target = Math.max(p.target, Math.min(want, end));
        // after a jump down the page the cable carries on from just above the window, not from where it was
        if (!still && t.y[0] < sy - vh * 0.5) {
          const from = t.s[seek(t.y, t.n, sy - vh * 0.5)]; p.front = Math.max(p.front, Math.min(p.target, from));
          if (p.kind === 'a') ahead += Math.max(0, from - Math.min(...[0, 1, 2].map(k => reach(p, k).lead))); // and so does its first run out of the machines
        }
        if (!still && p.front < p.target) { p.front = Math.min(p.target, p.front + Math.max((p.target > p.S ? 600 : 60) * dt, (p.target - p.front) * (1 - Math.exp(-dt * 2.4)))); if (shows(t, p.front)) dirty = true; }
        if (p.kind === 'b' && p.front >= p.S && finale < 1) { finale = Math.min(1, finale + dt / 3.2); dirty = true; }
      }
      for (const tp of taps) { if (tp.t < 0 && tp.path.front >= tp.path.tracks[0].s[tp.i0]) tp.t = time; if (!still && tp.t >= 0 && time - tp.t < 1.2 && tp.ty > top - 260 && tp.ty < top + ch + 260) dirty = true; }
      // the machines switching on and the first run out of them
      if (!still && ((ms - boot < 4000 && top < heroBottom) || paths.some(p => p.kind === 'a' && [0, 1, 2].some(k => { const { lead } = reach(p, k); return lead < Math.min(p.front, p.S) && shows(p.tracks[k], lead); })))) dirty = true;
      // past the end of the last ribbon there is nothing to draw, only the canvas to leave empty
      if (!moved && top > endY) { raf = requestAnimationFrame(tick); return; }
      if (moved || (dirty && ms - drawn >= pace) || (!still && ms - drawn >= PACE.rest)) { draw(); dirty = false; drawn = ms; }
      if (!still && (moved || ms - lit >= PACE.sparks)) { drawLights(sy); lit = ms; }
      raf = requestAnimationFrame(tick);
    };

    layout();
    // each card switches on by itself once about 15% of it is on screen, so nothing waits for the cable
    const cards = el.querySelectorAll<HTMLElement>('[data-tap], [data-power]');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.intersectionRect.height < 0.15 * Math.min(e.boundingClientRect.height, vh) || !e.isIntersecting) return;
      e.target.classList.add('is-on'); io.unobserve(e.target);
    }), { threshold: [0.02, 0.05, 0.1, 0.15, 0.2] });
    cards.forEach(c => (still ? c.classList.add('is-on') : io.observe(c)));
    let pending = 0;
    // the page changed height (fonts, pictures, a resize): re-measure the cable and the page's scroll triggers
    const relayout = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => { layout(); ScrollTrigger.refresh(); }); };
    const ro = new ResizeObserver(relayout); ro.observe(el);
    window.addEventListener('resize', relayout);
    document.fonts?.ready.then(relayout);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(pending); ro.disconnect(); io.disconnect(); window.removeEventListener('resize', relayout); };
  }, [root]);

  return (
    <>
      <canvas ref={canvas} className="flow-canvas" aria-hidden="true" />
      <canvas ref={lights} className="flow-canvas" aria-hidden="true" />
    </>
  );
}

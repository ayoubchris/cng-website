import { useEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COL, RIBBON, battery, bandY, bez, buildings, clamp, dbez, genset, lerp, panel, reducedMotion, rgba, runUp, skyGlow, smooth, spark, strands, type Box, type Sky } from './kit';

/**
 * The page's power cable. Three ribbons of light (gensets, solar, storage) leave the machines in the hero
 * and run down the page; scrolling pulls the power along, and each part of the page switches on as it arrives.
 *
 * Markup it reads (positions come from CSS, so each breakpoint can route the cable its own way):
 *   [data-machine="0|1|2"]  the hero's genset, solar table and battery (the ribbons start under them)
 *   [data-flow="a"|"b"]     waypoints, in page order; the element's centre is the point, its width the ribbon's width
 *   [data-flow="a-end"]     where cable A plugs in (from the left, horizontally)
 *   [data-flow="b-start"]   where cable B picks the power up again (under the Built to evolve site)
 *   [data-finale]           the box cable B draws the finished site into
 *   [data-tap="0,1"]        a card the cable reaches with a short branch of those colours; gets .is-on
 *   [data-power]            anything else that switches on (.is-on) when the power passes it
 * Reduced motion: everything is drawn and switched on from the start, and nothing moves.
 */
type Pt = { x: number; y: number; w: number };
type Seg = { p: number[]; q: number[]; w0: number; w1: number };
type Track = { x: Float32Array; y: Float32Array; tx: Float32Array; ty: Float32Array; w: Float32Array; s: Float32Array; n: number };
type Path = { tracks: Track[]; start: number[]; S: number; kind: 'a' | 'b'; half: number[]; sky?: Sky; front: number; target: number };
type Tap = { el: HTMLElement; path: Path; i0: number; ks: number[]; edge: number; ty: number; dir: number; spread: number; t: number };
type Lit = { el: HTMLElement; path: Path | null; s: number };

const vseg = (a: Pt, b: Pt): Seg => { const dy = b.y - a.y; return { p: [a.x, a.x, b.x, b.x], q: [a.y, a.y + dy * 0.5, b.y - dy * 0.5, b.y], w0: a.w, w1: b.w }; };

function sample(segs: Seg[], s0: number): Track {
  const xs: number[] = [], ys: number[] = [], txs: number[] = [], tys: number[] = [], ws: number[] = [], ss: number[] = [];
  let s = s0, px = NaN, py = NaN;
  segs.forEach(({ p, q, w0, w1 }, si) => {
    let len = 0; for (let i = 1; i <= 16; i++) len += Math.hypot(bez(p[0], p[1], p[2], p[3], i / 16) - bez(p[0], p[1], p[2], p[3], (i - 1) / 16), bez(q[0], q[1], q[2], q[3], i / 16) - bez(q[0], q[1], q[2], q[3], (i - 1) / 16));
    const n = Math.max(2, Math.ceil(len / 11));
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
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    const g = cv.getContext('2d')!, still = reducedMotion();
    let paths: Path[] = [], taps: Tap[] = [], lits: Lit[] = [], machines: Box[] = [], heroBottom = 0;
    let W = 0, vh = 0, ch = 0, z = 1, narrow = false, raf = 0, last = 0, time = 0, finale = still ? 1 : 0.56, dirty = true;
    const boot = performance.now();

    const vis = (n: Element) => n.getClientRects().length > 0;
    const all = <T extends Element = HTMLElement>(sel: string) => [...el.querySelectorAll<T>(sel)].filter(vis);
    const box = (n: Element) => { const r = n.getBoundingClientRect(), o = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    const centre = (n: Element): Pt => { const b = box(n); return { x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w / 2 }; };

    const layout = () => {
      W = el.clientWidth; vh = window.innerHeight; narrow = W < 760; z = narrow ? Math.min(1, W / 420) : Math.min(1.15, Math.max(0.75, W / 1440));
      machines = all('[data-machine]').map(box);
      const hero = el.querySelector('.cur-hero'); heroBottom = hero ? box(hero).y + box(hero).h : 0;
      const pts = (k: string) => all(`[data-flow="${k}"]`).map(centre);
      const old = paths;
      paths = [];
      // cable A: from the three machines down to the last stage of How it works
      const A = pts('a'), aEnd = all('[data-flow="a-end"]')[0];
      if (machines.length === 3 && A.length && aEnd) {
        // on phones the cable stays a thin spine down the left edge, so it only fans out a little at the end
        const e = box(aEnd), end: Pt = { x: e.x, y: e.y + e.h / 2, w: narrow ? Math.min(18, e.h / 2) : e.h / 2 };
        const common: Seg[] = [];
        for (let i = 0; i < A.length - 1; i++) common.push(vseg(A[i], A[i + 1]));
        const l = A[A.length - 1], dy = end.y - l.y;
        common.push({ p: [l.x, l.x, end.x - Math.min(260, Math.abs(end.x - l.x) * 0.8), end.x], q: [l.y, l.y + dy * 0.55, end.y, end.y], w0: l.w, w1: end.w });
        const shared = sample(common, 0);
        const tracks = machines.map(m => {
          const port: Pt = { x: m.x + m.w / 2, y: m.y + m.h, w: m.w * 0.46 }, lead = sample([vseg(port, A[0])], 0);
          return join(lead, shared);
        });
        paths.push({ kind: 'a', tracks, start: tracks.map(t => t.s[0]), half: machines.map(m => m.w * 0.46), S: shared.s[shared.n - 1], front: 0, target: 0 });
      }
      // cable B: from under the evolve site to the finale, where it draws a new site
      const B = pts('b'), bStart = all('[data-flow="b-start"]')[0], fin = all('[data-finale]')[0];
      if (B.length && bStart && fin) {
        const sb = box(bStart), f = box(fin), band = Math.min(120, f.h * 0.22) * (narrow ? 0.5 : 1);
        const sky: Sky = { x: f.x, w: f.w, y: f.y + f.h - band - 8 * z, h: f.h - band - 8 * z, band };
        const start: Pt = { x: sb.x + sb.w / 2, y: sb.y, w: sb.w / 2 }, G = { x: sky.x, y: sky.y + band * 0.62 };
        const segs: Seg[] = [vseg(start, B[0])];
        for (let i = 0; i < B.length - 1; i++) segs.push(vseg(B[i], B[i + 1]));
        const l = B[B.length - 1], back = narrow ? W * 0.16 : W * 0.16;
        segs.push({ p: [l.x, l.x, G.x - back, G.x], q: [l.y, l.y + (G.y - l.y) * 0.5, G.y, G.y], w0: l.w, w1: 52 * z });
        const t = sample(segs, 0);
        paths.push({ kind: 'b', tracks: [t, t, t], start: [0, 0, 0], half: [sb.w / 2, sb.w / 2, sb.w / 2], S: t.s[t.n - 1], sky, front: 0, target: 0 });
      }
      paths.forEach((p, i) => { const o = old[i]; if (o && o.kind === p.kind) { p.front = Math.min(o.front, p.S); p.target = Math.min(o.target, p.S); } else if (p.kind === 'a') p.front = p.target = -1e4; });
      if (still) paths.forEach(p => { p.front = p.target = p.S + 1; });
      // where each card and block switches on
      const pathAt = (y: number) => paths.find(p => { const t = p.tracks[0]; return y >= t.y[0] && y <= t.y[t.n - 1] + 40; }) ?? null;
      const sAt = (p: Path, y: number) => { const t = p.tracks[0]; return t.s[seek(t.y, t.n, y)]; };
      const oldTaps = new Map(taps.map(t => [t.el, t.t]));
      taps = all('[data-tap]').flatMap(n => {
        const b = box(n), ty = b.y + b.h * 0.5, p = pathAt(ty); if (!p) return [];
        const tr = p.tracks[0], j = seek(tr.y, tr.n, ty), px = tr.x[j], right = px < b.x + b.w / 2;
        return [{ el: n, path: p, i0: seek(tr.y, tr.n, ty - Math.min(170, b.h * 0.6 + 60)), ks: (n.dataset.tap ?? '0').split(',').map(Number), edge: right ? b.x : b.x + b.w, ty, dir: right ? 1 : -1, spread: Math.min(48, b.h * 0.28), t: oldTaps.get(n) ?? (still ? 0 : -1) }];
      });
      lits = all('[data-power]').map(n => { const b = box(n), y = b.y + Math.min(b.h * 0.35, 220), p = pathAt(y); return { el: n, path: p, s: p ? sAt(p, y) : -1 }; });
      ch = Math.min(el.scrollHeight, Math.round(vh * 1.5));
      const d = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = W * d; cv.height = ch * d; cv.style.height = `${ch}px`;
      dirty = true;
    };
    const join = (a: Track, b: Track): Track => {
      const cat = (x: Float32Array, y: Float32Array) => { const r = new Float32Array(a.n + b.n - 1); r.set(x.subarray(0, a.n)); r.set(y.subarray(1), a.n); return r; };
      // the lead-in counts up to 0, where the shared cable starts
      const s = new Float32Array(a.n + b.n - 1);
      for (let i = 0; i < a.n; i++) s[i] = a.s[i] - a.s[a.n - 1];
      for (let i = 1; i < b.n; i++) s[a.n - 1 + i] = b.s[i];
      return { x: cat(a.x, b.x), y: cat(a.y, b.y), tx: cat(a.tx, b.tx), ty: cat(a.ty, b.ty), w: cat(a.w, b.w), s, n: a.n + b.n - 1 };
    };

    /** where strand u of colour k sits at sample i */
    const at = (p: Path, k: number, i: number, u: number, qx: number, by: number): [number, number] => {
      const tr = p.tracks[k], s = tr.s[i], w = tr.w[i], lam = narrow ? 150 : 230;
      const turn = s / lam + k * 0.7 + 0.5 * Math.sin(time * 0.22 + s * 0.0016 + k * 2);
      let off = w * (0.8 * u * Math.cos(turn + u * 0.8) + 0.6 * Math.sin(s / (lam * 0.8) - time * 0.24 + k * 2.09));
      const e0 = smooth((s - p.start[k]) / 320), from = p.kind === 'a' ? -u * p.half[k] : -(2 * qx - 1) * p.half[k];
      off = lerp(from, off, e0);
      let y = tr.y[i] + tr.tx[i] * off;
      if (p.kind === 'a') off *= 1 - 0.8 * smooth((s - (p.S - 220)) / 220);
      else { const e = smooth((s - (p.S - 280)) / 280); y = lerp(tr.y[i] + tr.tx[i] * off, by, e); }
      return [tr.x[i] - tr.ty[i] * off, p.kind === 'a' ? tr.y[i] + tr.tx[i] * off : y];
    };

    const draw = (top: number) => {
      const d = cv.width / W;
      g.setTransform(d, 0, 0, d, 0, -top * d);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, top, W, ch);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      const y0 = top - 60, y1 = top + ch + 60, sinceBoot = (performance.now() - boot) / 1000;
      const heroOn = (k: number) => (still ? 1 : clamp((sinceBoot - 0.5 - k * 1.3) / 0.7));
      for (const p of paths) {
        if (p.kind === 'b' && p.sky) skyGlow(g, p.sky, [finale, finale, finale]);
        for (const k of [0, 2, 1]) {
          const tr = p.tracks[k], list = strands[k], stride = narrow ? 2 : 1;
          if (tr.y[tr.n - 1] < y0 && !(p.kind === 'b')) continue;
          const lead = p.kind === 'a' && !still ? p.start[k] + Math.max(0, sinceBoot - 0.9 - k * 1.3) * 900 : Infinity;
          const front = Math.min(p.front, lead), done = front >= p.S;
          if (front <= p.start[k]) continue;
          let i0 = Math.max(0, seek(tr.y, tr.n, y0) - 2); const i1 = Math.min(tr.n - 1, seek(tr.y, tr.n, y1) + 1);
          if (p.kind === 'b' && done) i0 = Math.min(i0, Math.max(0, seek(tr.s, tr.n, p.S - 400)));
          for (let j = 0; j < list.length; j += stride) {
            const q = list[j], edge = j < 2 || j > list.length - 3, feather = done ? 0 : q.r * 90, end = Math.min(front - feather, p.S);
            if (end <= tr.s[i0]) continue;
            const by = p.sky ? bandY(p.sky, q, z) : 0;
            g.strokeStyle = rgba(RIBBON[k], edge ? 1 : 0.55); g.lineWidth = (edge ? 1.9 : 1.05) * Math.max(0.75, z);
            g.beginPath();
            let i = i0;
            for (; i <= i1 && tr.s[i] <= end; i++) { const [x, y] = at(p, k, i, q.u, q.x, by); if (i === i0) g.moveTo(x, y); else g.lineTo(x, y); }
            if (p.kind === 'b' && done && i > i1 && p.sky) runUp(g, p.sky, q, finale, z);
            g.stroke();
          }
          if (!still) for (let n = 0; n < 6; n++) { // slow lights carried along
            const s = (n * 1500 + k * 500 + time * 120) % p.S, i = seek(tr.s, tr.n, s);
            if (s > front - 80 || i < i0 || i > i1) continue;
            const q = list[(n * 23 + 5) % list.length], [x, y] = at(p, k, i, q.u, q.x, p.sky ? bandY(p.sky, q, z) : 0);
            spark(g, x, y, 15 * z, COL[k], Math.min(1, (s - p.start[k]) / 200));
          }
        }
        if (p.kind === 'b' && p.sky && finale > 0.6) buildings(g, p.sky, [finale, finale, finale], time, z);
      }
      // the branches that plug each card in
      for (const tp of taps) {
        if (tp.t < 0) continue;
        const pr = still ? 1 : smooth((time - tp.t) / 1.1), tr = tp.path.tracks[0];
        if (pr <= 0 || tp.ty < y0 - 200 || tp.ty > y1 + 200) continue;
        tp.ks.forEach((k, ki) => {
          for (let j = 0; j < 12; j++) {
            const v = j / 11 - 0.5, sx = tr.x[tp.i0] + v * 10 * z + ki * 6, sy = tr.y[tp.i0], ex = tp.edge, ey = tp.ty + v * tp.spread + (ki - (tp.ks.length - 1) / 2) * 7;
            const P = [sx, sx, ex - tp.dir * Math.min(90, Math.abs(ex - sx) * 0.5), ex], Q = [sy, sy + (ey - sy) * 0.7, ey, ey];
            g.strokeStyle = rgba(RIBBON[k], j === 0 || j === 11 ? 0.95 : 0.5); g.lineWidth = (j === 0 || j === 11 ? 1.6 : 1) * Math.max(0.75, z);
            g.beginPath(); g.moveTo(sx, sy);
            for (let m = 1; m <= 28; m++) { const v2 = (m / 28) * pr; g.lineTo(bez(P[0], P[1], P[2], P[3], v2), bez(Q[0], Q[1], Q[2], Q[3], v2)); }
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
      const dt = Math.min(0.05, (ms - (last || ms)) / 1000); last = ms;
      if (!still) time += dt;
      const sy = window.scrollY, top = Math.max(0, Math.min(sy - vh * 0.25, el.scrollHeight - ch));
      cv.style.transform = `translateY(${top}px)`;
      const bottom = sy + vh >= document.documentElement.scrollHeight - 4, yT = Math.max(sy + vh * 0.72, heroBottom + 40);
      for (const p of paths) {
        const t = p.tracks[0], want = bottom ? p.S + 1 : t.s[seek(t.y, t.n, yT)] + (yT > t.y[t.n - 1] ? p.S : 0);
        p.target = Math.max(p.target, Math.min(want, p.S + 1));
        if (!still && p.front < p.target) { p.front = Math.min(p.target, p.front + Math.max(60 * dt, (p.target - p.front) * (1 - Math.exp(-dt * 2.4)))); dirty = true; }
        if (p.kind === 'b' && p.front >= p.S && finale < 1) { finale = Math.min(1, finale + dt / 3.2); dirty = true; }
      }
      for (const tp of taps) if (tp.t < 0 && tp.path.front >= tp.path.tracks[0].s[tp.i0]) { tp.t = time; window.setTimeout(() => tp.el.classList.add('is-on'), 450); }
      for (const l of lits) if (!l.el.classList.contains('is-on') && (!l.path || l.path.front >= l.s)) l.el.classList.add('is-on');
      if (!still || dirty) draw(top);
      dirty = false;
      raf = requestAnimationFrame(tick);
    };

    layout();
    if (still) taps.forEach(t => t.el.classList.add('is-on'));
    let pending = 0;
    // the page changed height (fonts, pictures, a resize): re-measure the cable and the page's scroll triggers
    const relayout = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => { layout(); ScrollTrigger.refresh(); }); };
    const ro = new ResizeObserver(relayout); ro.observe(el);
    window.addEventListener('resize', relayout);
    document.fonts?.ready.then(relayout);
    const onScroll = () => { dirty = true; };
    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(pending); ro.disconnect(); window.removeEventListener('resize', relayout); window.removeEventListener('scroll', onScroll); };
  }, [root]);

  return <canvas ref={canvas} className="flow-canvas" aria-hidden="true" />;
}

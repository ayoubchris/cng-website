import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { COL, PACE, WHITE, clamp, halo, lerp, mix, reducedMotion, rgba, smooth, spark, type RGB } from './kit';

/**
 * "What will CNG power next?" One row of upright lights that keeps becoming the next place: a city, a mine, a festival,
 * and then an empty plot, yours. Each change is carried by a light running along the ground; the skyline is rebuilt as
 * it passes. Near the pointer the lights stand a little taller. Off screen it stops; reduced motion shows the city, still.
 */
type Shape = 'flat' | 'step' | 'gable' | 'dome' | 'spire' | 'saw' | 'pile' | 'head' | 'ramp' | 'stage' | 'crowd';
type Block = [a: number, b: number, h: number, t?: Shape];
const CITY: Block[] = [[0.02, 0.06, 0.22], [0.065, 0.1, 0.34], [0.105, 0.133, 0.27], [0.14, 0.185, 0.46, 'step'], [0.19, 0.222, 0.35], [0.23, 0.275, 0.6], [0.28, 0.32, 0.42, 'gable'], [0.325, 0.36, 0.72], [0.365, 0.41, 0.5, 'dome'], [0.42, 0.465, 0.84, 'step'], [0.47, 0.505, 0.6], [0.51, 0.55, 1, 'spire'], [0.555, 0.6, 0.7], [0.608, 0.65, 0.54, 'dome'], [0.655, 0.69, 0.8], [0.695, 0.74, 0.47], [0.745, 0.785, 0.66, 'step'], [0.79, 0.822, 0.4], [0.83, 0.87, 0.56], [0.875, 0.91, 0.36, 'gable'], [0.915, 0.95, 0.3], [0.955, 0.985, 0.2]];
const MINE: Block[] = [[0.02, 0.17, 0.26, 'pile'], [0.1, 0.3, 0.42, 'pile'], [0.315, 0.435, 0.32, 'saw'], [0.455, 0.6, 0.86, 'head'], [0.612, 0.648, 0.46, 'dome'], [0.652, 0.688, 0.46, 'dome'], [0.694, 0.8, 0.62, 'ramp'], [0.8, 0.835, 0.66], [0.82, 0.985, 0.4, 'pile']];
const EVENT: Block[] = [[0.03, 0.09, 0.22, 'gable'], [0.095, 0.165, 0.3, 'gable'], [0.17, 0.23, 0.22, 'gable'], [0.235, 0.36, 0.12, 'crowd'], [0.368, 0.39, 0.6], [0.395, 0.615, 0.8, 'stage'], [0.62, 0.642, 0.6], [0.65, 0.775, 0.12, 'crowd'], [0.78, 0.84, 0.22, 'gable'], [0.845, 0.915, 0.3, 'gable'], [0.92, 0.975, 0.2, 'gable']];
const YOURS: Block[] = [[0.03, 0.07, 0.12], [0.08, 0.13, 0.18, 'gable'], [0.14, 0.18, 0.14], [0.19, 0.24, 0.2, 'step'], [0.25, 0.3, 0.13, 'gable'], [0.7, 0.75, 0.15, 'gable'], [0.76, 0.8, 0.2], [0.81, 0.86, 0.13, 'saw'], [0.87, 0.91, 0.18, 'dome'], [0.92, 0.97, 0.12]];
const SCENES = [CITY, MINE, EVENT, YOURS];
/** the same colours as Who we serve; your site takes all three */
const TONES: (RGB | null)[] = [COL[1], COL[0], COL[2], null];
const NAMES = [...t.sectors.slice(0, 3).map(s => s.name), t.evolve.yourSite];
const PLOT = [0.36, 0.64];
/** beside the words there is less width: each place shows its middle (the left edge falls between two buildings) and stands a little lower */
const ZOOM = [0.726, 1, 0.665, 0.62], LOW = [0.96, 0.82, 0.8, 0.78];
const RUN = 2.6, RISE = 1.1, HOLD = [3.4, 3.4, 3.4, 5.5]; // seconds: the light's run, each upright's change, the pause on each place

const top = ([a, b, h, s = 'flat']: Block, u: number) => {
  const f = (u - a) / (b - a); if (f < 0 || f > 1) return 0;
  if (s === 'step') return h * (f < 0.45 ? 0.78 : 1);
  if (s === 'gable') return h * (0.62 + 0.38 * (1 - Math.abs(2 * f - 1)));
  if (s === 'dome') return h * (0.82 + 0.18 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)));
  if (s === 'spire') return h * (Math.abs(f - 0.5) < 0.06 ? 1 : f > 0.2 && f < 0.8 ? 0.88 : 0.8);
  if (s === 'saw') return h * (0.64 + 0.36 * (1 - ((f * 4) % 1)));
  if (s === 'pile') return h * Math.pow(1 - Math.abs(2 * f - 1), 0.85);
  if (s === 'head') return h * (f < 0.22 ? f / 0.22 : f < 0.42 ? 1 : 1 - (f - 0.42) / 0.58);
  if (s === 'ramp') return h * (0.12 + 0.88 * f);
  if (s === 'stage') return h * (0.86 + 0.14 * Math.sin(Math.PI * f));
  if (s === 'crowd') return h * (0.62 + 0.38 * Math.abs(Math.sin(f * 41) * Math.cos(f * 17)));
  return h;
};
const skyline = (s: Block[]) => (u: number) => s.reduce((m, b) => Math.max(m, top(b, u)), 0);
const SKY = SCENES.map(skyline);
const ground = (v: number, u = clamp(v)): RGB => (u < 0.5 ? mix(COL[0], COL[1], u * 2) : mix(COL[1], COL[2], u * 2 - 1));

export function NextSite() {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, still = reducedMotion(), label = el.querySelector<HTMLElement>('.ns-plot')!;
    const host = el.parentElement!, copy = host.querySelector('.cta-copy')!; // the whole section answers the pointer
    let W = 0, H = 0, G = 0, M = 0, x0 = 0, narrow = false, side = false, seen = false, raf = 0, on = false, last = 0, drawn = 0, clock = still ? 99 : -0.4, time = 0;
    let from = -1, to = 0, px = -1e4, pull = 0, aim = 0; // from: the place before (-1: nothing yet), to: the place being built or shown
    // on a phone the middle of the place fills the width; beside the words it starts where they end (x0)
    const U = (x: number) => (narrow ? lerp(0.27, 0.77, x / W) : (x - x0) / (W - x0)), X = (u: number) => (narrow ? ((u - 0.27) / 0.5) * W : x0 + u * (W - x0));
    const sky = (s: number, u: number) => (side ? (u < 0 ? 0 : SKY[s](0.5 + (u - 0.5) * ZOOM[s]) * LOW[s]) : SKY[s](u));
    /** how far the place at u has changed (the light passes it, then it takes RISE to settle) */
    const turn = (u: number) => smooth((clock - ((U(0) - u) / (U(0) - U(W))) * RUN) / RISE);
    const height = (u: number) => {
      const k = turn(u), a = from < 0 ? 0 : sky(from, u); let h = lerp(a, sky(to, u), k);
      const half = (PLOT[1] - 0.5) / (side ? ZOOM[3] : 1); if (to === 3 && Math.abs(u - 0.5) < half) h = Math.max(h, k * (0.05 + 0.035 * Math.sin(time * 0.7 + u * 150) * Math.sin(time * 0.4 - u * 61)));
      return h + (h > 0.01 ? pull * 0.07 * Math.exp(-(((X(u) - px) / 90) ** 2)) : 0);
    };
    const tint = (u: number) => { const k = turn(u), c = (i: number) => { const q = ground(u), v = i < 0 ? null : TONES[i]; return v ? mix(q, v, 0.6) : q; }; return mix(c(from), c(to), k); };

    const layout = () => {
      const d = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = cv.clientHeight; narrow = W < 760; side = W >= 1000;
      x0 = side ? copy.getBoundingClientRect().right - el.getBoundingClientRect().left + 16 : 0;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
      G = H - (narrow ? 56 : 84); M = side ? Math.min(G - 150, (W - x0) * 0.74) : Math.min(G - (narrow ? 54 : 104), narrow ? 1e4 : W * 0.4); // room above the tallest roof for the stage lights
      label.style.left = `${X(0.5)}px`; label.style.bottom = `${H - G + M * 0.78 * (side ? LOW[3] : 1) + 14}px`;
      draw();
    };

    /** what only shows once a place has settled: its windows, its winding wheel, its stage lights, the pegged-out plot */
    const details = (s: number, a: number) => {
      if (a < 0.01) return;
      const m = side ? M * LOW[s] : M, y = (h: number) => G - h * m;
      const x = (u: number) => X(side ? 0.5 + (u - 0.5) / ZOOM[s] : u); g.lineWidth = narrow ? 1 : 1.4;
      if (s === 0) CITY.forEach(([l, r, h], b) => {
        if (x(l) < x0 - 1) return;
        const w = x(r) - x(l), n = Math.max(2, Math.round(w / (narrow ? 11 : 13))), p = w / n, rows = Math.floor((h * m * 0.74) / (p * 1.35));
        for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
          const id = (b * 31 + i * 17 + j * 7) % 11; if (id > 6) continue;
          const blink = id === 3 ? 0.55 + 0.45 * Math.sin(time * 0.5 + b + j) : 1; // a few windows go on and off, slowly
          g.fillStyle = rgba(id < 2 ? [190, 240, 255] : [255, 236, 190], 0.85 * a * blink); g.fillRect(x(l) + p * (i + 0.28), G - (j + 1) * p * 1.35, p * 0.44, p * 0.62);
        }
      });
      if (s === 1) {
        const cx = x(0.501), r = m * 0.075, cy = y(0.86) - r * 0.7; g.strokeStyle = rgba(mix(COL[0], WHITE, 0.4), a);
        g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
        for (let i = 0; i < 4; i++) { const q = time * 0.35 + (i * Math.PI) / 4; g.beginPath(); g.moveTo(cx - Math.cos(q) * r, cy - Math.sin(q) * r); g.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r); g.stroke(); }
        g.beginPath(); for (let i = 0; i < 5; i++) { const h0 = i * 0.165, h1 = h0 + 0.165, L = (h: number) => x(0.4545 + 0.0319 * (h / 0.86)), R = x(0.516); g.moveTo(L(h0), y(h0)); g.lineTo(R, y(h1)); g.moveTo(R, y(h0)); g.lineTo(L(h1), y(h1)); } g.stroke();
        [0.315, 0.63, 0.67, 0.817].forEach(u => halo(g, x(u), y(SKY[1](u)) - 2, narrow ? 12 : 20, COL[1], 0.7 * a));
      }
      if (s === 2) {
        const x0 = x(0.415), x1 = x(0.595);
        for (let i = 0; i < 6; i++) { // stage lights sweep the sky
          const bx = lerp(x0, x1, i / 5), by = y(0.8), q = -Math.PI / 2 + (i - 2.5) * 0.2 + 0.16 * Math.sin(time * 0.35 + i * 1.3), l = Math.min(by - 4, m * 0.5), c = COL[i % 3];
          const f = g.createRadialGradient(bx, by, 0, bx, by, l); f.addColorStop(0, rgba(c, 0.42 * a)); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f;
          g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(q - 0.07) * l, by + Math.sin(q - 0.07) * l); g.lineTo(bx + Math.cos(q + 0.07) * l, by + Math.sin(q + 0.07) * l); g.fill();
        }
        const f = g.createLinearGradient(x0, y(0.62), x1, y(0.2)); f.addColorStop(0, rgba(COL[0], 0.75 * a)); f.addColorStop(0.5, rgba(COL[1], 0.75 * a)); f.addColorStop(1, rgba(COL[2], 0.75 * a)); g.fillStyle = f; g.fillRect(x0, y(0.64), x1 - x0, m * 0.42);
        [[0.2, 0.368, 0.22, 0.6], [0.642, 0.81, 0.6, 0.22]].forEach(([u0, u1, h0, h1]) => { for (let i = 0; i <= 14; i++) { const v = i / 14, bx = x(lerp(u0, u1, v)), by = y(lerp(h0, h1, v) - Math.sin(Math.PI * v) * 0.12); g.fillStyle = rgba([255, 224, 160], (0.65 + 0.35 * Math.sin(time * 0.8 + i)) * a); g.beginPath(); g.arc(bx, by, narrow ? 1.4 : 2.2, 0, 7); g.fill(); } });
      }
      if (s === 3) {
        const x0 = x(PLOT[0]), x1 = x(PLOT[1]), y0 = y(0.78); g.strokeStyle = rgba(WHITE, 0.8 * a); g.setLineDash([9, 9]); g.lineDashOffset = -time * 6;
        g.strokeRect(x0, y0, x1 - x0, G - y0); g.setLineDash([]); g.lineWidth = narrow ? 1.6 : 2.2; g.strokeStyle = rgba([255, 199, 44], a);
        const k = narrow ? 12 : 18; g.beginPath(); [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, G, 1, -1], [x1, G, -1, -1]].forEach(([px, yy, sx, sy]) => { g.moveTo(px + sx * k, yy); g.lineTo(px, yy); g.lineTo(px, yy + sy * k); }); g.stroke();
        const cx = (x0 + x1) / 2, cy = (y0 + G) / 2, r = narrow ? 13 : 20; halo(g, cx, cy, r * 5, COL[1], (0.2 + 0.08 * Math.sin(time * 0.9)) * a); g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
      }
    };

    const draw = () => {
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      const gap = narrow ? 5 : 7.5, n = Math.floor(W / gap), per = 8;
      for (let i = 0; i < n; i += per) { // uprights, a few at a time: one colour each, and narrow for the graphics chip
        const u = U((i + per / 2) * gap), c = tint(u), m = new Path2D(), r = new Path2D();
        for (let j = i; j < Math.min(n, i + per); j++) { const x = (j + 0.5) * gap, h = height(U(x)) * M; if (h < 1) continue; m.moveTo(x, G); m.lineTo(x, G - h); r.moveTo(x, G + 3); r.lineTo(x, G + 3 + Math.min(h * 0.2, H - G - 6)); }
        const f = g.createLinearGradient(0, G - M, 0, G); f.addColorStop(0, rgba(c, 0.75)); f.addColorStop(1, rgba(c, 0.28)); g.strokeStyle = f; g.lineWidth = narrow ? 1 : 1.3; g.stroke(m);
        const b = g.createLinearGradient(0, G, 0, H); b.addColorStop(0, rgba(c, 0.3)); b.addColorStop(0.8, rgba(c, 0)); g.strokeStyle = b; g.stroke(r); // its reflection
        // the roofline
        g.strokeStyle = rgba(mix(c, WHITE, 0.25), 0.95); g.lineWidth = narrow ? 1.5 : 2.1; g.lineJoin = 'round'; g.beginPath();
        for (let x = i * gap; x <= (i + per) * gap + 0.01; x += 1.5) { const yy = G - height(U(x)) * M; if (x === i * gap) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke();
      }
      const lit = g.createLinearGradient(0, 0, W, 0); [0, 0.5, 1].forEach((v, i) => lit.addColorStop(v, rgba(COL[i], 0.9))); g.fillStyle = lit; g.fillRect(0, G, from < 0 && !still ? W * clamp(clock / RUN) : W, 2);
      const settled = clamp((clock - RUN - RISE * 0.5) / 0.9), leaving = from >= 0 ? 1 - clamp(clock / 0.5) : 0;
      if (from >= 0) details(from, leaving); details(to, settled); label.style.opacity = String(to === 3 ? settled : from === 3 ? leaving : 0);
      if (!still && clock > 0 && clock < RUN + 0.2) { const x = (clock / RUN) * W; halo(g, x, G, narrow ? 60 : 120, WHITE, 0.22); spark(g, x, G, narrow ? 16 : 26, COL[1], 1); }
    };

    const tick = (ms: number) => {
      const dt = Math.min(0.05, (ms - (last || ms)) / 1000); last = ms;
      if (on) {
        time += dt; clock += dt; pull += (aim - pull) * (1 - Math.exp(-dt * 5));
        if (clock > RUN + RISE + HOLD[to]) { from = to; to = (to + 1) % SCENES.length; clock = 0; setNow(to); }
        const busy = clock < RUN + RISE + 0.6 || Math.abs(aim - pull) > 0.01 || aim > 0;
        if (ms - drawn >= (busy ? PACE.draw : PACE.sparks)) { draw(); drawn = ms; }
      } else last = 0;
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    layout();
    const ro = new ResizeObserver(layout); ro.observe(el);
    const io = new IntersectionObserver(es => { const e = es[es.length - 1]; seen ||= e.intersectionRatio >= 0.5; on = seen && e.isIntersecting && !still; // first time: once half of it shows
      if (on && !raf) raf = requestAnimationFrame(tick); }, { threshold: [0, 0.25, 0.5], rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; px = e.clientX - el.getBoundingClientRect().left; aim = 1; }, leave = () => { aim = 0; };
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, []);

  return (
    <div className="ns" ref={root} aria-hidden="true">
      <canvas />
      <span className="ns-plot">{NAMES[3]}</span>
      <p className="container ns-names">{NAMES.map((n, i) => <span key={n} className={i === now ? 'is-on' : undefined}>{n}</span>)}</p>
    </div>
  );
}

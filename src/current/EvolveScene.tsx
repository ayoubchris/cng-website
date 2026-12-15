import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { t as copy } from '../i18n';
import { COL, RIBBON, bandY, battery, bez, buildings, clamp, dbez, genset, lerp, panel, reducedMotion, rgba, runUp, skyGlow, smooth, spark, strands, type Box, type Sky } from './kit';

/**
 * Built to evolve: ribbons of light leave a genset, a solar table and a battery, twist into one cable and draw the site.
 * Each source added makes the site bigger. Plays through once when it comes into view, then the buttons take over.
 */
type Run = { half: number; p: [number, number, number, number]; q: [number, number, number, number] };
type Layout = { s: number; tall: boolean; gen: Box; pan: Box; bat: Box; sky: Sky; sun: { x: number; y: number; r: number }; run: Run[] };
const TONES = ['var(--diesel)', 'var(--solar)', 'var(--storage)'];

export function EvolveScene() {
  const root = useRef<HTMLDivElement>(null);
  const target = useRef(-1);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState(-1);
  const go = (k: number) => { target.current = k; setStep(k); };

  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, g = cv.getContext('2d')!;
    const head = el.querySelector<HTMLElement>('h2')!, bar = el.querySelector<HTMLElement>('.es-steps')!, out = el.querySelector<HTMLElement>('.es-out')!;
    const tags = [...el.querySelectorAll<HTMLElement>('.es-tag')], still = reducedMotion();
    let W = 0, H = 0, L: Layout, raf = 0, on = false, seen = false, last = 0, time = 0;
    const prog = [0, 0, 0];
    const put = (n: HTMLElement, x: number, y: number) => { n.style.transform = `translate(${x}px, ${y}px)`; };

    const layout = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = el.clientWidth; H = el.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      const tall = W < 760 || W / H < 1.2, m = head.offsetLeft, barTop = bar.offsetTop;
      let s: number, gen: Box, pan: Box, bat: Box, sky: Sky, sun: Layout['sun'];
      if (!tall) {
        s = Math.min(W / 1440, H / 860);
        gen = { x: m, y: H * 0.555, w: 350 * s, h: 150 * s };
        pan = { x: W * 0.575 - 135 * s, y: H * 0.415 - 118 * s, w: 270 * s, h: 118 * s };
        bat = { x: Math.max(W * 0.315, bar.offsetLeft + bar.offsetWidth + 56 * s), y: H * 0.795, w: 262 * s, h: 118 * s };
        sky = { x: W * 0.67, w: W * 0.305, y: H * 0.735, h: H * 0.47, band: 128 * s };
        sun = { x: W * 0.575 + 84 * s, y: pan.y - 88 * s, r: 36 * s };
      } else {
        const cw = (W - m * 2 - 32) / 3, base = head.offsetTop + head.offsetHeight + 34 + cw * 0.85, by = H - barTop;
        s = Math.min(1.5, W / 375) * 0.39;
        gen = { x: m + cw * 0.06, y: base - cw * 0.42, w: cw * 0.94, h: cw * 0.42 };
        bat = { x: W - m - cw * 0.94, y: base - cw * 0.42, w: cw * 0.9, h: cw * 0.42 };
        pan = { x: W / 2 - cw * 0.46, y: base - cw * 0.4, w: cw * 0.92, h: cw * 0.4 };
        sky = { x: W * 0.19, w: W - m - W * 0.19, y: H - by - 100, h: (H - by - 100 - base) * 0.5, band: 46 };
        sun = { x: W / 2 + cw * 0.24, y: pan.y - cw * 0.22, r: cw * 0.1 };
      }
      const G = { x: sky.x, y: sky.y + sky.band * 0.62 }, r = tall ? 0.34 * W : 0.17 * W;
      const ports = tall
        ? [[gen.x + gen.w / 2, gen.y + gen.h, 0, 1, gen.w * 0.46, 0.5], [pan.x + pan.w / 2, pan.y + pan.h, 0, 1, pan.w * 0.47, 0.42], [bat.x + bat.w / 2, bat.y + bat.h, 0, 1, bat.w * 0.46, 0.5]]
        : [[gen.x + gen.w, gen.y + gen.h * 0.5, 1, 0, gen.h * 0.4, 0.34], [pan.x + pan.w / 2, pan.y + pan.h, 0, 1, pan.w * 0.48, 0.5], [bat.x + bat.w, bat.y + bat.h * 0.5, 1, 0, bat.h * 0.38, 0.3]];
      const run = ports.map(([x, y, dx, dy, half, pull], k): Run => {
        const D = Math.hypot(G.x - x, G.y - y) * pull, back = tall ? r : [r, r * 0.55, r * 0.95][k];
        return { half, p: [x, x + dx * D, G.x - back, G.x], q: [y, y + dy * D, G.y, G.y] };
      });
      L = { s, tall, gen, pan, bat, sky, sun, run };
      if (tall) [gen.x, pan.x, bat.x].forEach((x, i) => put(tags[i], x, gen.y - gen.h * 0.64 - 18));
      else { put(tags[0], gen.x, gen.y + gen.h + 22 * s); put(tags[1], pan.x + pan.w * 0.14, pan.y - 30 * s); put(tags[2], bat.x, bat.y - 30 * s); }
      if (tall) put(tags[3], sky.x + sky.w - tags[3].offsetWidth, sky.y - sky.h - 10);
      else put(tags[3], sky.x + sky.w - tags[3].offsetWidth, sky.y - sky.h * 0.96 - 24);
      // where the page's cable picks the power up again
      Object.assign(out.style, { left: `${sky.x}px`, top: `${sky.y + sky.band + 8 * s}px`, width: `${sky.w}px` });
    };

    const spot = (k: number, u: number, by: number, v: number) => {
      const r = L.run[k], cx = bez(...r.p, v), cy = bez(...r.q, v), wide = !L.tall;
      let tx = dbez(...r.p, v), ty = dbez(...r.q, v); const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
      const env = Math.sin(Math.PI * v), amp = wide ? 62 * L.s : (24 * W) / 375;
      const turn = [1.9, 1.3, wide ? 0.9 : 1][k] * Math.PI * smooth(v) + env * 0.55 * Math.sin(time * 0.3 + k * 2);
      const half = lerp(r.half, amp * 0.8, smooth(v)) + env * amp * (k === 2 && wide ? -0.1 : 0.35);
      const lane = Math.sin(v * 6.2 - time * 0.28 + k * 2.09) * amp * (k === 2 && wide ? 0.3 : 0.62) * Math.sin(Math.PI * smooth((v - 0.25) / 0.75));
      const off = (k === 1 || !wide ? -1 : 1) * u * half * Math.cos(turn + u * 0.9 * env) + lane;
      return [cx - ty * off, lerp(cy + tx * off, by, smooth((v - 0.7) / 0.3))];
    };

    const draw = () => {
      const { sky, s: z, tall } = L, steps = tall ? 44 : 64;
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      skyGlow(g, sky, prog);
      [0, 2, 1].forEach(k => {
        const p = prog[k]; if (p < 0.002) return;
        const list = strands[k], leg = smooth((p - 0.1) / 0.5);
        g.lineCap = 'round';
        list.forEach((q, i) => {
          const edge = i < 2 || i > list.length - 3, by = bandY(sky, q, z);
          g.strokeStyle = rgba(RIBBON[k], edge ? 1 : 0.6); g.lineWidth = (edge ? 2 : 1.15) * (tall ? 0.8 : Math.max(0.8, z));
          g.beginPath();
          for (let j = 0; j <= steps; j++) { const v = Math.min(j / steps, leg), [x, y] = spot(k, q.u, by, v); if (j) g.lineTo(x, y); else g.moveTo(x, y); if (v < j / steps) break; }
          if (leg > 0.999) runUp(g, sky, q, p, z);
          g.stroke();
        });
      });
      buildings(g, sky, prog, time, z);
      [0, 1, 2].forEach(k => {
        const a = smooth(prog[k] / 0.16); tags[k].style.opacity = String(a); if (a < 0.01) return;
        g.globalAlpha = a;
        if (k === 0) genset(g, L.gen, time, z, tall ? 7 : 15); else if (k === 1) panel(g, L.pan, L.sun, time, z); else battery(g, L.bat, prog[2], z);
        g.globalAlpha = 1;
      });
      tags[3].style.opacity = String(smooth((prog[0] - 0.75) / 0.2));
      if (!still) for (let n = 0; n < 9; n++) {
        const k = n % 3; if (prog[k] < 0.98) continue;
        const list = strands[k], q = list[(n * 17 + 9) % list.length], by = bandY(sky, q, z), a = (n * 0.31 + time * 0.06) % 1.25;
        const [x, y] = a <= 1 ? spot(k, q.u, by, a) : [lerp(sky.x, sky.x + q.x * sky.w, (a - 1) / 0.25), by];
        spark(g, x, y, tall ? 8 : 17 * z, COL[k], Math.min(1, a * 12, (1.25 - a) * 12));
      }
    };

    const tick = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      if (on) {
        if (!still) time += dt;
        prog.forEach((p, i) => { prog[i] = still ? +(i <= target.current) : clamp(p + (i <= target.current ? dt / 4 : -dt / 1.6)); });
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    layout();
    const ro = new ResizeObserver(layout); ro.observe(el);
    document.fonts?.ready.then(layout);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (e.intersectionRatio < 0.5 || seen) return;
      seen = true;
      if (still) go(2); else { go(0); timers.current = [window.setTimeout(() => go(1), 4600), window.setTimeout(() => go(2), 9000)]; }
    }, { threshold: [0, 0.51] });
    io.observe(el); raf = requestAnimationFrame(tick);
    const pending = timers;
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); pending.current.forEach(clearTimeout); };
  }, []);

  const c = copy.evolve;
  return (
    <div className="es" ref={root}>
      <canvas aria-hidden="true" />
      <h2 className="es-title">{c.heading}</h2>
      {[...c.tags, c.yourSite].map((tag, i) => <p key={tag} className="es-tag" style={{ '--c': TONES[i] ?? '#fff' } as CSSProperties}>{tag}</p>)}
      <i className="es-out" data-flow="b-start" />
      <div className="es-steps" role="group" aria-label={c.tabsLabel}>
        {c.steps.map((s, i) => (
          <button key={s.tab} type="button" className={i <= step ? 'is-on' : undefined} style={{ '--c': TONES[i] } as CSSProperties} aria-pressed={i === step}
            onClick={() => { timers.current.forEach(clearTimeout); go(i); }}>{s.tab}</button>
        ))}
      </div>
      <p className="es-caption" aria-live="polite">{step >= 0 ? c.steps[step].title : ''}</p>
    </div>
  );
}

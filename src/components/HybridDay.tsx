import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COLORS } from '../hero3d/state';
import { t } from '../i18n';

/**
 * "Built to evolve": one illustrative day of a site's power, in three plant setups.
 * Gensets only, then a solar field beside them, then solar plus batteries.
 * The curves are a simple model (a mine-like load, a clear-sky sun), drawn for the idea, not from site data;
 * the page says so under the chart. No figures are shown, only hours of the day.
 */

const STEP = 0.5; // hours between samples
const HOURS = Array.from({ length: 24 / STEP + 1 }, (_, i) => i * STEP);
const gauss = (h: number, mu: number, sd: number) => Math.exp(-((h - mu) ** 2) / (2 * sd * sd));
const LOAD = HOURS.map(h => 0.56 + 0.15 * gauss(h, 13, 3.6) + 0.07 * gauss(h, 19.5, 1.4));
const SUN = HOURS.map(h => (h > 6 && h < 18.5 ? Math.sin((Math.PI * (h - 6)) / 12.5) ** 1.4 : 0));

type Mix = { solar: number[]; storage: number[]; diesel: number[]; charge: number[] };

function mixFor(step: number): Mix {
  const zero = HOURS.map(() => 0);
  if (step === 0) return { solar: zero, storage: zero, diesel: [...LOAD], charge: zero };
  if (step === 1) {
    // without storage a genset keeps spinning as reserve, so solar never carries the whole load
    const solar = HOURS.map((_, i) => Math.min(LOAD[i] * 0.86, 0.86 * SUN[i]));
    return { solar, storage: zero, diesel: LOAD.map((l, i) => l - solar[i]), charge: zero };
  }
  // larger field plus batteries: midday surplus charges them, and they run the site after sunset
  const gen = SUN.map(s => 1.3 * s);
  const solar = HOURS.map((_, i) => Math.min(LOAD[i], gen[i]));
  const charge = HOURS.map((_, i) => gen[i] - solar[i]);
  let energy = charge.reduce((a, c) => a + c * STEP, 0) * 0.9;
  const storage = HOURS.map(() => 0);
  const n = HOURS.length - 1;
  // discharge from mid-afternoon onward, through midnight into the small hours, until the batteries are empty
  for (let k = 0; k < n && energy > 0; k++) {
    const i = (30 + k) % n; // start at 15:00
    const deficit = LOAD[i] - solar[i];
    if (deficit <= 0) continue;
    const take = Math.min(deficit, energy / STEP);
    storage[i] = take;
    energy -= take * STEP;
  }
  storage[n] = storage[0];
  return { solar, storage, diesel: LOAD.map((l, i) => Math.max(0, l - solar[i] - storage[i])), charge };
}

const MIXES = [0, 1, 2].map(mixFor);
const share = (m: Mix) => m.diesel.reduce((a, b) => a + b, 0) / LOAD.reduce((a, b) => a + b, 0);

// chart geometry (viewBox units)
const W = 760, H = 340, X0 = 44, X1 = 744, Y0 = 296, YMAX = 1.4, PLOT = 272;
const x = (h: number) => X0 + (h / 24) * (X1 - X0);
const y = (v: number) => Y0 - (v / YMAX) * PLOT;
const line = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(HOURS[i]).toFixed(1)} ${y(v).toFixed(1)}`).join('');
const band = (lo: number[], hi: number[]) => {
  const top = hi.map((v, i) => `${i ? 'L' : 'M'}${x(HOURS[i]).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const bottom = lo
    .map((v, i) => [i, v] as const)
    .reverse()
    .map(([i, v]) => `L${x(HOURS[i]).toFixed(1)} ${y(v).toFixed(1)}`)
    .join('');
  return `${top}${bottom}Z`;
};
const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i]);

function paths(m: Mix) {
  const s = m.solar;
  const ss = add(s, m.storage);
  const sd = add(ss, m.diesel);
  return {
    solar: band(HOURS.map(() => 0), s),
    storage: band(s, ss),
    diesel: band(ss, sd),
    charge: band(LOAD, add(LOAD, m.charge))
  };
}

const lerpMix = (a: Mix, b: Mix, p: number): Mix => ({
  solar: a.solar.map((v, i) => v + (b.solar[i] - v) * p),
  storage: a.storage.map((v, i) => v + (b.storage[i] - v) * p),
  diesel: a.diesel.map((v, i) => v + (b.diesel[i] - v) * p),
  charge: a.charge.map((v, i) => v + (b.charge[i] - v) * p)
});

const TICKS = [0, 6, 12, 18, 24];

export function HybridDay() {
  const copy = t.evolve;
  const [step, setStep] = useState(0);
  const touched = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<Mix>(MIXES[0]);
  const els = useRef<Record<'solar' | 'storage' | 'diesel' | 'charge', SVGPathElement | null>>({ solar: null, storage: null, diesel: null, charge: null });
  const meter = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // move the drawing from whatever is on screen to the chosen setup
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = shown.current;
    const to = MIXES[step];
    const paint = (m: Mix) => {
      shown.current = m;
      const d = paths(m);
      (Object.keys(d) as (keyof typeof d)[]).forEach(k => els.current[k]?.setAttribute('d', d[k]));
      if (meter.current) meter.current.style.transform = `scaleX(${share(m).toFixed(3)})`;
    };
    if (reduce) {
      paint(to);
      return;
    }
    const prog = { p: 0 };
    const tween = gsap.to(prog, { p: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: () => paint(lerpMix(from, to, prog.p)) });
    return () => { tween.kill(); };
  }, [step]);

  // the first time the chart comes into view, it walks through the three setups once on its own
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !root.current) return;
    const calls: gsap.core.Tween[] = [];
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 62%',
      once: true,
      onEnter: () => {
        calls.push(gsap.delayedCall(0.9, () => { if (!touched.current) setStep(1); }));
        calls.push(gsap.delayedCall(3.6, () => { if (!touched.current) setStep(2); }));
      }
    });
    return () => { st.kill(); calls.forEach(c => c.kill()); };
  }, []);

  const choose = (i: number) => {
    touched.current = true;
    setStep(i);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (step + dir + 3) % 3;
    choose(next);
    tabs.current[next]?.focus();
  };

  const s = copy.steps[step];
  const first = paths(MIXES[0]);

  return (
    <div className="hday" ref={root}>
      <div className="hday-side">
        <div className="hday-tabs" role="tablist" aria-label={copy.tabsLabel}>
          {copy.steps.map((st, i) => (
            <button
              key={st.tab}
              ref={el => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`hday-tab-${i}`}
              aria-selected={i === step}
              aria-controls="hday-panel"
              tabIndex={i === step ? 0 : -1}
              className={`hday-tab${i === step ? ' is-active' : ''}`}
              onClick={() => choose(i)}
              onKeyDown={onKey}
            >
              {st.tab}
            </button>
          ))}
        </div>
        <div className="hday-text" id="hday-panel" role="tabpanel" aria-labelledby={`hday-tab-${step}`} aria-live="polite">
          <h3 className="h3" key={`t${step}`}>{s.title}</h3>
          <p className="body" key={`b${step}`}>{s.body}</p>
        </div>
        <ul className="hday-legend">
          <li style={{ '--c': COLORS.diesel } as CSSProperties}>{copy.legend.diesel}</li>
          <li style={{ '--c': COLORS.solar } as CSSProperties}>{copy.legend.solar}</li>
          <li style={{ '--c': COLORS.storage } as CSSProperties} className={step < 2 ? 'is-off' : undefined}>{copy.legend.storage}</li>
          <li className="is-line">{copy.legend.load}</li>
        </ul>
        <div className="hday-meter">
          <span className="hday-meter-label">{copy.meter}</span>
          <span className="hday-meter-track"><span className="hday-meter-fill" ref={meter} /></span>
        </div>
      </div>

      <figure className="hday-figure">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={copy.chartAria}>
          {/* night either side of the solar day */}
          <rect className="hday-night" x={x(0)} y={y(YMAX)} width={x(6) - x(0)} height={Y0 - y(YMAX)} />
          <rect className="hday-night" x={x(18.5)} y={y(YMAX)} width={x(24) - x(18.5)} height={Y0 - y(YMAX)} />
          {[0.35, 0.7, 1.05].map(v => (
            <line key={v} className="hday-grid" x1={X0} x2={X1} y1={y(v)} y2={y(v)} />
          ))}
          <path ref={el => { els.current.charge = el; }} className="hday-charge" d={first.charge} />
          <path ref={el => { els.current.solar = el; }} d={first.solar} fill={COLORS.solar} />
          <path ref={el => { els.current.storage = el; }} d={first.storage} fill={COLORS.storage} />
          <path ref={el => { els.current.diesel = el; }} d={first.diesel} fill={COLORS.diesel} />
          <path className="hday-load" d={line(LOAD)} />
          <line className="hday-axis" x1={X0} x2={X1} y1={Y0} y2={Y0} />
          {TICKS.map(h => (
            <text key={h} className="hday-tick" x={x(h)} y={Y0 + 26} textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>
              {`${String(h).padStart(2, '0')}:00`}
            </text>
          ))}
          <text className="hday-charge-label" x={x(12)} y={y(1.22)} textAnchor="middle" opacity={step === 2 ? 1 : 0}>{copy.legend.charge}</text>
        </svg>
        <figcaption className="hday-note">{copy.note}</figcaption>
      </figure>
    </div>
  );
}

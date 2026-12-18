import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { t } from '../i18n';
import { Battery, Genset, Solar } from './LightArt';
import { clamp, lerp, reducedMotion, smooth } from './kit';

/**
 * "Day and night, our own crews keep the plant running." One plant, one sky: as you scroll, the sun crosses and sets,
 * the moon comes up and the floodlights come on. The panels rest at night; the gensets never change.
 * Nothing moves by itself. Reduced motion: sun and moon both up, still.
 */
type Machine = { x: number; y: number; w: number; h: number };
type Scene = { w: number; h: number; ground: number; rx: number; ry: number; r: number; solar: Machine; gensets: Machine[]; battery: Machine; masts: [x: number, h: number][]; crew: [x: number, h: number][] };
const WIDE: Scene = {
  w: 1440, h: 690, ground: 640, rx: 590, ry: 550, r: 30,
  solar: { x: 262, y: 548, w: 220, h: 68 }, gensets: [{ x: 540, y: 574, w: 146, h: 66 }, { x: 712, y: 574, w: 146, h: 66 }, { x: 884, y: 574, w: 146, h: 66 }], battery: { x: 1080, y: 580, w: 124, h: 60 },
  masts: [[228, 168], [1236, 168]], crew: [[508, 38], [1050, 38]]
};
const PHONE: Scene = {
  w: 375, h: 570, ground: 520, rx: 166, ry: 455, r: 15,
  solar: { x: 42, y: 482, w: 88, h: 28 }, gensets: [{ x: 154, y: 478, w: 94, h: 42 }], battery: { x: 268, y: 483, w: 72, h: 37 },
  masts: [[30, 96], [350, 96]], crew: [[141, 23], [257, 23]]
};

function Sky({ s, id }: { s: Scene; id: string }) {
  const root = useRef<SVGSVGElement>(null), { ground: G, rx, ry, r } = s, cx = s.w / 2, phone = s.w < 760;

  useEffect(() => {
    const svg = root.current!, host = svg.closest<HTMLElement>('.dn')!, sun = svg.querySelector<SVGGElement>('.dn-sun')!, moon = svg.querySelector<SVGGElement>('.dn-moon')!;
    const place = (g: SVGGElement, deg: number) => { const a = (deg * Math.PI) / 180; g.setAttribute('transform', `translate(${(cx + Math.cos(a) * rx).toFixed(1)} ${(G - Math.sin(a) * ry).toFixed(1)})`); };
    /** where the sun and the moon stand, in degrees from the right horizon, and how dark it is */
    const show = (sunAt: number, moonAt: number, night: number) => {
      place(sun, sunAt); place(moon, moonAt);
      host.style.setProperty('--night', night.toFixed(3)); host.style.setProperty('--dusk', Math.exp(-(((sunAt - 4) / 22) ** 2)).toFixed(3));
    };
    if (reducedMotion()) { show(42, 138, 0.6); return; }
    const at = (p: number) => show(lerp(150, -14, p / 0.58), lerp(194, 72, clamp((p - 0.46) / 0.54)), smooth((p - 0.4) / 0.24));
    const q = { p: 0 }; at(0);
    const tw = gsap.to(q, { p: 1, ease: 'none', onUpdate: () => at(q.p), scrollTrigger: { trigger: svg, start: 'top 42%', end: 'bottom 55%', scrub: 0.8 } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [cx, G, rx, ry]);

  return (
    <svg ref={root} className={`dn-art ${phone ? 'is-phone' : 'is-wide'}`} viewBox={`0 0 ${s.w} ${s.h}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}-up`}><rect x={-s.w} y={-400} width={s.w * 3} height={G + 400} /></clipPath>
        <radialGradient id={`${id}-s`}><stop offset="0" stopColor="#ffd23f" stopOpacity="0.42" /><stop offset="0.35" stopColor="#ff9a2e" stopOpacity="0.13" /><stop offset="1" stopColor="#ff9a2e" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-m`}><stop offset="0" stopColor="#cfe0ff" stopOpacity="0.28" /><stop offset="1" stopColor="#cfe0ff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffecbe" stopOpacity="0.3" /><stop offset="1" stopColor="#ffecbe" stopOpacity="0.02" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}-up)`}>
        <g className="dn-stars">{Array.from({ length: phone ? 26 : 70 }, (_, i) => <circle key={i} cx={((i * 0.7548777) % 1) * s.w} cy={((i * 0.5698403) % 1) * G * 0.82} r={(phone ? 0.7 : 1) + (i % 3) * 0.35} opacity={0.25 + (i % 4) * 0.15} />)}</g>
        <path className="dn-arc" d={`M${cx - rx} ${G}A${rx} ${ry} 0 0 1 ${cx + rx} ${G}`} />
        <g className="dn-sun">
          <circle r={r * 9} fill={`url(#${id}-s)`} />
          <circle className="dn-disc" r={r} />
          <path d={Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2, o = k % 2 ? 1.62 : 1.9; return `M${(Math.cos(a) * r * 1.32).toFixed(1)} ${(Math.sin(a) * r * 1.32).toFixed(1)}L${(Math.cos(a) * r * o).toFixed(1)} ${(Math.sin(a) * r * o).toFixed(1)}`; }).join('')} />
        </g>
        <g className="dn-moon">
          <circle r={r * 6} fill={`url(#${id}-m)`} />
          <path d={`M${r * 0.35} ${-r * 0.94}A${r} ${r} 0 1 0 ${r * 0.94} ${r * 0.35}A${r * 0.78} ${r * 0.78} 0 0 1 ${r * 0.35} ${-r * 0.94}Z`} />
        </g>
      </g>
      {s.masts.map(([x, h]) => { // a floodlight on each side, aimed at the plant
        const d = x < cx ? 1 : -1, a = h * 0.1;
        return (
          <g key={x} className="dn-mast">
            <path className="dn-beam" d={`M${x + a * d} ${G - h}L${x + h * 1.1 * d} ${G}H${x + h * 3.1 * d}Z`} fill={`url(#${id}-b)`} />
            <path d={`M${x} ${G}V${G - h}M${x - a} ${G - h}H${x + a}`} />
            <circle className="dn-lamp" cx={x + a * d} cy={G - h} r={phone ? 2.4 : 4.5} />
          </g>
        );
      })}
      <g className="dn-panels"><Solar {...s.solar} sun={false} i={0} /></g>
      {s.gensets.map((g, i) => <Genset key={g.x} {...g} i={i + 1} />)}
      <Battery {...s.battery} i={4} />
      {s.crew.map(([x, h]) => ( // the crew
        <g key={x} className="dn-crew">
          <circle cx={x} cy={G - h * 0.87} r={h * 0.13} />
          <path d={`M${x - h * 0.17} ${G - h * 0.87}H${x + h * 0.17}M${x} ${G - h * 0.72}V${G - h * 0.36}L${x - h * 0.13} ${G}M${x} ${G - h * 0.36}L${x + h * 0.13} ${G}M${x - h * 0.2} ${G - h * 0.4}L${x} ${G - h * 0.66}L${x + h * 0.24} ${G - h * 0.5}`} />
        </g>
      ))}
    </svg>
  );
}

export function DayNight() {
  return (
    <section className="dn" aria-label={t.nightLabel} data-dark data-power>
      <div className="dn-in">
        <Sky s={WIDE} id="dn-w" />
        <Sky s={PHONE} id="dn-p" />
        <p className="dn-text" data-reveal>{t.nightText}</p>
      </div>
    </section>
  );
}

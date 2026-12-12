import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
import { t } from '../i18n';

/**
 * Footprint figure: one regional hub and the kinds of site it serves, drawn as a plan.
 * No places are named (CLAUDE.md). On first view the spokes draw out from the hub and one pulse reaches each site;
 * after that, choosing a site type (on the figure or in the list under it) sends one pulse down its spoke
 * and says what the hub runs there. Nothing loops.
 */

const SANS = "'Inter Variable', Inter, system-ui, sans-serif";
const HUB = { x: 260, y: 236 };
const sites = [
  { x: 108, y: 106, color: '#ff9a2e', ly: -22 },
  { x: 418, y: 92, color: '#3d9bff', ly: -22 },
  { x: 446, y: 318, color: '#59d6ff', ly: 34 },
  { x: 112, y: 362, color: '#ffd23f', ly: 34 },
  { x: 292, y: 428, color: '#1fe0c0', ly: 34 }
];

export function HubMap() {
  const copy = t.hub;
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const first = useRef(true);

  // first view: draw the plan from the hub outward
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setReady(true); return; }
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onComplete: () => setReady(true) });
    tl.from(q('.hub-ring'), { scale: 0.6, autoAlpha: 0, transformOrigin: `${HUB.x}px ${HUB.y}px`, duration: 0.9, stagger: 0.1 })
      .from(q('.hub-core'), { autoAlpha: 0, scale: 0.8, transformOrigin: `${HUB.x}px ${HUB.y}px`, duration: 0.5 }, 0.1)
      .from(q('.hub-spoke'), { drawSVG: 0, duration: 0.7, stagger: 0.06, ease: 'power1.inOut' }, 0.35)
      .from(q('.hub-node'), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.45, stagger: 0.06 }, 0.7)
      .add(() => q('.hub-pulse').forEach((dot, i) => pulse(dot as unknown as SVGCircleElement, i, i * 0.1)), 1);
    const st = ScrollTrigger.create({ trigger: el, start: 'top 75%', once: true, onEnter: () => tl.play() });
    return () => { st.kill(); tl.kill(); };
  }, []);

  // each later choice sends one pulse to that site
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!svg.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dot = svg.current.querySelectorAll<SVGCircleElement>('.hub-pulse')[active];
    if (dot) pulse(dot, active, 0);
  }, [active]);

  const pulse = (dot: SVGCircleElement, i: number, delay: number) => {
    const s = sites[i];
    const ring = svg.current?.querySelectorAll<SVGCircleElement>('.hub-ping')[i];
    gsap.killTweensOf(dot);
    gsap
      .timeline({ delay })
      .set(dot, { attr: { cx: HUB.x, cy: HUB.y }, opacity: 1 })
      .to(dot, { attr: { cx: s.x, cy: s.y }, duration: 0.8, ease: 'power2.inOut' })
      .to(dot, { opacity: 0, duration: 0.2 }, '-=0.1');
    if (ring) gsap.fromTo(ring, { attr: { r: 8 }, opacity: 0.9 }, { attr: { r: 26 }, opacity: 0, duration: 1, ease: 'power2.out', delay: delay + 0.7 });
  };

  return (
    <div className={`hubmap${ready ? ' is-ready' : ''}`}>
      <div className="hub-art">
        <svg ref={svg} viewBox="0 0 520 500" width="100%" height="100%" role="img" aria-label={copy.aria}>
          <defs>
            <pattern id="hubGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.8" /></pattern>
            <radialGradient id="hubFade" cx="50%" cy="48%" r="55%"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
            <mask id="hubMask"><rect width="520" height="500" fill="url(#hubFade)" /></mask>
            <radialGradient id="hubGlow"><stop offset="0" stopColor="#FFC72C" stopOpacity="0.32" /><stop offset="1" stopColor="#FFC72C" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="520" height="500" fill="url(#hubGrid)" mask="url(#hubMask)" />
          <circle className="hub-ring" cx={HUB.x} cy={HUB.y} r="110" fill="none" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 6" />
          <circle className="hub-ring" cx={HUB.x} cy={HUB.y} r="180" fill="none" stroke="rgba(255,255,255,0.1)" strokeDasharray="2 6" />
          <circle className="hub-ring" cx={HUB.x} cy={HUB.y} r="236" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 6" />
          {sites.map((s, i) => (
            <path
              key={`s${i}`}
              className={`hub-spoke${i === active ? ' is-active' : ''}`}
              d={`M${HUB.x} ${HUB.y} L${s.x} ${s.y}`}
              stroke={s.color}
              strokeLinecap="round"
              fill="none"
            />
          ))}
          {sites.map((s, i) => (
            <circle key={`p${i}`} className="hub-pulse" cx={HUB.x} cy={HUB.y} r="3.5" fill={s.color} opacity="0" />
          ))}
          <g className="hub-core">
            <circle cx={HUB.x} cy={HUB.y} r="70" fill="url(#hubGlow)" />
            <rect x={HUB.x - 22} y={HUB.y - 22} width="44" height="44" rx="10" fill="#FFC72C" />
            <path d={`M${HUB.x - 9} ${HUB.y} H${HUB.x + 9} M${HUB.x} ${HUB.y - 9} V${HUB.y + 9}`} stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
            <text x={HUB.x} y={HUB.y + 48} textAnchor="middle" fontFamily={SANS} fontSize="13" fontWeight="600" fill="#FFFFFF">{copy.hub}</text>
          </g>
          {sites.map((s, i) => (
            <g
              key={`n${i}`}
              className={`hub-node${i === active ? ' is-active' : ''}`}
              style={{ '--c': s.color } as CSSProperties}
              onClick={() => setActive(i)}
            >
              <circle className="hub-ping" cx={s.x} cy={s.y} r="8" fill="none" stroke={s.color} strokeWidth="1.2" opacity="0" />
              <circle className="hub-hit" cx={s.x} cy={s.y} r="30" fill="transparent" />
              <circle className="hub-halo" cx={s.x} cy={s.y} r="14" fill={s.color} />
              <circle cx={s.x} cy={s.y} r="6" fill={s.color} />
              <text x={s.x} y={s.y + s.ly} textAnchor="middle" fontFamily={SANS} fontSize="13.5" fontWeight="500">{copy.labels[i]}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="hub-panel">
        <div className="hub-picks" role="group" aria-label={copy.pick}>
          {copy.labels.map((l, i) => (
            <button
              key={l}
              type="button"
              className={`hub-pick${i === active ? ' is-active' : ''}`}
              style={{ '--c': sites[i].color } as CSSProperties}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <i />{l}
            </button>
          ))}
        </div>
        <p className="hub-detail" aria-live="polite" key={active}>
          <strong>{copy.labels[active]}.</strong> {copy.details[active]}
        </p>
      </div>
    </div>
  );
}

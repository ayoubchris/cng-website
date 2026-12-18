import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { iso, type P } from './LightArt';
import { COL, clamp, reducedMotion, rgba, smooth } from './kit';

/**
 * From How it works to Who we serve: the finished plant sends its power out. Three thin wires leave the plant's own
 * tower and walk down the page on pylons that get taller as they come towards you, into the night, and reach the city
 * as it lights up. Scrolling pays the wires out; nothing moves by itself.
 *   wide   drawn in the plant drawing's own units, inside its resting box (.cur-how-end), so the wires start on the tower
 *   phone  its own strip between the two sections
 * Reduced motion: drawn complete, still.
 */

type Line = { from: P[]; pylons: { x: number; y: number; h: number }[]; to: P[]; box: string; fade: [number, number] };

const arm = (h: number) => h * 0.15;
/** where the three wires hang on a pylon: left arm, top, right arm */
const hooks = ({ x, y, h }: { x: number; y: number; h: number }): P[] => [[x - arm(h), y + h * 0.16], [x, y], [x + arm(h), y + h * 0.16]];
/** one wire through its hooks, sagging between them */
const wire = (at: P[]) => at.map(([x, y], i) => {
  if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const [px, py] = at[i - 1], len = Math.hypot(x - px, y - py);
  return `Q${((px + x) / 2).toFixed(1)} ${((py + y) / 2 + len * 0.16).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join('');
/** a lattice pylon with its top at (x, y) */
const pylon = ({ x, y, h }: { x: number; y: number; h: number }) => {
  const a = arm(h), w = (f: number) => h * (0.012 + 0.115 * Math.max(0, f - 0.3)), l = (f: number) => `${(x - w(f)).toFixed(1)} ${(y + h * f).toFixed(1)}`, r = (f: number) => `${(x + w(f)).toFixed(1)} ${(y + h * f).toFixed(1)}`;
  const legs = `M${l(1)}L${l(0.3)}L${x} ${y}L${r(0.3)}L${r(1)}`, steps = [0.3, 0.46, 0.62, 0.8, 1];
  const brace = steps.slice(1).map((f, i) => `M${l(steps[i])}L${r(f)}M${r(steps[i])}L${l(f)}`).join('');
  const arms = `M${x - a} ${y + h * 0.16}L${x} ${y + h * 0.11}L${x + a} ${y + h * 0.16}Z`;
  return { legs: legs + arms, brace };
};

const WIDE: Line = {
  from: [iso(18.4, 2.2, 6), iso(19.2, 2.2, 6.5), iso(20, 2.2, 6)],
  pylons: [{ x: 880, y: 560, h: 190 }, { x: 800, y: 850, h: 290 }, { x: 570, y: 1215, h: 440 }],
  to: [[60, 1790], [170, 1770], [270, 1800]], box: '0 0 860 620', fade: [1290, 1480]
};
const PHONE: Line = {
  from: [[400, 4], [404, -6], [408, 4]],
  pylons: [{ x: 322, y: 34, h: 74 }, { x: 236, y: 62, h: 108 }, { x: 104, y: 96, h: 160 }],
  to: [[-60, 190], [-40, 184], [-20, 196]], box: '0 0 375 250', fade: [190, 250]
};

export function Handoff({ phone = false }: { phone?: boolean }) {
  const L = phone ? PHONE : WIDE, id = phone ? 'ho-p' : 'ho-w', root = useRef<SVGSVGElement>(null);
  const wires = [0, 1, 2].map(k => wire([L.from[k], ...L.pylons.map(p => hooks(p)[k]), L.to[k]]));

  useEffect(() => {
    const svg = root.current!, lines = [...svg.querySelectorAll<SVGPathElement>('.ho-wire')], towers = [...svg.querySelectorAll<SVGGElement>('.ho-pylon')], tip = svg.querySelector<SVGCircleElement>('.ho-tip')!;
    const mid = lines[1], len = mid.getTotalLength();
    // how far along the middle wire each pylon stands
    const at = L.pylons.map(p => { let best = 0, d = 1e9; for (let i = 0; i <= 200; i++) { const q = mid.getPointAtLength((len * i) / 200), e = Math.hypot(q.x - p.x, q.y - p.y); if (e < d) { d = e; best = i / 200; } } return best; });
    const show = (p: number) => {
      lines.forEach((l, k) => l.setAttribute('stroke-dashoffset', String(1 - clamp(p * 1.06 - [0.03, 0, 0.06][k]))));
      towers.forEach((g, i) => g.classList.toggle('on', p > at[i] - 0.16)); // each pylon is up just before its wires arrive
      const q = mid.getPointAtLength(len * clamp(p * 1.06)); tip.setAttribute('cx', String(q.x)); tip.setAttribute('cy', String(q.y));
      tip.style.opacity = String(smooth(p / 0.05) * (1 - smooth((q.y - L.fade[0]) / (L.fade[1] - L.fade[0]))));
    };
    if (reducedMotion()) { show(1); tip.style.opacity = '0'; return; }
    const s = { p: 0 }; show(0);
    const tw = gsap.to(s, {
      p: 1, ease: 'none', onUpdate: () => show(s.p),
      // wide: from the moment the plant comes to rest until the city is well in view
      scrollTrigger: phone ? { trigger: svg, start: 'top 82%', end: 'bottom 42%', scrub: 0.8 } : { trigger: svg, start: 'bottom 78%', end: () => `+=${svg.getBoundingClientRect().width * (1500 / 860) * 0.62}`, scrub: 0.8, invalidateOnRefresh: true }
    });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [L, phone]);

  return (
    <svg ref={root} className={`handoff ${phone ? 'is-phone' : 'is-wide'}`} viewBox={L.box} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-f`} gradientUnits="userSpaceOnUse" x1="0" y1={L.fade[0]} x2="0" y2={L.fade[1]}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x="-2000" y="-200" width="5000" height="2400"><rect x="-2000" y="-200" width="5000" height="2400" fill={`url(#${id}-f)`} /></mask>
        <radialGradient id={`${id}-t`}><stop offset="0" stopColor="#fff" /><stop offset="0.18" stopColor="#ffe9a8" stopOpacity="0.9" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></radialGradient>
      </defs>
      <g mask={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {L.pylons.map((p, i) => {
          const d = pylon(p), w = phone ? [1, 1.2, 1.5][i] : [1.6, 2, 2.6][i];
          return <g key={i} className="ho-pylon" stroke={rgba(COL[1], 0.85)}><path d={d.legs} pathLength={1} strokeWidth={w} /><path d={d.brace} pathLength={1} strokeWidth={w * 0.6} strokeOpacity={0.55} /></g>;
        })}
        {wires.map((d, k) => <path key={k} className="ho-wire" d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} stroke={rgba(COL[k], 0.95)} strokeWidth={phone ? 1.3 : 2.2} />)}
      </g>
      <circle className="ho-tip" r={phone ? 9 : 20} fill={`url(#${id}-t)`} style={{ opacity: 0 }} />
    </svg>
  );
}

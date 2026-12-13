import { useRef, type ReactElement } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

/**
 * Original line drawings of the kinds of site in the Projects section: side elevations in the
 * engineering-drawing style of the rest of the site, with each energy in its own colour
 * (gensets amber, solar gold, storage teal, delivered power blue, water aqua).
 * They show the shape of a site, never real equipment counts or ratings.
 *
 * Motion: when a drawing scrolls into view the equipment rises in, then the cables draw out to the load.
 * Plays once; under reduced motion the drawing is simply shown.
 */
export type ArtKind = 'mountain' | 'grid' | 'hybrid' | 'offgrid' | 'mall' | 'offices' | 'lights' | 'pump' | 'air' | 'port';

const W = 480;
const H = 300;
const G = 236; // ground line

let k = 0;
const key = () => `p${k++}`;

const Genset = ({ x, y = G }: { x: number; y?: number }) => (
  <g className="pa-item">
    <rect className="pa-stack" x={x + 10} y={y - 46} width={5} height={16} />
    <rect className="pa-box" x={x} y={y - 30} width={64} height={30} rx={2} />
    <path className="pa-thin" d={`M${x + 44} ${y - 25}v20M${x + 49} ${y - 25}v20M${x + 54} ${y - 25}v20M${x + 59} ${y - 25}v20`} />
    <rect className="pa-diesel" x={x + 5} y={y - 9} width={32} height={3} />
  </g>
);

const Battery = ({ x }: { x: number }) => (
  <g className="pa-item">
    <rect className="pa-box" x={x} y={G - 30} width={56} height={30} rx={2} />
    <path className="pa-thin" d={`M${x + 8} ${G - 22}h40M${x + 8} ${G - 16}h40`} />
    <rect className="pa-storage" x={x + 5} y={G - 9} width={46} height={3} />
  </g>
);

const Transformer = ({ x }: { x: number }) => (
  <g className="pa-item">
    <rect className="pa-box" x={x} y={G - 26} width={26} height={26} rx={1.5} />
    <path className="pa-thin" d={`M${x + 5} ${G - 21}v16M${x + 9} ${G - 21}v16M${x + 13} ${G - 21}v16`} />
    <path className="pa-line" d={`M${x + 7} ${G - 26}v-8M${x + 19} ${G - 26}v-8`} />
    <rect className="pa-grid" x={x + 16} y={G - 18} width={6} height={3} />
  </g>
);

const Solar = ({ x, n, gap = 26 }: { x: number; n: number; gap?: number }) => (
  <g className="pa-item">
    {Array.from({ length: n }, (_, i) => {
      const px = x + i * gap;
      return (
        <g key={i}>
          <path className="pa-line" d={`M${px + 12} ${G}v-13`} />
          <polygon className="pa-solar" points={`${px},${G - 11} ${px + 22},${G - 23} ${px + 25},${G - 19} ${px + 3},${G - 7}`} />
        </g>
      );
    })}
  </g>
);

const Pole = ({ x, h = 70 }: { x: number; h?: number }) => (
  <g className="pa-item">
    <path className="pa-line" d={`M${x} ${G}v-${h}M${x - 9} ${G - h + 5}h18`} />
  </g>
);

const Lattice = ({ x }: { x: number }) => (
  <g className="pa-item">
    <path className="pa-line" d={`M${x - 16} ${G}L${x - 4} ${G - 110}M${x + 16} ${G}L${x + 4} ${G - 110}M${x - 24} ${G - 92}h48M${x - 18} ${G - 70}h36`} />
    <path className="pa-thin" d={`M${x - 14} ${G - 14}L${x + 12} ${G - 40}L${x - 10} ${G - 64}L${x + 8} ${G - 88}M${x + 14} ${G - 14}L${x - 12} ${G - 40}L${x + 10} ${G - 64}L${x - 8} ${G - 88}`} />
  </g>
);

const Building = ({ x, w, h, rows = 2, sign }: { x: number; w: number; h: number; rows?: number; sign?: boolean }) => {
  const cols = Math.max(2, Math.floor(w / 22));
  return (
    <g className="pa-item">
      <rect className="pa-box" x={x} y={G - h} width={w} height={h} rx={1.5} />
      {sign && <rect className="pa-sign" x={x + 10} y={G - h + 8} width={w - 20} height={8} rx={1} />}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <rect
            key={`${r}-${c}`}
            className="pa-window"
            x={x + 8 + c * ((w - 16) / cols)}
            y={G - h + (sign ? 26 : 12) + r * 20}
            width={(w - 16) / cols - 6}
            height={10}
          />
        ))
      )}
    </g>
  );
};

const Cabin = ({ x, y = G }: { x: number; y?: number }) => (
  <g className="pa-item">
    <rect className="pa-box" x={x} y={y - 22} width={52} height={22} rx={1.5} />
    <rect className="pa-window" x={x + 6} y={y - 16} width={12} height={8} />
    <rect className="pa-window" x={x + 22} y={y - 16} width={12} height={8} />
    <path className="pa-thin" d={`M${x + 40} ${y}v-16h7v16`} />
  </g>
);

const Tank = ({ x, w = 34, h = 40 }: { x: number; w?: number; h?: number }) => (
  <g className="pa-item">
    <rect className="pa-box" x={x} y={G - h} width={w} height={h} rx={w / 2 > 12 ? 6 : 3} />
    <rect className="pa-water" x={x + 4} y={G - h / 2} width={w - 8} height={h / 2 - 4} rx={2} />
  </g>
);

const Wire = ({ d, tone = 'grid' }: { d: string; tone?: 'grid' | 'water' | 'solar' }) => <path className={`pa-wire pa-wire-${tone}`} d={d} />;

/** a sagging cable between two points */
const sag = (x1: number, y1: number, x2: number, y2: number, dip = 8) => `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.max(y1, y2) + dip} ${x2} ${y2}`;

const Ground = () => <path className="pa-ground" d={`M0 ${G}H${W}`} />;

const scenes: Record<ArtKind, () => ReactElement> = {
  // Off-grid camp high in the mountains: snow on the ridge, plant on a bench, cable down to the camp
  mountain: () => (
    <>
      <path className="pa-ridge" d={`M0 ${G - 60}L54 ${G - 118}L92 ${G - 92}L150 ${G - 176}L204 ${G - 118}L250 ${G - 150}L316 ${G - 78}L372 ${G - 128}L430 ${G - 84}L480 ${G - 110}V${G}H0Z`} />
      <path className="pa-snow" d={`M128 ${G - 144}L150 ${G - 176}L176 ${G - 138}L162 ${G - 146}L150 ${G - 136}L140 ${G - 146}Z`} />
      <path className="pa-snow" d={`M236 ${G - 134}L250 ${G - 150}L268 ${G - 130}L256 ${G - 136}L246 ${G - 128}Z`} />
      <path className="pa-snow" d={`M358 ${G - 114}L372 ${G - 128}L390 ${G - 108}L378 ${G - 112}L368 ${G - 106}Z`} />
      <Ground />
      <Genset x={24} />
      <Genset x={96} />
      <Genset x={168} />
      <Transformer x={244} />
      <Pole x={300} h={64} />
      <Pole x={356} h={64} />
      <Cabin x={384} />
      <Cabin x={384} y={G - 22} />
      <Wire d={`M232 ${G - 6}H244`} />
      <Wire d={`M88 ${G - 4}H96M160 ${G - 4}H168M232 ${G - 4}`} />
      <Wire d={`${sag(263, G - 34, 300, G - 60)}${sag(300, G - 60, 356, G - 60).replace('M300', 'L300')}${sag(356, G - 60, 410, G - 44).replace('M356', 'L356')}`} />
    </>
  ),
  // On-grid support: gensets and transformer feeding up into the utility's lattice tower
  grid: () => (
    <>
      <Ground />
      <Genset x={20} />
      <Genset x={92} />
      <Genset x={164} />
      <Transformer x={248} />
      <Lattice x={350} />
      <Lattice x={446} />
      <Wire d={`M84 ${G - 4}H92M156 ${G - 4}H164M228 ${G - 4}H248`} />
      <Wire d={`${sag(267, G - 34, 330, G - 92, 4)}${sag(326, G - 92, 422, G - 92, 14).replace('M326', 'L326')}${sag(422, G - 92, 480, G - 92, 10).replace('M422', 'L422')}`} />
    </>
  ),
  // Medium-voltage hybrid: gensets plus a solar field, into a transformer and a substation building
  hybrid: () => (
    <>
      <Ground />
      <Solar x={14} n={6} />
      <Genset x={176} />
      <Genset x={248} />
      <Transformer x={328} />
      <Building x={384} w={80} h={58} rows={1} />
      <Wire tone="solar" d={`M30 ${G - 3}H176`} />
      <Wire d={`M240 ${G - 4}H248M312 ${G - 4}H328`} />
      <Wire d={sag(347, G - 34, 384, G - 44, 4)} />
    </>
  ),
  // Turnkey plant: a full row of gensets, fuel tank, transformer and the line out to the project
  offgrid: () => (
    <>
      <Ground />
      <Tank x={12} w={44} h={30} />
      <Genset x={70} />
      <Genset x={142} />
      <Genset x={214} />
      <Transformer x={294} />
      <Pole x={350} h={66} />
      <Pole x={410} h={66} />
      <Building x={430} w={44} h={46} rows={1} />
      <Wire d={`M134 ${G - 4}H142M206 ${G - 4}H214M278 ${G - 4}H294`} />
      <Wire d={`${sag(313, G - 34, 350, G - 62)}${sag(350, G - 62, 410, G - 62).replace('M350', 'L350')}${sag(410, G - 62, 452, G - 46).replace('M410', 'L410')}`} />
    </>
  ),
  // Overnight emergency power: units dropped beside the shopping centre and cabled straight in
  mall: () => (
    <>
      <Ground />
      <Building x={196} w={270} h={96} rows={3} sign />
      <Genset x={20} />
      <Genset x={92} />
      <Wire d={`M84 ${G - 4}H92M156 ${G - 6}C176 ${G - 6} 176 ${G - 40} 196 ${G - 40}`} />
      <g className="pa-item">
        <circle className="pa-moon" cx={60} cy={G - 160} r={14} />
        <circle className="pa-moon-cut" cx={67} cy={G - 165} r={12} />
      </g>
    </>
  ),
  // Site offices: stacked cabins, run from solar and batteries with a genset in reserve
  offices: () => (
    <>
      <Ground />
      <Solar x={14} n={5} />
      <Battery x={152} />
      <Genset x={222} />
      <Cabin x={316} />
      <Cabin x={374} />
      <Cabin x={420} />
      <Cabin x={345} y={G - 22} />
      <Wire tone="solar" d={`M30 ${G - 3}H152`} />
      <Wire d={`M208 ${G - 4}H222M286 ${G - 4}H316`} />
    </>
  ),
  // Solar light towers on a remote site: each mast with its own panel and lamp, no fuel
  lights: () => (
    <>
      <Ground />
      {[70, 210, 350].map(x => (
        <g key={x} className="pa-item">
          <path className="pa-line" d={`M${x - 16} ${G}h32M${x} ${G}V${G - 150}`} />
          <rect className="pa-box" x={x - 18} y={G - 22} width={36} height={16} rx={1.5} />
          <rect className="pa-lamp" x={x - 14} y={G - 162} width={28} height={12} rx={2} />
          <polygon className="pa-solar" points={`${x - 26},${G - 52} ${x + 4},${G - 70} ${x + 8},${G - 64} ${x - 22},${G - 46}`} />
          <path className="pa-beam" d={`M${x - 14} ${G - 150}L${x - 44} ${G - 6}M${x + 14} ${G - 150}L${x + 44} ${G - 6}`} />
        </g>
      ))}
      <Wire tone="solar" d={`M62 ${G - 60}C62 ${G - 90} 70 ${G - 120} 70 ${G - 150}M202 ${G - 60}C202 ${G - 90} 210 ${G - 120} 210 ${G - 150}M342 ${G - 60}C342 ${G - 90} 350 ${G - 120} 350 ${G - 150}`} />
    </>
  ),
  // Solar pumping: panels drive the pump through a variable-speed drive; water runs out to the field
  pump: () => (
    <>
      <Ground />
      <Solar x={14} n={6} />
      <g className="pa-item">
        <rect className="pa-box" x={180} y={G - 40} width={26} height={40} rx={1.5} />
        <rect className="pa-grid" x={186} y={G - 32} width={14} height={4} />
        <path className="pa-thin" d={`M186 ${G - 22}h14M186 ${G - 16}h14`} />
      </g>
      <g className="pa-item">
        <rect className="pa-box" x={232} y={G - 26} width={30} height={26} rx={4} />
        <path className="pa-line" d={`M247 ${G}v34`} />
        <path className="pa-thin" d={`M240 ${G + 34}h14`} />
      </g>
      <g className="pa-item">
        {[300, 334, 368, 402, 436].map(x => (
          <path key={x} className="pa-crop" d={`M${x} ${G}c-6 -10 -6 -20 0 -28c6 8 6 18 0 28zM${x} ${G}c-10 -4 -16 -10 -16 -18c8 2 14 8 16 18zM${x} ${G}c10 -4 16 -10 16 -18c-8 2 -14 8 -16 18z`} />
        ))}
      </g>
      <Wire tone="solar" d={`M30 ${G - 3}H180`} />
      <Wire d={`M206 ${G - 14}H232`} />
      <Wire tone="water" d={`M262 ${G - 8}H460`} />
    </>
  ),
  // Temporary plant at a port: gensets on the quay, cabled to a ship-to-shore crane over stacked containers
  port: () => (
    <>
      <path className="pa-sea" d={`M330 ${G}H${W}V${H}H330Z`} />
      <Ground />
      <Genset x={16} />
      <Genset x={88} />
      <Transformer x={168} />
      <g className="pa-item">
        <rect className="pa-crate" x={210} y={G - 18} width={40} height={18} />
        <rect className="pa-crate pa-crate-b" x={250} y={G - 18} width={40} height={18} />
        <rect className="pa-crate pa-crate-b" x={226} y={G - 36} width={40} height={18} />
      </g>
      <g className="pa-item">
        <path className="pa-line" d={`M304 ${G}V${G - 150}M344 ${G}V${G - 150}M296 ${G - 150}H470M304 ${G - 150}L344 ${G - 190}L344 ${G - 150}M344 ${G - 190}L470 ${G - 150}M304 ${G - 60}H344`} />
        <path className="pa-thin" d={`M420 ${G - 150}V${G - 96}M410 ${G - 96}h20`} />
      </g>
      <Wire d={`M80 ${G - 4}H88M152 ${G - 4}H168`} />
      <Wire d={`M187 ${G - 34}C230 ${G - 70} 270 ${G - 70} 304 ${G - 70}`} />
    </>
  ),
  // Water from air: a solar-run unit draws water from the air into a drinking-water tank
  air: () => (
    <>
      <Ground />
      <Solar x={14} n={5} />
      <g className="pa-item">
        <rect className="pa-box" x={170} y={G - 56} width={72} height={56} rx={3} />
        <path className="pa-thin" d={`M180 ${G - 46}h52M180 ${G - 40}h52M180 ${G - 34}h52M180 ${G - 28}h52`} />
        <path className="pa-water-fill" d={`M206 ${G - 18}c-4 5 -6 8 -6 10a6 6 0 0 0 12 0c0 -2 -2 -5 -6 -10z`} />
      </g>
      <Tank x={290} w={48} h={70} />
      <g className="pa-item">
        <path className="pa-line" d={`M392 ${G}v-44h14`} />
        <path className="pa-water-fill" d={`M410 ${G - 36}c-3 4 -4 6 -4 7.5a4 4 0 0 0 8 0c0 -1.5 -1 -3.5 -4 -7.5z`} />
      </g>
      <g className="pa-item">
        {[0, 1, 2].map(i => (
          <path key={i} className="pa-air" d={`M${150 + i * 0} ${G - 118 + i * 16}c14 -8 28 8 42 0s28 8 42 0`} />
        ))}
      </g>
      <Wire tone="solar" d={`M30 ${G - 3}H170`} />
      <Wire tone="water" d={`M242 ${G - 8}H290M338 ${G - 8}H392`} />
    </>
  )
};

export function ProjectArt({ kind, title, className = '' }: { kind: ArtKind; title?: string; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  k = 0;

  useGSAP(
    () => {
      const svg = root.current;
      if (!svg) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = svg.querySelectorAll('.pa-item');
        const wires = svg.querySelectorAll('.pa-wire');
        gsap.set(items, { autoAlpha: 0, y: 10 });
        gsap.set(wires, { drawSVG: '0%' });
        gsap
          .timeline({ scrollTrigger: { trigger: svg, start: 'top 82%', once: true } })
          .to(items, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 })
          .to(wires, { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut', stagger: 0.12 }, '-=0.25');
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [kind] }
  );

  const Scene = scenes[kind];
  return (
    <svg
      ref={root}
      className={`project-art pa-${kind}${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      key={key()}
    >
      <Scene />
    </svg>
  );
}

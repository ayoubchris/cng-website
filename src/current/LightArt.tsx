import type { CSSProperties, ReactNode } from 'react';

/**
 * Line drawings in light, for the cards the cable powers on. Each stroke has pathLength 1, so CSS can draw it in
 * when its card switches on (.is-on). Decorative: every one is aria-hidden; the card's own text says what it shows.
 */
const AMBER = '#ff9a2e', GOLD = '#ffd23f', TEAL = '#1fe0c0', WHITE = '#eaf1ff';
export type P = number[];
const pts = (a: P[]) => a.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const poly = (a: P[]) => `${pts(a)}Z`;
const S = ({ d, w = 1.6, o = 1, dash }: { d: string; w?: number; o?: number; dash?: boolean }) => (
  <path d={d} pathLength={1} className={dash ? 'la-s la-dash' : 'la-s'} fill="none" strokeWidth={w} strokeOpacity={o} strokeLinecap="round" strokeLinejoin="round" />
);
const F = ({ d, o = 0.14 }: { d: string; o?: number }) => <path d={d} className="la-face" style={{ '--o': o } as CSSProperties} />;
const Part = ({ c, i = 0, children }: { c: string; i?: number; children: ReactNode }) => (
  <g className="la-part" style={{ '--c': c, '--i': i } as CSSProperties}>{children}</g>
);
/** l and r: where a cable coming from that side plugs in, in the drawing's own units (read by Flow) */
const Svg = ({ w, h, className = '', l, r, children }: { w: number; h: number; className?: string; l?: P; r?: P; children: ReactNode }) => {
  const at = (p?: P) => p && `${(p[0] / w).toFixed(4)},${(p[1] / h).toFixed(4)}`;
  return <svg className={`la ${className}`} viewBox={`0 0 ${w} ${h}`} data-plug-l={at(l)} data-plug-r={at(r)} aria-hidden="true" focusable="false">{children}</svg>;
};

/* ---------- oblique container: front face, roof and left end, as on the evolve scene ---------- */
function crate(x: number, y: number, w: number, h: number) {
  const dx = -h * 0.22, dy = -h * 0.3;
  return {
    faces: [poly([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]]), poly([[x, y], [x + dx, y + dy], [x + dx, y + h + dy], [x, y + h]]), poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])],
    dx, dy
  };
}
export const Genset = ({ x, y, w, h, i = 0 }: { x: number; y: number; w: number; h: number; i?: number }) => {
  const { faces, dx, dy } = crate(x, y, w, h);
  const fans = [0.5, 0.68, 0.86].map(f => `M${x + w * f + dx / 2 + w * 0.07} ${y + dy / 2}a${w * 0.07} ${h * 0.085} 0 1 0 0 0.01`).join('');
  const louv = Array.from({ length: 9 }, (_, j) => pts([[x + w * 0.44, y + h * (0.12 + j * 0.095)], [x + w * 0.96, y + h * (0.12 + j * 0.095)]])).join('');
  const ex = x + w * 0.16 + dx / 2, ey = y + dy / 2;
  return (
    <Part c={AMBER} i={i}>
      <F d={faces.join('')} />
      {faces.map(d => <S key={d} d={d} w={1.8} />)}
      <S d={fans} w={1.3} />
      <S d={pts([[ex, ey], [ex, ey - h * 0.4]])} w={w * 0.03} />
      <S d={louv} w={1} o={0.75} />
      <S d={`${pts([[x + w * 0.2, y + h * 0.08], [x + w * 0.2, y + h * 0.92]])}${pts([[x + w * 0.38, y + h * 0.08], [x + w * 0.38, y + h * 0.92]])}`} w={1.2} />
    </Part>
  );
};
export const Battery = ({ x, y, w, h, i = 0 }: { x: number; y: number; w: number; h: number; i?: number }) => {
  const { faces } = crate(x, y, w, h), n = 4, pad = w * 0.05, cw = (w - pad * (n + 1)) / n;
  return (
    <Part c={TEAL} i={i}>
      <F d={faces.join('')} />
      {faces.map(d => <S key={d} d={d} w={1.8} />)}
      {Array.from({ length: n }, (_, j) => {
        const cx = x + pad + j * (cw + pad);
        return (
          <g key={j}>
            <S d={poly([[cx, y + h * 0.18], [cx + cw, y + h * 0.18], [cx + cw, y + h * 0.86], [cx, y + h * 0.86]])} w={1.2} />
            {[0, 1, 2, 3].map(k => <rect key={k} className="la-fill" x={cx + cw * 0.15} y={y + h * (0.72 - k * 0.16)} width={cw * 0.7} height={h * 0.1} style={{ '--d': `${0.6 + (j * 4 + k) * 0.05}s` } as CSSProperties} />)}
          </g>
        );
      })}
    </Part>
  );
};
export const Solar = ({ x, y, w, h, sun = true, i = 0 }: { x: number; y: number; w: number; h: number; sun?: boolean; i?: number }) => {
  const X = (f: number, v: number) => x + w * f + (1 - v) * (w * 0.1 + (0.5 - f) * w * 0.2), Y = (v: number) => y + h * v;
  const grid = [1, 2, 3, 4, 5].map(k => pts([[X(k / 6, 0), Y(0)], [X(k / 6, 1), Y(1)]])).join('') + [0.33, 0.66].map(v => pts([[X(0, v), Y(v)], [X(1, v), Y(v)]])).join('');
  const sx = x + w * 0.82, sy = y - h * 0.75, r = h * 0.24;
  return (
    <Part c={GOLD} i={i}>
      {sun && <circle className="la-sun" cx={sx} cy={sy} r={r} />}
      {sun && <S d={Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2, r1 = r * (k % 2 ? 1.6 : 1.9); return pts([[sx + Math.cos(a) * r * 1.3, sy + Math.sin(a) * r * 1.3], [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1]]); }).join('')} w={1.4} />}
      <F d={poly([[X(0, 0), Y(0)], [X(1, 0), Y(0)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]])} o={0.18} />
      <S d={poly([[X(0, 0), Y(0)], [X(1, 0), Y(0)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]])} w={1.8} />
      <S d={grid} w={1.1} />
      <S d={`${pts([[X(0.2, 1), Y(1)], [X(0.2, 1), Y(1) + h * 0.35]])}${pts([[X(0.8, 1), Y(1)], [X(0.8, 1), Y(1) + h * 0.35]])}`} w={1.4} />
    </Part>
  );
};
const Tank = ({ x, y, r, h, i = 0 }: { x: number; y: number; r: number; h: number; i?: number }) => (
  <Part c={TEAL} i={i}>
    <F d={`M${x - r} ${y}V${y + h}A${r} ${r * 0.32} 0 0 0 ${x + r} ${y + h}V${y}A${r} ${r * 0.32} 0 0 0 ${x - r} ${y}Z`} />
    <S d={`M${x - r} ${y}a${r} ${r * 0.32} 0 1 0 ${r * 2} 0a${r} ${r * 0.32} 0 1 0 ${-r * 2} 0`} w={1.6} />
    <S d={`M${x - r} ${y}V${y + h}A${r} ${r * 0.32} 0 0 0 ${x + r} ${y + h}V${y}`} w={1.8} />
    <S d={[0.3, 0.6].map(f => `M${x - r} ${y + h * f}A${r} ${r * 0.32} 0 0 0 ${x + r} ${y + h * f}`).join('')} w={1} o={0.7} />
    <rect className="la-fill" x={x - r * 0.1} y={y + h * 0.15} width={r * 0.2} height={h * 0.7} style={{ '--d': '0.9s' } as CSSProperties} />
  </Part>
);

/* ---------- services ---------- */
export function ServiceArt({ kind }: { kind: number }) {
  if (kind === 0) return (
    <Svg w={520} h={340} l={[30, 224]} r={[470, 240]}>
      <Genset x={318} y={86} w={150} h={64} i={0} />
      <Genset x={196} y={128} w={210} h={90} i={1} />
      <Genset x={56} y={186} w={280} h={120} i={2} />
      <Part c={AMBER} i={3}><S d={pts([[56, 318], [470, 318], [470, 160]])} w={2.2} o={0.8} /></Part>
    </Svg>
  );
  if (kind === 1) return (
    <Svg w={520} h={340} l={[80, 144]} r={[440, 144]}>
      <Part c={GOLD} i={0}>
        <F d="M96 40H424Q440 40 440 56V232Q440 248 424 248H96Q80 248 80 232V56Q80 40 96 40Z" o={0.1} />
        <S d="M96 40H424Q440 40 440 56V232Q440 248 424 248H96Q80 248 80 232V56Q80 40 96 40Z" w={1.8} />
        <S d={pts(Array.from({ length: 81 }, (_, k) => [104 + k * 3.95, 120 + 34 * Math.sin(k * 0.24) * (0.82 + 0.18 * Math.sin(k * 0.05))]))} w={2.2} />
        <S d={`${pts([[104, 120], [416, 120]])}`} w={1} o={0.35} dash />
        <S d="M240 248V292M180 300H340" w={1.8} />
      </Part>
      {[0, 1, 2].map(j => (
        <Part key={j} c={[AMBER, GOLD, TEAL][j]} i={1 + j}>
          <S d={`M${148 + j * 112} 214a26 26 0 1 1 0.01 0`} w={1.6} />
          <S d={pts([[148 + j * 112, 214], [148 + j * 112 + 18 * Math.cos(-0.6 - j * 0.5), 214 + 18 * Math.sin(-0.6 - j * 0.5)]])} w={2.2} />
        </Part>
      ))}
    </Svg>
  );
  if (kind === 2) return (
    <Svg w={520} h={340} l={[58, 206]} r={[488, 232]}>
      <Solar x={40} y={150} w={250} h={96} i={0} />
      <Battery x={312} y={190} w={176} h={84} i={1} />
      <Part c={TEAL} i={2}><S d={pts([[165, 290], [165, 310], [400, 310], [400, 274]])} w={2} o={0.8} /></Part>
    </Svg>
  );
  return (
    <Svg w={520} h={340} l={[68, 167]} r={[480, 235]}>
      <Tank x={120} y={92} r={52} h={150} i={0} />
      <Tank x={232} y={122} r={40} h={120} i={1} />
      <Part c={TEAL} i={2}>
        {(() => { const { faces } = crate(300, 196, 180, 78); return <><F d={faces.join('')} />{faces.map(d => <S key={d} d={d} w={1.8} />)}</>; })()}
        <S d={Array.from({ length: 6 }, (_, k) => pts([[320 + k * 27, 210], [320 + k * 27, 262]])).join('')} w={1.1} o={0.75} />
        <S d={pts([[172, 260], [172, 286], [390, 286], [390, 274]])} w={2} o={0.8} />
        <S d="M440 104C440 104 418 130 418 146A22 22 0 0 0 462 146C462 130 440 104 440 104Z" w={1.8} />
      </Part>
    </Svg>
  );
}

/* ---------- the plant, stage by stage (How it works) ---------- */
const U = 26, CX = 355, CY = 150;
export const iso = (x: number, y: number, z = 0): P => [CX + (x - y) * 0.866 * U, CY + (x + y) * 0.5 * U - z * U];
const isoBox = (x: number, y: number, w: number, d: number, h: number) => ({
  top: poly([iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h)]),
  left: poly([iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x, y + d, h)]),
  right: poly([iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h)])
});
const IsoBox = ({ x, y, w, d, h, c, i, children }: { x: number; y: number; w: number; d: number; h: number; c: string; i: number; children?: ReactNode }) => {
  const b = isoBox(x, y, w, d, h);
  return (
    <Part c={c} i={i}>
      <F d={b.left} o={0.1} /><F d={b.right} o={0.16} /><F d={b.top} o={0.24} />
      <S d={b.left + b.right + b.top} w={1.5} />
      {children}
    </Part>
  );
};

export function PlantArt({ stage }: { stage: number }) {
  const at = (s: number) => `pa-s${stage >= s ? ' is-on' : ''}`;
  const tables = [1.2, 3.4, 5.6];
  return (
    <Svg w={860} h={620} className="plant-art" l={iso(2, 12.9)}>
      <g className={at(1)}>
        <Part c={WHITE} i={0}>
          <S d={poly([iso(0, 0), iso(20, 0), iso(20, 14), iso(0, 14)])} w={1.5} o={0.8} dash />
          <S d={[5, 10, 15].map(x => pts([iso(x, 0), iso(x, 14)])).join('') + [7].map(y => pts([iso(0, y), iso(20, y)])).join('')} w={1} o={0.3} dash />
          <S d={[[0, 0], [20, 0], [20, 14], [0, 14]].map(([x, y]) => pts([iso(x, y), iso(x, y, 1.4)]) + pts([iso(x, y, 1.4), iso(x + 0.6, y, 1.2)])).join('')} w={1.6} />
          <S d={[0, 1, 2, 3].map(k => poly([iso(1.8 + k * 2.4, 7.8), iso(3.7 + k * 2.4, 7.8), iso(3.7 + k * 2.4, 12.4), iso(1.8 + k * 2.4, 12.4)])).join('')} w={1} o={0.45} />
        </Part>
      </g>
      <g className={at(5)}>
        {tables.map((y, k) => {
          const a = iso(2, y, 0.3), b = iso(12, y, 0.3), c2 = iso(12, y + 1.6, 1.1), d = iso(2, y + 1.6, 1.1);
          return (
            <Part key={y} c={GOLD} i={k}>
              <F d={poly([a, b, c2, d])} o={0.2} />
              <S d={poly([a, b, c2, d])} w={1.5} />
              <S d={[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => pts([iso(2 + x, y, 0.3), iso(2 + x, y + 1.6, 1.1)])).join('')} w={0.9} o={0.7} />
            </Part>
          );
        })}
        <IsoBox x={13.4} y={1.4} w={3} d={1.5} h={1.5} c={TEAL} i={3}><S d={[0, 1, 2].map(k => pts([iso(13.9 + k * 0.9, 2.9, 0.4), iso(13.9 + k * 0.9, 2.9, 1.1)])).join('')} w={3} /></IsoBox>
        <IsoBox x={13.4} y={3.6} w={3} d={1.5} h={1.5} c={TEAL} i={4}><S d={[0, 1, 2].map(k => pts([iso(13.9 + k * 0.9, 5.1, 0.4), iso(13.9 + k * 0.9, 5.1, 1.1)])).join('')} w={3} /></IsoBox>
        <Part c={TEAL} i={5}><S d={pts([iso(16.4, 4.4), iso(17.4, 4.4), iso(17.4, 8.6)])} w={2} o={0.85} /></Part>
      </g>
      <g className={at(3)}>
        <Part c={GOLD} i={0}>
          <S d={pts([iso(19.2, 2.2), iso(19.2, 2.2, 6.5)]) + pts([iso(18.4, 2.2, 6), iso(20, 2.2, 6)]) + pts([iso(18.7, 2.2, 0), iso(19.2, 2.2, 6.5)]) + pts([iso(19.7, 2.2, 0), iso(19.2, 2.2, 6.5)])} w={1.6} />
          <S d={pts([iso(17.3, 6.6, 1.8), iso(18.4, 2.2, 6)]) + pts([iso(20, 2.2, 6), iso(23, -2, 6.6)])} w={1.2} o={0.8} />
        </Part>
        <IsoBox x={16.6} y={5.8} w={1.4} d={1.6} h={1.8} c={GOLD} i={1}><S d={[0.2, 0.5, 0.8].map(f => pts([iso(16.6 + 1.4 * f, 7.4, 0.2), iso(16.6 + 1.4 * f, 7.4, 1.5)])).join('')} w={1} /></IsoBox>
      </g>
      <g className={at(2)}>
        {[0, 1, 2, 3].map(k => (
          <IsoBox key={k} x={2 + k * 2.4} y={8} w={1.6} d={4.2} h={1.9} c={AMBER} i={k}>
            <S d={[0.3, 0.55, 0.8].map(f => `M${iso(2.8 + k * 2.4, 8 + 4.2 * f, 1.9)[0] + 9} ${iso(2.8 + k * 2.4, 8 + 4.2 * f, 1.9)[1]}a9 5 0 1 0 0 0.01`).join('')} w={1} />
            <S d={pts([iso(2.5 + k * 2.4, 8.5, 1.9), iso(2.5 + k * 2.4, 8.5, 2.9)])} w={3} />
          </IsoBox>
        ))}
        <IsoBox x={12.2} y={8.4} w={1.3} d={3.4} h={1.3} c={AMBER} i={4} />
        <IsoBox x={13.9} y={8.4} w={1.3} d={3.4} h={1.3} c={AMBER} i={5} />
      </g>
      <g className={at(3)}>
        <IsoBox x={16.4} y={9} w={1.6} d={2.6} h={1.6} c={GOLD} i={2}><S d={[0.25, 0.5, 0.75].map(f => pts([iso(18, 9 + 2.6 * f, 0.2), iso(18, 9 + 2.6 * f, 1.4)])).join('')} w={1} /></IsoBox>
        <Part c={GOLD} i={3}><S d={pts([iso(2, 12.9), iso(16.8, 12.9), iso(16.8, 11.6)]) + pts([iso(17.2, 9), iso(17.2, 7.4)])} w={2} o={0.9} /></Part>
      </g>
      <g className={at(4)}>
        {[[0.6, 13.4], [19.4, 13.4], [0.6, 0.6]].map(([x, y], k) => {
          const top = iso(x, y, 5.2), foot = iso(x, y), aim = iso(x < 10 ? x + 7 : x - 7, y > 7 ? y - 5 : y + 6);
          return (
            <Part key={k} c={WHITE} i={k}>
              <path className="la-beam" d={poly([top, [aim[0] - 70, aim[1]], [aim[0] + 70, aim[1]]])} />
              <S d={pts([foot, top]) + pts([[top[0] - 12, top[1]], [top[0] + 12, top[1]]])} w={1.6} />
            </Part>
          );
        })}
        <Part c={AMBER} i={3}><ellipse className="la-glow" cx={iso(6.8, 10.1)[0]} cy={iso(6.8, 10.1)[1]} rx={230} ry={92} /></Part>
      </g>
    </Svg>
  );
}

/* ---------- who we serve: small sites drawn in upright lines ---------- */
type B = { a: number; b: number; h: number; t?: 'flat' | 'gable' | 'dome' | 'step' | 'head' | 'saw' | 'pile'; c: string };
const roofAt = (s: B, f: number) => {
  if (s.t === 'saw') return s.h * (0.66 + 0.34 * (1 - ((f * 3) % 1)));
  if (s.t === 'dome') return s.h * (0.84 + 0.16 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)));
  if (s.t === 'gable') return s.h * (0.7 + 0.3 * (1 - Math.abs(2 * f - 1)));
  if (s.t === 'pile') return s.h * (1 - Math.abs(2 * f - 1));
  if (s.t === 'step') return s.h * (f < 0.45 ? 0.72 : 1);
  if (s.t === 'head') return s.h * (f < 0.2 ? 0.2 + 3.3 * f : f < 0.48 ? 0.86 : 0.86 - (f - 0.48) * 1.5);
  return s.h;
};
const SECTOR_SITES: B[][] = [
  [{ a: 0.04, b: 0.24, h: 0.92, t: 'head', c: AMBER }, { a: 0.27, b: 0.6, h: 0.42, t: 'saw', c: AMBER }, { a: 0.63, b: 0.96, h: 0.3, t: 'pile', c: AMBER }],
  [{ a: 0.04, b: 0.2, h: 0.6, c: GOLD }, { a: 0.22, b: 0.36, h: 0.88, t: 'step', c: GOLD }, { a: 0.38, b: 0.5, h: 0.5, t: 'dome', c: GOLD }, { a: 0.52, b: 0.7, h: 0.72, c: GOLD }, { a: 0.72, b: 0.96, h: 0.4, t: 'gable', c: GOLD }],
  [{ a: 0.04, b: 0.3, h: 0.36, t: 'saw', c: TEAL }, { a: 0.33, b: 0.47, h: 0.94, c: TEAL }, { a: 0.5, b: 0.64, h: 0.62, t: 'step', c: TEAL }, { a: 0.67, b: 0.96, h: 0.34, t: 'gable', c: TEAL }],
  [{ a: 0.04, b: 0.2, h: 0.3, c: AMBER }, { a: 0.23, b: 0.39, h: 0.46, c: AMBER }, { a: 0.42, b: 0.58, h: 0.62, c: GOLD }, { a: 0.61, b: 0.77, h: 0.78, c: GOLD }, { a: 0.8, b: 0.96, h: 0.96, c: TEAL }]
];
export function SectorArt({ kind }: { kind: number }) {
  const W = 300, H = 170, G = 156, top = 140;
  return (
    <Svg w={W} h={H}>
      {SECTOR_SITES[kind].map((s, i) => {
        const x0 = s.a * W, x1 = s.b * W, n = Math.max(3, Math.round((x1 - x0) / 4));
        const cols = Array.from({ length: n + 1 }, (_, k) => { const f = Math.min(k / n, 0.9999), x = x0 + (x1 - x0) * f; return `M${x.toFixed(1)} ${G}V${(G - roofAt(s, f) * top).toFixed(1)}`; }).join('');
        const outline = `M${x0} ${G}` + Array.from({ length: 41 }, (_, k) => { const f = Math.min(k / 40, 0.9999); return `L${(x0 + (x1 - x0) * f).toFixed(1)} ${(G - roofAt(s, f) * top).toFixed(1)}`; }).join('') + `L${x1} ${G}`;
        return (
          <Part key={i} c={s.c} i={i}>
            <S d={cols} w={1} o={0.55} />
            <S d={outline} w={1.8} />
          </Part>
        );
      })}
      <Part c={WHITE} i={5}><S d={`M0 ${G + 0.5}H${W}`} w={1} o={0.35} /></Part>
    </Svg>
  );
}

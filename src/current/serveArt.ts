/**
 * Who we serve: one night scene per sector (cities, mines, events), drawn as SVG.
 * The CNG plant (solar, two gensets, a battery) sits at the left of every scene; its three-colour cable runs
 * underground across the scene, and everything it passes switches on (.on). Once the whole scene is powered it
 * gets .live, which starts the slow ambient motion (CSS in current.css, under .sv-scene).
 * Coordinates are a 1600 x 900 world with the ground at y 760; the viewBox crops it per breakpoint and the sky
 * and ground are drawn far past it, so there are never empty bands.
 */
export type SceneKind = 'city' | 'mine' | 'event';

const NS = 'http://www.w3.org/2000/svg';
type Attrs = Record<string, string | number>;
const mk = <T extends SVGElement = SVGElement>(tag: string, a: Attrs, p?: Element) => {
  const e = document.createElementNS(NS, tag) as T;
  for (const k in a) e.setAttribute(k, String(a[k]));
  if (p) p.appendChild(e);
  return e;
};
// a fixed random sequence, so the scenes look the same on every visit
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const GROUND = 760, W = 1600, H = 900;
const COL = { amber: '#ff8a1f', gold: '#ffd23f', teal: '#1fe0c0' };
type Tone = keyof typeof COL;
const TONES: Tone[] = ['amber', 'gold', 'teal'];

const viewBox = () => (window.innerWidth < 760 ? '500 380 720 520' : '250 290 1350 610');

function base(id: string, horizon: string) {
  const svg = mk<SVGSVGElement>('svg', { class: 'sv-art', preserveAspectRatio: 'xMidYMax meet', viewBox: viewBox(), 'aria-hidden': 'true', focusable: 'false' });
  mk('defs', {}, svg).innerHTML = `
    <linearGradient id="${id}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="900"><stop offset="0" stop-color="#03071a"/><stop offset=".62" stop-color="#0a1238"/><stop offset=".84" stop-color="${horizon}"/></linearGradient>
    <linearGradient id="${id}-gnd" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="0" y2="900"><stop offset="0" stop-color="#0a102c"/><stop offset="1" stop-color="#050a1a"/></linearGradient>
    <linearGradient id="${id}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".34"/><stop offset="1" stop-color="#ffb45a" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}-halo"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`;
  mk('rect', { x: -2000, y: -2000, width: 6000, height: 2900, fill: `url(#${id}-sky)` }, svg);
  const stars = mk('g', {}, svg);
  for (let i = 0; i < 160; i++) mk('circle', { class: 'sv-star', cx: -300 + rnd() * 2200, cy: -300 + rnd() * 720, r: rnd() < 0.15 ? 1.4 : 0.8, opacity: 0.15 + rnd() * 0.45 }, stars);
  return svg;
}

/** the CNG plant at the left of every scene: solar, two gensets, a battery */
function plant(layer: Element) {
  const g = mk('g', {}, layer);
  for (let i = 0; i < 3; i++) {
    const x = 318 + i * 38;
    mk('path', { class: 'sv-panel', 'data-x': 330, d: `M${x} ${GROUND - 34} l30 -22 h8 l-30 22 z` }, g);
    mk('path', { d: `M${x + 18} ${GROUND - 40} V${GROUND}`, stroke: 'rgba(160,180,230,.25)', 'stroke-width': 1.5 }, g);
  }
  ([[440, 'gen'], [536, 'gen'], [632, 'bat']] as const).forEach(([x, k]) => {
    const u = mk('g', { class: 'sv-unit-g', 'data-x': x }, g);
    const w = k === 'bat' ? 64 : 88, h = 52;
    mk('rect', { class: 'sv-unit' + (k === 'bat' ? ' bat' : ''), 'data-x': x, x, y: GROUND - h, width: w, height: h, rx: 2 }, u);
    if (k === 'gen') {
      let d = '';
      for (let lx = x + 6; lx < x + 52; lx += 5) d += `M${lx} ${GROUND - 44}V${GROUND - 8}`;
      mk('path', { class: 'sv-louvre', d }, u);
      mk('path', { d: `M${x + 70} ${GROUND - h} v-22 h6 v22`, fill: '#0e1638', stroke: 'rgba(255,138,31,.45)', 'stroke-width': 1.4 }, u);
    } else {
      for (let k2 = 0; k2 < 3; k2++) mk('rect', { class: 'sv-win', 'data-x': x + 10, style: '--wc:#1fe0c0', x: x + 10 + k2 * 16, y: GROUND - 36, width: 10, height: 20, rx: 1.5 }, u);
    }
  });
}

/** the cable: three ribbons from the plant, under the ground, across the scene; branches rise into each load */
function cable(layer: Element, branches: [number, number][]) {
  const g = mk('g', {}, layer);
  [792, 801, 810].forEach((y, k) => {
    const c = COL[TONES[k]];
    let d = `M680 ${GROUND - 20} C 700 ${GROUND + 10}, 700 ${y}, 740 ${y}`;
    for (let x = 740; x < 1700; x += 160) d += ` S ${x + 120} ${y + (((x / 160) | 0) % 2 ? 7 : -7)}, ${x + 160} ${y}`;
    mk('path', { class: 'sv-cable', d, stroke: c, color: c, pathLength: 1 }, g);
    mk('path', { class: 'sv-flow', d, stroke: c, style: `animation-delay:${-k * 1.1}s` }, g);
  });
  branches.forEach(([x, top], i) => {
    const c = COL[TONES[i % 3]], d = `M${x} 801 V${top}`;
    mk('path', { class: 'sv-cable sv-branch', d, stroke: c, color: c, pathLength: 1, 'data-x': x }, g);
    mk('path', { class: 'sv-flow', d, stroke: c }, g);
  });
}

function ground(id: string, layer: Element) {
  mk('rect', { x: -2000, y: GROUND, width: 6000, height: 400, fill: `url(#${id}-gnd)` }, layer);
  mk('line', { x1: 0, y1: GROUND, x2: W, y2: GROUND, stroke: 'rgba(160,180,230,.18)', 'stroke-width': 1.2 }, layer);
}

type BOpt = { cls?: string; far?: boolean; cw?: number; ch?: number; gx?: number; gy?: number; sparse?: number };
function building(layer: Element, x: number, w: number, h: number, opt: BOpt = {}) {
  const g = mk('g', { 'data-x': x }, layer);
  const top = GROUND - h;
  mk('rect', { class: opt.cls || 'sv-sil', x, y: top, width: w, height: h }, g);
  if (!opt.far) mk('path', { class: 'sv-edge', d: `M${x} ${GROUND}V${top}H${x + w}V${GROUND}` }, g);
  const cw = opt.cw || 9, ch = opt.ch || 12, gx = opt.gx || 7, gy = opt.gy || 9;
  for (let y = top + 14; y < GROUND - 16; y += ch + gy)
    for (let wx = x + 8; wx < x + w - cw - 4; wx += cw + gx) {
      if (rnd() < (opt.sparse || 0.25)) continue;
      const r = rnd(), wc = r < 0.55 ? '#ffd98a' : r < 0.85 ? '#fff1c9' : '#8fe8ff';
      mk('rect', { class: 'sv-win', 'data-x': x + (wx - x) * 0.5 + rnd() * 60, style: `--wc:${wc}`, x: wx, y, width: cw, height: ch }, g);
    }
}

function lampPost(layer: Element, id: string, x: number, h = 70) {
  const g = mk('g', { 'data-x': x }, layer);
  mk('path', { class: 'sv-cone', d: `M${x - 4} ${GROUND - h} L${x - 46} ${GROUND} H${x + 38} Z`, fill: `url(#${id}-cone)` }, g);
  mk('path', { d: `M${x} ${GROUND} V${GROUND - h} h-8`, stroke: '#1a2350', 'stroke-width': 3, fill: 'none' }, g);
  mk('circle', { class: 'sv-lamp', cx: x - 8, cy: GROUND - h + 2, r: 3.5 }, g);
}

/* ---------- Cities ---------- */
function city() {
  seed = 11;
  const svg = base('svc', '#1d1f52');
  const far = mk('g', {}, svg), mid = mk('g', {}, svg), front = mk('g', {}, svg);
  for (let x = -20; x < W; x += 40 + rnd() * 50) building(far, x, 40 + rnd() * 50, 90 + rnd() * 170, { far: true, cls: 'sv-sil-far', sparse: 0.7, cw: 5, ch: 6, gx: 6, gy: 8 });
  ground('svc', mid);
  plant(mid);
  const bs = [[740, 90, 230], [836, 70, 330], [912, 120, 260], [1040, 80, 350], [1126, 96, 300], [1228, 70, 200], [1306, 110, 340], [1424, 80, 250], [1510, 100, 180]];
  bs.forEach(([x, w, h]) => building(mid, x, w, h));
  // the tallest tower carries an aircraft light
  mk('path', { d: `M1080 ${GROUND - 350} V${GROUND - 400}`, stroke: '#1a2350', 'stroke-width': 2.5 }, mid);
  mk('circle', { class: 'sv-blink', cx: 1080, cy: GROUND - 402, r: 4 }, mid);
  for (let x = 760; x < W; x += 110) lampPost(front, 'svc', x);
  cable(front, [[790, GROUND], [960, GROUND], [1080, GROUND], [1350, GROUND], [1550, GROUND]]);
  return { svg };
}

/* ---------- Mines ---------- */
function mine() {
  seed = 23;
  const svg = base('svm', '#2a1a40');
  const back = mk('g', {}, svg), mid = mk('g', {}, svg), front = mk('g', {}, svg);
  // terraced waste dump and pit wall behind
  mk('path', { class: 'sv-sil-far', d: `M0 ${GROUND} L0 640 L180 600 L320 640 L420 ${GROUND} Z` }, back);
  const terraces = `M1130 ${GROUND} L1180 700 H1260 L1300 640 H1390 L1430 580 H1530 L1570 530 H1640`;
  mk('path', { class: 'sv-sil', d: `${terraces} V${GROUND} Z` }, back);
  mk('path', { d: terraces, fill: 'none', stroke: 'rgba(255,138,31,.28)', 'stroke-width': 1.6 }, back);
  // tanks beside the processing plant
  [[960, 40, 70], [1006, 30, 54]].forEach(([x, w, h]) => {
    mk('rect', { class: 'sv-sil', x, y: GROUND - h, width: w, height: h, rx: 3 }, back);
    mk('path', { class: 'sv-edge', d: `M${x} ${GROUND - h + 10} H${x + w}` }, back);
  });
  ground('svm', mid);
  plant(mid);
  // processing plant with stacks
  building(mid, 744, 150, 150, { sparse: 0.55, cw: 12, ch: 8, gx: 10, gy: 14 });
  building(mid, 894, 60, 96, { sparse: 0.5 });
  mk('rect', { class: 'sv-sil', x: 770, y: GROUND - 230, width: 14, height: 80 }, mid);
  mk('rect', { class: 'sv-sil', x: 806, y: GROUND - 210, width: 12, height: 60 }, mid);
  mk('circle', { class: 'sv-blink', cx: 777, cy: GROUND - 234, r: 3.5 }, mid);
  // stockpile and conveyor up to the plant
  mk('path', { class: 'sv-sil', d: `M1110 ${GROUND} L1170 ${GROUND - 64} L1230 ${GROUND} Z` }, mid);
  mk('path', { d: `M1160 ${GROUND - 50} L960 ${GROUND - 120}`, stroke: '#1a2350', 'stroke-width': 7 }, mid);
  mk('path', { class: 'sv-belt', d: `M1160 ${GROUND - 56} L960 ${GROUND - 126}` }, mid);
  for (let i = 0; i < 4; i++) { const x = 1140 - i * 50, y = GROUND - 56 - i * 17.5; mk('path', { d: `M${x} ${y} V${GROUND}`, stroke: '#141c44', 'stroke-width': 3 }, mid); }
  // headframe over the shaft, its wheel turning once the mine is powered
  const hx = 1020, ht = GROUND - 300;
  mk('path', { d: `M${hx - 40} ${GROUND} L${hx} ${ht} L${hx + 40} ${GROUND} M${hx - 26} ${GROUND - 100} H${hx + 26} M${hx - 13} ${GROUND - 200} H${hx + 13} M${hx} ${ht} L${hx + 80} ${GROUND}`, stroke: '#34428c', 'stroke-width': 5, fill: 'none' }, mid);
  const wheel = mk('g', { class: 'sv-wheel' }, mid);
  mk('circle', { cx: hx, cy: ht, r: 22, fill: 'none', stroke: '#ffb25a', 'stroke-width': 2.5, opacity: 0.85 }, wheel);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; mk('path', { d: `M${hx - Math.cos(a) * 22} ${ht - Math.sin(a) * 22} L${hx + Math.cos(a) * 22} ${ht + Math.sin(a) * 22}`, stroke: '#ffb25a', 'stroke-width': 1.5, opacity: 0.7 }, wheel); }
  mk('circle', { class: 'sv-halo', 'data-x': hx, cx: hx, cy: ht, r: 60, fill: 'url(#svm-halo)' }, mid);
  // floodlight masts
  [[930, 190], [1290, 220], [1480, 260]].forEach(([x, h]) => {
    const g = mk('g', { 'data-x': x }, front);
    mk('path', { class: 'sv-cone', d: `M${x - 6} ${GROUND - h} L${x - 80} ${GROUND} H${x + 80} L${x + 6} ${GROUND - h} Z`, fill: 'url(#svm-cone)' }, g);
    mk('path', { d: `M${x} ${GROUND} V${GROUND - h}`, stroke: '#1a2350', 'stroke-width': 4 }, g);
    mk('rect', { class: 'sv-lamp', x: x - 14, y: GROUND - h - 8, width: 28, height: 8, rx: 2 }, g);
  });
  // haul truck on the terrace road
  const truck = mk<SVGGElement>('g', { class: 'sv-truck' }, front);
  mk('path', { class: 'sv-cone', d: 'M64 -14 L180 -40 V12 Z', fill: 'url(#svm-cone)' }, truck);
  mk('path', { d: 'M0 -34 H52 L62 -14 H66 V0 H0 Z', fill: '#121a44', stroke: 'rgba(255,138,31,.6)', 'stroke-width': 1.4 }, truck);
  mk('rect', { x: 46, y: -46, width: 18, height: 16, fill: '#121a44', stroke: 'rgba(255,138,31,.6)', 'stroke-width': 1.2 }, truck);
  mk('circle', { cx: 14, cy: 2, r: 9, fill: '#070b20', stroke: '#2a3570' }, truck);
  mk('circle', { cx: 52, cy: 2, r: 9, fill: '#070b20', stroke: '#2a3570' }, truck);
  mk('circle', { class: 'sv-lamp', cx: 65, cy: -10, r: 3 }, truck);
  cable(front, [[800, GROUND], [920, GROUND], [1020, GROUND], [1290, GROUND], [1480, GROUND]]);
  return { svg, truck };
}

/* ---------- Events ---------- */
function event() {
  seed = 41;
  const svg = base('sve', '#271846');
  const back = mk('g', {}, svg), mid = mk('g', {}, svg), front = mk('g', {}, svg);
  mk('defs', {}, svg).innerHTML = `
    <radialGradient id="sve-wash"><stop offset="0" stop-color="#ffb45a" stop-opacity=".35"/><stop offset=".6" stop-color="#1fe0c0" stop-opacity=".08"/><stop offset="1" stop-color="#1fe0c0" stop-opacity="0"/></radialGradient>
    <radialGradient id="sve-bulb"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <linearGradient id="sve-crowd" gradientUnits="userSpaceOnUse" x1="0" y1="790" x2="0" y2="900"><stop offset="0" stop-color="#3a3470"/><stop offset=".22" stop-color="#141a48"/><stop offset="1" stop-color="#04071c"/></linearGradient>
    <linearGradient id="sve-scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#1fe0c0"/></linearGradient>
    ${TONES.map(k => `<linearGradient id="sve-b-${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${COL[k]}" stop-opacity=".55"/><stop offset="1" stop-color="${COL[k]}" stop-opacity="0"/></linearGradient>`).join('')}`;
  for (let x = -20; x < W; x += 50 + rnd() * 60) mk('rect', { class: 'sv-sil-far', x, y: GROUND - 40 - rnd() * 70, width: 40 + rnd() * 40, height: 120 }, back);
  ground('sve', mid);
  // light beams behind the stage, sweeping slowly once it is live
  const beams = mk('g', {}, mid);
  ([[880, 'amber', -26, 8, 9], [940, 'teal', 18, -10, 11], [1000, 'gold', -8, 14, 8], [1060, 'teal', 12, -20, 10], [1120, 'amber', 26, -6, 12]] as const).forEach(([x, k, a0, a1, d]) => {
    mk('path', { class: 'sv-beam', 'data-x': x, d: `M${x} 420 L${x - 46} -40 H${x + 46} Z`, fill: `url(#sve-b-${k})`, style: `transform-origin:${x}px 420px;--a0:${a0}deg;--a1:${a1}deg;--d:${d}s;transform:rotate(${a0}deg)` }, beams);
  });
  // stage: deck, towers, roof truss, screen, speaker hangs
  const sx0 = 820, sx1 = 1180;
  mk('rect', { class: 'sv-sil', x: sx0 - 10, y: GROUND - 64, width: sx1 - sx0 + 20, height: 64 }, mid);
  mk('path', { class: 'sv-edge', d: `M${sx0 - 10} ${GROUND - 64} H${sx1 + 10}` }, mid);
  [sx0, sx1 - 18].forEach(x => {
    mk('rect', { class: 'sv-sil', x, y: 410, width: 18, height: GROUND - 64 - 410 }, mid);
    let d = '';
    for (let y = 420; y < GROUND - 70; y += 24) d += `M${x} ${y} L${x + 18} ${y + 24} M${x + 18} ${y} L${x} ${y + 24}`;
    mk('path', { d, stroke: '#1d2758', 'stroke-width': 1.2 }, mid);
  });
  mk('rect', { class: 'sv-sil', x: sx0 - 20, y: 396, width: sx1 - sx0 + 40, height: 22 }, mid);
  { let d = ''; for (let x = sx0 - 20; x < sx1 + 20; x += 22) d += `M${x} 396 L${x + 22} 418 M${x + 22} 396 L${x} 418`; mk('path', { d, stroke: '#1d2758', 'stroke-width': 1.2 }, mid); }
  for (let x = sx0 + 10; x < sx1 - 10; x += 40) mk('circle', { class: 'sv-lamp', 'data-x': x, cx: x, cy: 424, r: 4 }, mid);
  mk('rect', { x: 880, y: 470, width: 240, height: 150, fill: '#070b22', stroke: '#1d2758', 'stroke-width': 2 }, mid);
  const scr = mk('g', { class: 'sv-screen' }, mid);
  mk('rect', { x: 884, y: 474, width: 232, height: 142, fill: 'url(#sve-scr)', opacity: 0.85 }, scr);
  mk('path', { d: 'M884 580 C 940 540, 980 600, 1040 560 S 1100 540, 1116 556 V616 H884 Z', fill: '#050a1a', opacity: 0.35 }, scr);
  [sx0 + 30, sx1 - 54].forEach(x => { for (let i = 0; i < 6; i++) mk('rect', { class: 'sv-sil', x: x + i * 1.5, y: 440 + i * 22, width: 24, height: 20, stroke: '#1d2758', 'stroke-width': 1 }, mid); });
  mk('ellipse', { class: 'sv-halo', 'data-x': 1000, cx: 1000, cy: GROUND + 40, rx: 420, ry: 90, fill: 'url(#sve-wash)' }, mid);
  plant(mid);
  // festoon lights strung over the crowd
  const fest = mk('g', {}, front);
  [[700, 820, 600], [1180, 1360, 580], [1360, 1600, 600]].forEach(([a, b, y]) => {
    mk('path', { d: `M${a} ${y} Q ${(a + b) / 2} ${y + 50}, ${b} ${y}`, stroke: '#2a3366', 'stroke-width': 1.4, fill: 'none' }, fest);
    for (let t = 0.06; t < 0.96; t += 0.08) {
      const x = a + (b - a) * t, yy = y + 2 * t * (1 - t) * 50 + 4;
      mk('circle', { class: 'sv-bulb-glow', 'data-x': x, cx: x, cy: yy, r: 12, fill: 'url(#sve-bulb)' }, fest);
      mk('circle', { class: 'sv-bulb', 'data-x': x, cx: x, cy: yy, r: 3 }, fest);
    }
    mk('path', { d: `M${a} ${y} V${GROUND}`, stroke: '#1a2350', 'stroke-width': 3 }, fest);
  });
  cable(front, [[830, GROUND - 64], [1000, GROUND - 64], [1170, GROUND - 64], [1360, GROUND], [1600, GROUND]]);
  // the crowd in front
  const crowd = mk('g', {}, svg);
  for (let x = 560; x < W + 60; x += 15 + rnd() * 10) {
    const h = 84 + rnd() * 34, y = H - h, arm = rnd() < 0.16;
    mk('path', { d: `M${x - 13} ${H} V${y + 26} q0 -10 13 -10 q13 0 13 10 V${H} Z`, fill: 'url(#sve-crowd)' }, crowd);
    mk('circle', { cx: x, cy: y + 6, r: 9, fill: 'url(#sve-crowd)' }, crowd);
    if (arm) mk('path', { d: `M${x + 8} ${y + 22} L${x + 18} ${y - 28}`, stroke: '#10163f', 'stroke-width': 6, 'stroke-linecap': 'round' }, crowd);
  }
  return { svg };
}

const BUILD = { city, mine, event };
const JITTER = ['sv-win', 'sv-bulb', 'sv-bulb-glow'];

/**
 * Draws a scene into host and powers it up the first time it is mostly on screen: the cable front sweeps left
 * to right and everything it passes switches on. Reduced motion: drawn fully powered, and nothing moves.
 * Returns the cleanup.
 */
export function mountScene(host: HTMLElement, kind: SceneKind, still: boolean) {
  const { svg, truck } = BUILD[kind]() as { svg: SVGSVGElement; truck?: SVGGElement };
  host.prepend(svg);
  const trunk = [...svg.querySelectorAll<SVGPathElement>('.sv-cable:not(.sv-branch)')];
  const branches = [...svg.querySelectorAll<SVGPathElement>('.sv-branch')];
  const items = [...svg.querySelectorAll<SVGElement>('[data-x]')].map(e => ({ e, x: +(e.dataset.x ?? 0) + (JITTER.some(c => e.classList.contains(c)) ? rnd() * 90 : 0) }));
  const X0 = 300, X1 = 1680;
  const setFront = (fx: number) => {
    const q = Math.max(0, Math.min(1, (fx - 680) / (X1 - 680)));
    trunk.forEach(p => p.setAttribute('stroke-dashoffset', String(1 - q)));
    branches.forEach(b => b.setAttribute('stroke-dashoffset', String(1 - Math.max(0, Math.min(1, (fx - +(b.dataset.x ?? 0)) / 60)))));
    items.forEach(it => it.e.classList.toggle('on', fx > it.x + 40));
  };
  setFront(X0);

  let raf = 0, truckRaf = 0, timer = 0, inView = false;
  const onResize = () => svg.setAttribute('viewBox', viewBox());
  window.addEventListener('resize', onResize);

  // the truck climbs the terrace road slowly, and starts again at the bottom
  const road = [[1180, 700], [1260, 700], [1300, 640], [1390, 640], [1430, 580], [1530, 580]];
  const seg = road.slice(1).map((p, i) => [road[i], p, Math.hypot(p[0] - road[i][0], p[1] - road[i][1])] as const);
  const L = seg.reduce((s, x) => s + x[2], 0);
  const place = (d: number) => {
    if (!truck) return;
    for (const [a, b, l] of seg) {
      if (d <= l) { const k = d / l; truck.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * k - 30} ${a[1] + (b[1] - a[1]) * k - 2}) scale(1.05)`); return; }
      d -= l;
    }
  };
  let dist = L * 0.6, last = 0;
  place(dist);
  const drive = (t: number) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (host.classList.contains('live')) { dist = (dist + dt * 14) % L; place(dist); }
    truckRaf = inView ? requestAnimationFrame(drive) : 0;
  };

  const run = () => {
    if (still) { setFront(X1 + 200); host.classList.add('live'); return; }
    let t0 = 0;
    const step = (t: number) => {
      t0 = t0 || t;
      const q = Math.min(1, (t - t0) / 4200), e = 1 - Math.pow(1 - q, 2.2);
      setFront(X0 + (X1 + 200 - X0) * e);
      if (q < 1) raf = requestAnimationFrame(step); else host.classList.add('live');
    };
    raf = requestAnimationFrame(step);
  };
  if (still) run();
  let started = still;
  const io = new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    // the ambient loops pause while the scene is off screen
    host.classList.toggle('in-view', inView);
    if (!started && en.intersectionRatio >= 0.4) { started = true; timer = window.setTimeout(run, 300); }
    if (truck && !still && inView && !truckRaf) { last = 0; truckRaf = requestAnimationFrame(drive); }
  }, { threshold: [0, 0.4] });
  io.observe(host);

  return () => {
    io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(truckRaf); clearTimeout(timer);
    window.removeEventListener('resize', onResize);
    host.classList.remove('live', 'in-view');
    svg.remove();
  };
}

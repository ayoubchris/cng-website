// "How it works" figure: a side elevation of a containerized plant, drawn as a technical sheet.
// It builds in five stages as you scroll (survey → deploy → connect → operate → evolve).
// st-* classes are GSAP hooks in useMotion.ts. Pure line work: no fills beyond white, no loops.

const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
const INK = '#0A2540';
const SOFT = '#8A9AAD';
const BLUE = '#0B63CE';
const G = 440; // ground line

const units = [230, 370, 510];
const UNIT_W = 120;
const UNIT_H = 78;

const unit = (x: number) => `
<g class="st-unit">
  <rect x="${x}" y="${G - UNIT_H}" width="${UNIT_W}" height="${UNIT_H}" fill="none" stroke="${INK}" stroke-width="1.5"/>
  <path d="${[14, 24, 34, 44, 54, 64, 74].map(o => `M${x + o} ${G - UNIT_H + 8} V${G - 8}`).join(' ')}" stroke="${INK}" stroke-width="0.8" fill="none"/>
  <rect x="${x + 90}" y="${G - UNIT_H + 10}" width="20" height="${UNIT_H - 20}" fill="none" stroke="${INK}" stroke-width="1"/>
  <path d="M${x + 90} ${G - 50} h20 M${x + 90} ${G - 40} h20 M${x + 90} ${G - 30} h20" stroke="${INK}" stroke-width="0.8"/>
  <path d="M${x + 30} ${G - UNIT_H} V${G - UNIT_H - 34} h12 V${G - UNIT_H}" fill="none" stroke="${INK}" stroke-width="1.3"/>
</g>`;

const panel = (x: number) =>
  `<g class="st-panel"><path d="M${x + 26} ${G + 70} V${G + 48}" stroke="${INK}" stroke-width="1.3"/><path d="M${x} ${G + 52} h52 l14 -26 h-52 Z" fill="none" stroke="${INK}" stroke-width="1.3"/><path d="M${x + 7} ${G + 39} h52 M${x + 26} ${G + 52} l14 -26" stroke="${INK}" stroke-width="0.7"/></g>`;

const callout = (x: number, y: number, n: number, lx: number, ly: number, label: string) => `
<g class="st-callout">
  <path d="M${x} ${y} L${lx} ${ly}" stroke="${BLUE}" stroke-width="1" fill="none"/>
  <circle cx="${lx}" cy="${ly}" r="13" fill="#FFFFFF" stroke="${BLUE}" stroke-width="1.3"/>
  <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${BLUE}">${n}</text>
  <text x="${lx + 20}" y="${ly + 4}" font-family="${MONO}" font-size="14" fill="${INK}">${label}</text>
</g>`;

const arrow = (x: number, y: number, dir: 1 | -1) => `M${x} ${y} l${6 * dir} -4 M${x} ${y} l${6 * dir} 4`;

const LINE = `M690 ${G - 96} Q 740 300 812 292 Q 900 312 972 292 Q 1010 300 1040 318`;

export const storySvg = `
<svg viewBox="0 140 1200 420" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Technical drawing in five stages: a surveyed site, containerized generator sets placed on pads, connections through a transformer and line to the site, numbered operating components, and solar panels with battery storage added in front.">
  <defs>
    <pattern id="stHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V10" stroke="${SOFT}" stroke-width="0.8"/></pattern>
  </defs>

  <!-- 01 Survey: ground, existing site, prepared pads, footprint dimension -->
  <g class="st-survey">
    <path class="st-draw" d="M20 ${G} H1180" stroke="${INK}" stroke-width="1.6" fill="none"/>
    <rect x="20" y="${G}" width="1160" height="14" fill="url(#stHatch)" opacity="0.7"/>
    <g class="st-site" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">
      <path class="st-draw" d="M1010 ${G} L1046 292 L1082 ${G} M1020 392 H1072 M1030 348 H1062 M1046 292 L1094 372"/>
      <circle class="st-draw" cx="1046" cy="290" r="10"/>
      <path class="st-draw" d="M1090 ${G} V362 H1170 V${G}"/>
    </g>
    <text x="1010" y="270" font-family="${MONO}" font-size="14" fill="${SOFT}">EXISTING SITE</text>
    <g class="st-pads" fill="none" stroke="${SOFT}" stroke-width="1.2" stroke-dasharray="6 5">
      ${units.map(x => `<rect x="${x - 8}" y="${G - 6}" width="${UNIT_W + 16}" height="6"/>`).join('')}
      <rect x="92" y="${G - 6}" width="118" height="6"/>
    </g>
    <g class="st-dim" stroke="${SOFT}" stroke-width="1" fill="none">
      <path class="st-draw" d="M92 ${G + 104} H646 M92 ${G + 96} V${G + 112} M646 ${G + 96} V${G + 112} ${arrow(92, G + 104, 1)} ${arrow(646, G + 104, -1)}"/>
    </g>
    <text class="st-dim-label" x="369" y="${G + 98}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${SOFT}">PLANT FOOTPRINT</text>
  </g>

  <!-- 02 Deploy: fuel storage and generator containers -->
  <g class="st-tank">
    <rect x="96" y="${G - 52}" width="110" height="46" rx="23" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <path d="M118 ${G - 6} V${G} M184 ${G - 6} V${G}" stroke="${INK}" stroke-width="1.5"/>
  </g>
  ${units.map(unit).join('')}

  <!-- 03 Connect: cabling, switchgear, transformer, line to site -->
  <g class="st-connect" fill="none" stroke="${INK}" stroke-width="1.4">
    <path class="st-draw" d="M206 ${G - 20} H230"/>
    ${units.map(x => `<path class="st-draw" d="M${x + UNIT_W} ${G - 16} H${x + UNIT_W + 10} V${G - 10} H650"/>`).join('')}
  </g>
  <g class="st-xfmr">
    <rect x="650" y="${G - 70}" width="76" height="70" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <path d="${[10, 20, 30, 40, 50, 60].map(o => `M${650 + o + 3} ${G - 62} v54`).join(' ')}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M664 ${G - 70} v-16 M686 ${G - 70} v-16 M708 ${G - 70} v-16" stroke="${INK}" stroke-width="2"/>
  </g>
  <g class="st-poles" stroke="${INK}" stroke-width="2" fill="none">
    <path class="st-draw" d="M812 ${G} V292 M792 296 H832"/>
    <path class="st-draw" d="M972 ${G} V292 M952 296 H992"/>
  </g>
  <path class="st-line st-draw" d="${LINE}" fill="none" stroke="${INK}" stroke-width="1.4"/>

  <!-- 04 Operate: numbered components -->
  ${callout(290, G - UNIT_H, 1, 290, 250, 'GENERATOR SETS')}
  ${callout(650, G - 10, 2, 600, 210, 'SWITCHGEAR')}
  ${callout(688, G - 86, 3, 720, 170, 'STEP-UP TRANSFORMER')}
  ${callout(151, G - 52, 4, 151, 320, 'FUEL STORAGE')}

  <!-- 05 Evolve: solar array and battery storage in front of the plant -->
  <g class="st-solar">${[110, 196, 282, 368, 454].map(panel).join('')}</g>
  <g class="st-bess">
    <rect x="560" y="${G + 26}" width="110" height="46" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <path d="M578 ${G + 38} h74 M578 ${G + 48} h74 M578 ${G + 58} h74" stroke="${INK}" stroke-width="0.8"/>
    <path class="st-tie" d="M670 ${G + 48} H760 V${G - 10} H726" fill="none" stroke="${BLUE}" stroke-width="1.3" stroke-dasharray="5 4"/>
    <text x="688" y="${G + 90}" font-family="${MONO}" font-size="14" fill="${BLUE}">SOLAR + STORAGE</text>
  </g>
</svg>`;

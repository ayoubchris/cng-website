// Hero figure: single-line diagram of a containerized plant, drawn as a technical sheet.
// Generator sets feed a synchronized bus, step up through a transformer and run out to the site,
// with a dashed tie for future solar + storage. Lines draw in once (DrawSVG); nothing loops.

const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
const INK = '#0A2540';
const SOFT = '#5B6B7D';
const BLUE = '#0B63CE';

const gensets = [80, 180, 280];
const BUS_X = 230;
const MID_Y = 180;

const genset = (y: number, i: number) => `
<g class="d-part">
  <circle cx="92" cy="${y}" r="26" class="d-line" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
  <path class="d-line" d="M78 ${y} q7 -12 14 0 t14 0" fill="none" stroke="${INK}" stroke-width="1.4"/>
  <text class="d-label" x="40" y="${y - 32}" font-family="${MONO}" font-size="10.5" fill="${INK}">G${i + 1}</text>
</g>`;

const breaker = (y: number) =>
  `<g class="d-part"><rect class="d-line" x="${170}" y="${y - 7}" width="14" height="14" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/><path class="d-line" d="M173 ${y + 4} L181 ${y - 4}" stroke="${INK}" stroke-width="1.4"/></g>`;

const callout = (x: number, y: number, n: number, lx: number, ly: number) => `
<g class="d-callout">
  <path class="d-line" d="M${x} ${y} L${lx} ${ly}" stroke="${BLUE}" stroke-width="1"/>
  <circle cx="${lx}" cy="${ly}" r="10" fill="#FFFFFF" stroke="${BLUE}" stroke-width="1.2"/>
  <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-family="${MONO}" font-size="10" fill="${BLUE}">${n}</text>
</g>`;

export const diagramSvg = `
<svg viewBox="0 0 600 400" width="100%" height="100%" role="img" aria-label="Single-line diagram: three generator sets feed a synchronized bus, a step-up transformer and a line to the customer's site, with a dashed connection for future solar and storage.">
  <g fill="none" stroke="${INK}" stroke-width="1.4">
    ${gensets.map(y => `<path class="d-line" d="M118 ${y} H170 M184 ${y} H${BUS_X}"/>`).join('')}
    <path class="d-line" d="M${BUS_X} 56 V304" stroke-width="3"/>
    <path class="d-line" d="M${BUS_X} ${MID_Y} H288"/>
    <path class="d-line" d="M340 ${MID_Y} H452"/>
    <path class="d-fade" d="M${BUS_X} 304 V352 H330" stroke-dasharray="5 5" stroke="${SOFT}"/>
  </g>

  ${gensets.map((y, i) => genset(y, i) + breaker(y)).join('')}

  <g class="d-part">
    <circle class="d-line" cx="302" cy="${MID_Y}" r="20" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <circle class="d-line" cx="326" cy="${MID_Y}" r="20" fill="none" stroke="${INK}" stroke-width="1.4"/>
  </g>

  <g class="d-part">
    <rect class="d-line" x="452" y="${MID_Y - 54}" width="112" height="108" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
    <path class="d-line" d="M480 ${MID_Y + 36} L508 ${MID_Y - 30} L536 ${MID_Y + 36} M488 ${MID_Y + 12} H528 M496 ${MID_Y - 10} H520" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <text class="d-label" x="452" y="${MID_Y - 64}" font-family="${MONO}" font-size="10.5" fill="${INK}">LOAD / SITE</text>
  </g>

  <g class="d-part">
    <rect class="d-fade" x="330" y="330" width="140" height="44" fill="#FFFFFF" stroke="${SOFT}" stroke-width="1.2" stroke-dasharray="5 5"/>
    <text class="d-label" x="342" y="349" font-family="${MONO}" font-size="10" fill="${SOFT}">SOLAR + STORAGE</text>
    <text class="d-label" x="342" y="363" font-family="${MONO}" font-size="10" fill="${SOFT}">FUTURE TIE-IN</text>
  </g>

  <text class="d-label" x="${BUS_X - 8}" y="50" text-anchor="end" font-family="${MONO}" font-size="10" fill="${SOFT}">SYNC BUS</text>

  ${callout(92, 54, 1, 92, 26)}
  ${callout(BUS_X, 70, 2, 268, 34)}
  ${callout(314, 160, 3, 314, 110)}
  ${callout(508, MID_Y + 54, 4, 508, 252)}
</svg>`;

export const diagramLegend = ['Generator sets', 'Synchronized switchgear', 'Step-up transformer', 'Your site or the grid'];

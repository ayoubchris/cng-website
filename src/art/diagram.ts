// Hero graphic: a single-line plant schematic on navy.
// Three gensets feed a sync bus, step up through a transformer and run out to the customer's site,
// with a dashed hybrid-ready tie for solar + storage. GSAP hooks: d-* classes and #d-route-* paths.

const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
const LINE = '#3E6A99';
const BRIGHT = '#7FB2F0';
const LABEL = '#8FA6BF';

const gensets = [70, 170, 270];
const BUS_X = 214;
const MID_Y = 170;

const genset = (y: number, i: number) => `
<g class="d-gen">
  <rect x="24" y="${y - 30}" width="122" height="60" rx="4" fill="#0F2F52" stroke="${LINE}" stroke-width="1.5"/>
  <path d="${[0, 1, 2, 3, 4, 5].map(k => `M${36 + k * 9} ${y - 20} V${y + 20}`).join(' ')}" stroke="#1D4774" stroke-width="2"/>
  <text class="d-label" x="96" y="${y - 6}" font-family="${MONO}" font-size="11" fill="${BRIGHT}">GEN ${String(i + 1).padStart(2, '0')}</text>
  <text x="96" y="${y + 12}" font-family="${MONO}" font-size="9.5" fill="${LABEL}">diesel</text>
  <circle class="d-led" cx="134" cy="${y - 19}" r="3.5" fill="#2FBF71"/>
</g>`;

/** Paths the current pulses travel along (MotionPath). Also drawn as the static wires. */
export const routes = gensets.map(y => `M146 ${y} H${BUS_X} V${MID_Y} H420`);

export const diagramSvg = `
<svg viewBox="0 0 560 400" width="100%" height="100%" role="img" aria-label="Schematic: three generator sets feed a synchronized bus, a transformer steps the power up, and a line carries it to the customer's site. A dashed tie shows where solar and storage connect.">
  <defs>
    <pattern id="dGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#12375F" stroke-width="0.6"/></pattern>
  </defs>
  <rect width="560" height="400" fill="url(#dGrid)" opacity="0.7"/>

  <g class="d-wires" fill="none" stroke="${LINE}" stroke-width="1.6">
    ${gensets.map(y => `<path class="d-wire" d="M146 ${y} H${BUS_X}"/>`).join('')}
    <path class="d-wire d-bus" d="M${BUS_X} 52 V288" stroke="${BRIGHT}" stroke-width="3"/>
    <path class="d-wire" d="M${BUS_X} ${MID_Y} H262"/>
    <path class="d-wire" d="M310 ${MID_Y} H420"/>
    <path class="d-wire d-hybrid" d="M${BUS_X} 288 V340 H300" stroke-dasharray="5 6"/>
  </g>

  ${gensets.map((y, i) => `<g class="d-breaker"><rect x="${172}" y="${y - 7}" width="14" height="14" fill="#0A2540" stroke="${BRIGHT}" stroke-width="1.4"/><path d="M175 ${y + 4} L183 ${y - 4}" stroke="${BRIGHT}" stroke-width="1.4"/></g>${genset(y, i)}`).join('')}

  <text class="d-label" x="${BUS_X + 8}" y="46" font-family="${MONO}" font-size="10" fill="${LABEL}">sync bus</text>

  <g class="d-xfmr">
    <circle cx="276" cy="${MID_Y}" r="19" fill="none" stroke="${BRIGHT}" stroke-width="1.8"/>
    <circle cx="296" cy="${MID_Y}" r="19" fill="none" stroke="${BRIGHT}" stroke-width="1.8"/>
    <text class="d-label" x="286" y="${MID_Y + 40}" text-anchor="middle" font-family="${MONO}" font-size="10" fill="${LABEL}">step-up</text>
  </g>

  <g class="d-site">
    <rect x="420" y="${MID_Y - 62}" width="120" height="124" rx="4" fill="#0F2F52" stroke="${LINE}" stroke-width="1.5"/>
    <path d="M454 ${MID_Y + 40} L478 ${MID_Y - 36} L502 ${MID_Y + 40} M461 ${MID_Y + 16} H495 M468 ${MID_Y - 8} H488" fill="none" stroke="${BRIGHT}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="478" cy="${MID_Y - 38}" r="6" fill="#0A2540" stroke="${BRIGHT}" stroke-width="1.8"/>
    <rect class="d-glow" x="506" y="${MID_Y + 14}" width="22" height="26" fill="#F6C453" opacity="0.9"/>
    <text class="d-label" x="430" y="${MID_Y - 44}" font-family="${MONO}" font-size="11" fill="${BRIGHT}">YOUR SITE</text>
  </g>

  <g class="d-hyb">
    <rect x="300" y="318" width="150" height="44" rx="4" fill="none" stroke="${LINE}" stroke-width="1.4" stroke-dasharray="5 6"/>
    <path d="M314 346 l10 -14 h22 l-10 14 Z M340 346 l10 -14 h22 l-10 14 Z" fill="#1D4774" stroke="${BRIGHT}" stroke-width="1"/>
    <text class="d-label" x="384" y="337" font-family="${MONO}" font-size="10" fill="${BRIGHT}">solar +</text>
    <text class="d-label" x="384" y="351" font-family="${MONO}" font-size="10" fill="${BRIGHT}">storage</text>
    <text class="d-label" x="300" y="380" font-family="${MONO}" font-size="9.5" fill="${LABEL}">hybrid-ready</text>
  </g>

  ${routes.map((d, i) => `<path id="d-route-${i}" d="${d}" fill="none" stroke="none"/>`).join('')}
  <g class="d-pulses">
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle class="d-pulse" data-route="${i % 3}" r="3.2" fill="${BRIGHT}" opacity="0"/>`).join('')}
  </g>
</svg>`;

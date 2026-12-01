// "Site story" landscape: an empty site that fills in over five scroll chapters
// (arrive → connect → operate → go hybrid → lights on). s-* classes are GSAP hooks in useMotion.ts.

const DISPLAY = 'Space Grotesk Variable, sans-serif';
const GROUND = 430;

const unit = (x: number, i: number) => `
<g class="s-unit">
  <rect x="${x}" y="${GROUND - 72}" width="108" height="72" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.8"/>
  <path d="${[12, 22, 32, 42, 52, 62, 72].map(o => `M${x + o} ${GROUND - 68} V${GROUND - 4}`).join(' ')}" stroke="#DDE5EE" stroke-width="1.4"/>
  <rect x="${x + 86}" y="${GROUND - 64}" width="16" height="56" fill="#E6EDF5" stroke="#0A2540"/>
  <rect x="${x + 10}" y="${GROUND - 62}" width="36" height="13" fill="#0B63CE"/>
  <text x="${x + 28}" y="${GROUND - 52}" text-anchor="middle" font-family="${DISPLAY}" font-size="9.5" font-weight="700" fill="#FFFFFF">CNG</text>
  <circle class="s-led" cx="${x + 72}" cy="${GROUND - 56}" r="3.4" fill="#9FB2C6"/>
  <rect x="${x + 26}" y="${GROUND - 104}" width="8" height="32" fill="#0A2540"/>
  <g class="s-smoke" opacity="0">
    ${[0, 1.4]
      .map(
        d => `<circle cx="${x + 30}" cy="${GROUND - 108}" r="5" fill="#AFC0D3" opacity="0">
      <animate attributeName="cy" values="${GROUND - 108};${GROUND - 180}" dur="3.2s" begin="${i * 0.4 + d}s" repeatCount="indefinite"/>
      <animate attributeName="r" values="5;16" dur="3.2s" begin="${i * 0.4 + d}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.7;0" dur="3.2s" begin="${i * 0.4 + d}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join('')}
  </g>
</g>`;

const units = [190, 318, 446];
const panels = [150, 214, 278, 342, 406, 470];
const stars = [
  [120, -120], [300, -60], [480, -170], [660, -90], [820, -150], [1000, -70], [1150, -180], [40, -30],
  [80, 60], [160, 120], [260, 48], [340, 96], [440, 40], [520, 110], [610, 64], [700, 30],
  [780, 104], [880, 52], [960, 118], [1040, 36], [1120, 88], [1170, 140], [40, 150], [560, 160]
];

const crew = (x: number) => `
<g class="s-crew">
  <circle cx="${x}" cy="${GROUND - 34}" r="5" fill="#0A2540"/>
  <path d="M${x - 7} ${GROUND - 36} h14" stroke="#F6C453" stroke-width="3" stroke-linecap="round"/>
  <rect x="${x - 5}" y="${GROUND - 28}" width="10" height="16" rx="2" fill="#F08A24"/>
  <path d="M${x - 3} ${GROUND - 12} V${GROUND} M${x + 3} ${GROUND - 12} V${GROUND}" stroke="#0A2540" stroke-width="2.4"/>
</g>`;

const LINE_PATH = `M590 ${GROUND - 62} Q 640 270 702 262 Q 790 290 872 262 Q 930 280 968 300`;

export const storySvg = `
<svg viewBox="0 -240 1200 800" width="100%" height="100%" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration: generator containers arrive at an empty site, are connected through a transformer and power line to a mine, operated by crews, joined by solar panels and batteries, and keep the mine lit at night.">
  <rect class="s-sky" y="-240" width="1200" height="800" fill="#EAF1F9"/>
  <g class="s-stars" opacity="0" fill="#FFFFFF">${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.8 : 1.2}"/>`).join('')}</g>
  <circle class="s-sun" cx="1040" cy="96" r="38" fill="#F6C453"/>
  <g class="s-moon" opacity="0"><circle cx="760" cy="-40" r="26" fill="#E9EEF5"/><circle cx="772" cy="-48" r="24" fill="#0A2540"/></g>
  <path class="s-hills" d="M0 330 C 160 290 300 318 460 300 C 640 280 760 330 940 300 C 1060 282 1140 300 1200 296 L1200 ${GROUND} L0 ${GROUND} Z" fill="#DCE6F1"/>
  <rect class="s-ground" y="${GROUND}" width="1200" height="${560 - GROUND}" fill="#CBD8E6"/>
  <rect class="s-road" y="${GROUND + 18}" width="1200" height="10" fill="#BCCADB"/>

  <g class="s-pads" fill="#B4C3D4">${units.map(x => `<rect x="${x - 6}" y="${GROUND - 2}" width="120" height="8"/>`).join('')}</g>
  <g class="s-stakes" stroke="#F08A24" stroke-width="2">${units.map(x => `<path d="M${x + 4} ${GROUND} V${GROUND - 16} M${x + 104} ${GROUND} V${GROUND - 16}"/>`).join('')}</g>

  <g class="s-tank">
    <rect x="46" y="${GROUND - 40}" width="112" height="40" rx="20" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.8"/>
    <text x="102" y="${GROUND - 16}" text-anchor="middle" font-family="${DISPLAY}" font-size="10" font-weight="600" fill="#0A2540">DIESEL</text>
  </g>

  <g class="s-cables" fill="none" stroke="#0A2540" stroke-width="2">
    <path class="s-cable" d="M158 ${GROUND - 14} H190"/>
    ${units.map(x => `<path class="s-cable" d="M${x + 108} ${GROUND - 20} H${x + 118} V${GROUND - 8} H560"/>`).join('')}
  </g>

  ${units.map((x, i) => unit(x, i)).join('')}

  <g class="s-xfmr">
    <rect x="560" y="${GROUND - 58}" width="60" height="58" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.8"/>
    <path d="${[6, 14, 22, 30, 38, 46, 54].map(o => `M${560 + o} ${GROUND - 52} v46`).join(' ')}" stroke="#C3D1E0" stroke-width="2.4"/>
    <g fill="#425466"><rect x="570" y="${GROUND - 72}" width="7" height="14"/><rect x="586" y="${GROUND - 72}" width="7" height="14"/><rect x="602" y="${GROUND - 72}" width="7" height="14"/></g>
  </g>

  <g class="s-poles" fill="#0A2540">
    <g class="s-pole"><rect x="698" y="258" width="7" height="${GROUND - 258}"/><rect x="682" y="258" width="40" height="5"/></g>
    <g class="s-pole"><rect x="868" y="258" width="7" height="${GROUND - 258}"/><rect x="852" y="258" width="40" height="5"/></g>
  </g>
  <path class="s-line" d="${LINE_PATH}" fill="none" stroke="#0A2540" stroke-width="1.8"/>
  <path class="s-flow" d="${LINE_PATH}" fill="none" stroke="#0B63CE" stroke-width="3.5" stroke-dasharray="5 12" stroke-linecap="round" opacity="0"><animate attributeName="stroke-dashoffset" values="34;0" dur="0.9s" repeatCount="indefinite"/></path>

  <g class="s-mine">
    <path class="s-frame" d="M940 ${GROUND} L976 280 L1012 ${GROUND} M950 380 H1002 M960 336 H992 M976 280 L1024 360" fill="none" stroke="#0A2540" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="976" cy="278" r="11" fill="#FFFFFF" stroke="#0A2540" stroke-width="2.4"/>
    <path d="M976 268 V288 M966 278 H986" stroke="#0A2540" stroke-width="1.8"><animateTransform attributeName="transform" type="rotate" from="0 976 278" to="360 976 278" dur="5s" repeatCount="indefinite"/></path>
    <rect x="1018" y="350" width="150" height="80" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.8"/>
    <path d="M1018 350 L1050 326 H1136 L1168 350" fill="#E6EDF5" stroke="#0A2540" stroke-width="1.8"/>
    <g class="s-wins" fill="#C3D1E0">${[1034, 1062, 1090, 1118, 1146].map(x => `<rect class="s-win" x="${x - 6}" y="368" width="14" height="14"/>`).join('')}</g>
    <circle class="s-lamp" cx="976" cy="262" r="40" fill="#F6C453" opacity="0"/>
  </g>

  <g class="s-solar">
    ${panels.map(x => `<g class="s-panel"><path d="M${x + 22} ${GROUND + 112} V${GROUND + 92}" stroke="#0A2540" stroke-width="2"/><path d="M${x} ${GROUND + 96} h46 l10 -22 h-46 Z" fill="#0B63CE" stroke="#0A2540" stroke-width="1.2"/><path d="M${x + 5} ${GROUND + 85} h46" stroke="#6FA6EA" stroke-width="1"/></g>`).join('')}
  </g>
  <g class="s-batt">
    <rect x="560" y="${GROUND + 62}" width="104" height="50" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.8"/>
    <rect x="572" y="${GROUND + 74}" width="34" height="12" fill="#0E7A4D"/>
    <path d="M622 ${GROUND + 76} h28 M622 ${GROUND + 84} h28 M622 ${GROUND + 92} h28 M622 ${GROUND + 100} h28" stroke="#C3D1E0" stroke-width="2"/>
    <text x="589" y="${GROUND + 106}" text-anchor="middle" font-family="${DISPLAY}" font-size="9" font-weight="700" fill="#0A2540">BESS</text>
  </g>

  ${crew(300)}${crew(536)}
</svg>`;

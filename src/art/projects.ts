// Mini scenes for the project cards.

const svg = (body: string) =>
  `<svg viewBox="0 0 360 220" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${body}</svg>`;

const xs = [36, 112, 188, 264];

export const conventionalSvg = svg(`
  <circle cx="304" cy="46" r="14" fill="#F6E7B0"/>
  <g fill="#C9D4E0"><circle cx="60" cy="40" r="1.2"/><circle cx="140" cy="26" r="1"/><circle cx="220" cy="52" r="1.2"/><circle cx="250" cy="20" r="1"/></g>
  <rect x="0" y="168" width="360" height="52" fill="#0A2540"/>
  ${xs
    .map(
      (x, i) => `
    <rect x="${x}" y="128" width="64" height="40" fill="#E6EDF5"/>
    <rect x="${x + 6}" y="134" width="22" height="8" fill="#0B63CE"/>
    <rect x="${x + 50}" y="132" width="10" height="32" fill="#9FB2C6"/>
    <rect x="${x + 14}" y="108" width="6" height="20" fill="#C9D4E0"/>
    <circle cx="${x + 40}" cy="138" r="2.2" fill="#19B36B"><animate attributeName="opacity" values="1;0.2;1" dur="1.4s" begin="${i * 0.35}s" repeatCount="indefinite"/></circle>
    <circle cx="${x + 17}" cy="104" r="3" fill="#5C7189" opacity="0">
      <animate attributeName="cy" values="104;60" dur="2.8s" begin="${i * 0.7}s" repeatCount="indefinite"/>
      <animate attributeName="r" values="3;10" dur="2.8s" begin="${i * 0.7}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.8;0" dur="2.8s" begin="${i * 0.7}s" repeatCount="indefinite"/>
    </circle>`
    )
    .join('')}
`);

const panel = (x: number, y: number) => `<path d="M${x} ${y} h30 l7 -16 h-30 Z" fill="#0B63CE"/>`;

export const hybridSvg = svg(`
  <circle cx="60" cy="50" r="20" fill="#F6C453"/>
  <rect x="0" y="168" width="360" height="52" fill="#CBD8E6"/>
  ${[16, 56, 96, 136].map(x => panel(x, 166)).join('')}
  ${[36, 76, 116, 156].map(x => panel(x, 140)).join('')}
  <path d="M30 148 V166 M70 148 V166 M50 122 V140 M90 122 V140 M130 122 V140 M170 122 V140" stroke="#0A2540" stroke-width="1.2"/>
  <rect x="206" y="126" width="78" height="42" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <rect x="212" y="132" width="24" height="9" fill="#0B63CE"/>
  <rect x="266" y="130" width="12" height="34" fill="#E6EDF5" stroke="#0A2540"/>
  <rect x="222" y="104" width="6" height="22" fill="#0A2540"/>
  <rect x="294" y="138" width="50" height="30" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <rect x="302" y="146" width="34" height="14" fill="none" stroke="#0A2540"/><rect x="336" y="150" width="3" height="6" fill="#0A2540"/>
  <rect x="304" y="148" width="30" height="10" fill="#0E7A4D"><animate attributeName="width" values="4;30;30" dur="3s" repeatCount="indefinite"/></rect>
  <path d="M186 160 H206 M284 160 H294" stroke="#0B63CE" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" repeatCount="indefinite"/></path>
`);

export const waterSvg = svg(`
  <circle cx="318" cy="58" r="16" fill="#F6C453"/>
  <rect x="0" y="168" width="360" height="52" fill="#CBD8E6"/>
  <rect x="40" y="86" width="74" height="82" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <rect x="42" y="124" width="70" height="42" fill="#5FB3D9"><animate attributeName="y" values="132;116;132" dur="4s" repeatCount="indefinite"/><animate attributeName="height" values="34;50;34" dur="4s" repeatCount="indefinite"/></rect>
  <ellipse cx="77" cy="86" rx="37" ry="7" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <rect x="150" y="124" width="130" height="44" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <rect x="158" y="131" width="26" height="10" fill="#0B63CE"/>
  <text x="171" y="139" text-anchor="middle" font-family="Space Grotesk Variable, sans-serif" font-size="8" font-weight="700" fill="#FFFFFF">RO</text>
  <g fill="#E6EDF5" stroke="#0A2540"><rect x="196" y="146" width="74" height="6" rx="3"/><rect x="196" y="156" width="74" height="6" rx="3"/></g>
  <path d="M150 150 H114" stroke="#0B63CE" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="0;20" dur="0.9s" repeatCount="indefinite"/></path>
  <path d="M280 140 H312 V150" fill="none" stroke="#0A2540" stroke-width="3"/>
  <circle cx="312" cy="156" r="3" fill="#5FB3D9"><animate attributeName="cy" values="154;168" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1s" repeatCount="indefinite"/></circle>
`);

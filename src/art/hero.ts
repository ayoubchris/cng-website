// Hero illustration: on-site power plant (fuel → gensets → transformer → line → mine).
// Class names (g-*) are animated by GSAP in App.tsx; SMIL handles the ambient loops.

const unit = (x: number, begin: number) => `
<g class="g-unit">
  <rect x="${x}" y="290" width="84" height="60" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
  <path d="${[10, 18, 26, 34, 42, 50, 58].map(o => `M${x + o} 293 V347`).join(' ')}" stroke="#DDE5EE"/>
  <rect x="${x + 66}" y="296" width="14" height="48" fill="#E6EDF5" stroke="#0A2540"/>
  <path d="${[302, 308, 314, 320, 326, 332, 338].map(y => `M${x + 66} ${y} h14`).join(' ')}" stroke="#9FB2C6"/>
  <rect x="${x + 8}" y="298" width="30" height="11" fill="#0B63CE"/>
  <text x="${x + 23}" y="306.5" text-anchor="middle" font-family="Space Grotesk Variable, sans-serif" font-size="8" font-weight="700" fill="#FFFFFF">CNG</text>
  <circle cx="${x + 56}" cy="303" r="2.6" fill="#19B36B"><animate attributeName="opacity" values="1;0.25;1" dur="1.6s" begin="${begin}s" repeatCount="indefinite"/></circle>
  <rect x="${x + 20}" y="262" width="7" height="28" fill="#0A2540"/>
  <rect x="${x + 15}" y="272" width="17" height="11" rx="3" fill="#425466"/>
  ${[0, 1.5]
    .map(
      d => `<circle cx="${x + 23.5}" cy="258" r="4" fill="#AFC0D3" opacity="0">
    <animate attributeName="cy" values="258;196" dur="3s" begin="${begin + d}s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;14" dur="3s" begin="${begin + d}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.7;0" dur="3s" begin="${begin + d}s" repeatCount="indefinite"/>
  </circle>`
    )
    .join('')}
</g>`;

const panels = [30, 66, 102, 138, 174];

export const heroSvg = `
<svg viewBox="0 0 600 480" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Illustration: containerized diesel generators and solar panels powering a mine site through a transformer and power line">
  <circle class="g-sun" cx="530" cy="78" r="28" fill="#F6C453"/>
  <path class="g-hill" d="M0 268 C 110 236 230 252 330 276 C 430 300 520 250 600 262 L600 480 L0 480 Z" fill="#DCE6F1"/>
  <g class="g-town" fill="#C3D1E0"><rect x="352" y="262" width="14" height="26"/><rect x="368" y="254" width="10" height="34"/><rect x="380" y="268" width="18" height="20"/></g>
  <g class="g-solar">
    ${panels
      .map(
        x => `<g><path d="M${x + 14} 256 V266" stroke="#0A2540" stroke-width="1.5"/><path d="M${x} 258 h28 l6 -14 h-28 Z" fill="#0B63CE"/><path d="M${x + 3} 251 h28" stroke="#6FA6EA" stroke-width="0.8"/></g>`
      )
      .join('')}
  </g>
  <rect x="0" y="360" width="600" height="120" fill="#CBD8E6"/>
  <rect x="0" y="384" width="600" height="8" fill="#BCCADB"/>
  <rect x="104" y="350" width="290" height="10" fill="#B4C3D4"/>
  <g class="g-tank">
    <rect x="24" y="320" width="74" height="30" rx="15" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
    <rect x="34" y="350" width="8" height="10" fill="#0A2540"/><rect x="80" y="350" width="8" height="10" fill="#0A2540"/>
    <text x="61" y="338" text-anchor="middle" font-family="Inter Variable, sans-serif" font-size="8" font-weight="600" fill="#0A2540">DIESEL</text>
    <path d="M98 342 H110" stroke="#0A2540" stroke-width="2"/>
  </g>
  ${unit(110, 0)}${unit(204, 0.5)}${unit(298, 1)}
  <g class="g-xfmr">
    <path d="M382 340 H400" stroke="#0A2540" stroke-width="2"/>
    <rect x="400" y="312" width="46" height="38" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
    <path d="M405 316 v30 M411 316 v30 M417 316 v30 M423 316 v30 M429 316 v30 M435 316 v30 M441 316 v30" stroke="#C3D1E0" stroke-width="2"/>
    <g fill="#425466"><rect x="408" y="302" width="5" height="10"/><rect x="420.5" y="302" width="5" height="10"/><rect x="433" y="302" width="5" height="10"/></g>
  </g>
  <g class="g-pole"><rect x="466" y="250" width="5" height="110" fill="#0A2540"/><rect x="455" y="252" width="27" height="4" fill="#0A2540"/></g>
  <path class="g-line" d="M423 302 Q 448 288 468 254 Q 520 270 568 312" fill="none" stroke="#0A2540" stroke-width="1.5"/>
  <path class="g-flow" d="M423 302 Q 448 288 468 254 Q 520 270 568 312" fill="none" stroke="#0B63CE" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="28;0" dur="0.9s" repeatCount="indefinite"/></path>
  <g class="g-mine">
    <path d="M500 360 L528 246 L556 360 M509 322 H547 M516 292 H540 M528 246 L566 312" fill="none" stroke="#0A2540" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="528" cy="244" r="9" fill="#FFFFFF" stroke="#0A2540" stroke-width="2"/>
    <path d="M528 236 V252 M520 244 H536" stroke="#0A2540" stroke-width="1.5"><animateTransform attributeName="transform" type="rotate" from="0 528 244" to="360 528 244" dur="4s" repeatCount="indefinite"/></path>
    <rect x="556" y="312" width="40" height="48" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.5"/>
    <rect x="564" y="324" width="9" height="9" fill="#F6C453"><animate attributeName="opacity" values="0.55;1;0.55" dur="2.4s" repeatCount="indefinite"/></rect>
    <rect x="579" y="324" width="9" height="9" fill="#F6C453"><animate attributeName="opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite"/></rect>
  </g>
</svg>`;

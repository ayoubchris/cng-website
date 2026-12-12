// Footprint figure: a regional hub serving sites, drawn as a plan on the evening sky.
// Spokes draw in once on scroll (DrawSVG), then one pulse travels out to each site. Nothing loops.
// Each site takes the colour of the energy it mostly runs on (src/hero3d/state.ts COLORS).

const SANS = "'Inter Variable', Inter, system-ui, sans-serif";

type Site = { x: number; y: number; color: string; lx?: number; ly?: number; anchor?: string };
export type HubText = { aria: string; hub: string; labels: string[] };

const sites: Site[] = [
  { x: 96, y: 104, color: '#ff9a2e', ly: 80 },
  { x: 372, y: 92, color: '#3d9bff', ly: 68 },
  { x: 396, y: 292, color: '#59d6ff', ly: 324 },
  { x: 104, y: 338, color: '#ffd23f', ly: 370 },
  { x: 262, y: 392, color: '#1fe0c0', lx: 282, ly: 397, anchor: 'start' }
];

const HUB = { x: 230, y: 220 };

/** Labels come from the page's copy (src/i18n.ts), so the figure reads in the page's language. */
export const hubSvg = (text: HubText) => `
<svg viewBox="0 0 460 460" width="100%" height="100%" role="img" aria-label="${text.aria}">
  <defs>
    <pattern id="hubGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="0.8"/></pattern>
    <radialGradient id="hubFade" cx="50%" cy="48%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="hubMask"><rect width="460" height="460" fill="url(#hubFade)"/></mask>
    <radialGradient id="hubGlow"><stop offset="0" stop-color="#FFC72C" stop-opacity="0.35"/><stop offset="1" stop-color="#FFC72C" stop-opacity="0"/></radialGradient>
    ${sites
      .map(
        (s, i) =>
          `<linearGradient id="spoke${i}" gradientUnits="userSpaceOnUse" x1="${HUB.x}" y1="${HUB.y}" x2="${s.x}" y2="${s.y}"><stop offset="0" stop-color="#FFC72C" stop-opacity="0.5"/><stop offset="1" stop-color="${s.color}"/></linearGradient>`
      )
      .join('')}
  </defs>
  <rect width="460" height="460" fill="url(#hubGrid)" mask="url(#hubMask)"/>
  <circle cx="${HUB.x}" cy="${HUB.y}" r="120" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1" stroke-dasharray="2 6"/>
  <circle cx="${HUB.x}" cy="${HUB.y}" r="190" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="2 6"/>
  ${sites.map((s, i) => `<path class="hub-spoke" d="M${HUB.x} ${HUB.y} L${s.x} ${s.y}" stroke="url(#spoke${i})" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('')}
  ${sites.map(s => `<circle class="hub-pulse" cx="${HUB.x}" cy="${HUB.y}" r="3" fill="${s.color}" data-x="${s.x}" data-y="${s.y}" opacity="0"/>`).join('')}
  <g class="hub-core">
    <circle cx="${HUB.x}" cy="${HUB.y}" r="64" fill="url(#hubGlow)"/>
    <rect x="${HUB.x - 20}" y="${HUB.y - 20}" width="40" height="40" rx="10" fill="#FFC72C"/>
    <path d="M${HUB.x - 8} ${HUB.y} H${HUB.x + 8} M${HUB.x} ${HUB.y - 8} V${HUB.y + 8}" stroke="#0A2540" stroke-width="2" stroke-linecap="round"/>
    <text x="${HUB.x}" y="${HUB.y + 44}" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="600" fill="#FFFFFF">${text.hub}</text>
  </g>
  ${sites
    .map(
      (s, i) => `<g class="hub-node">
    <circle class="hub-ping" cx="${s.x}" cy="${s.y}" r="7" fill="none" stroke="${s.color}" stroke-width="1.2" opacity="0"/>
    <circle cx="${s.x}" cy="${s.y}" r="11" fill="${s.color}" fill-opacity="0.14"/>
    <circle cx="${s.x}" cy="${s.y}" r="5" fill="${s.color}"/>
    <text x="${s.lx ?? s.x}" y="${s.ly ?? s.y - 18}" text-anchor="${s.anchor ?? 'middle'}" font-family="${SANS}" font-size="12.5" font-weight="500" fill="#C3D0E0">${text.labels[i]}</text>
  </g>`
    )
    .join('')}
</svg>`;

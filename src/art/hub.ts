// Footprint graphic: regional hub serving sites. Spokes are drawn on scroll (DrawSVG).

type Site = { x: number; y: number; label: string; status: 'op' | 'dev' | 'pipe'; lx?: number; ly?: number; anchor?: string };

const sites: Site[] = [
  { x: 96, y: 104, label: 'Mining', status: 'op', ly: 84 },
  { x: 372, y: 92, label: 'Utility', status: 'op', ly: 72 },
  { x: 396, y: 292, label: 'Water', status: 'dev', ly: 318 },
  { x: 104, y: 338, label: 'Industrial', status: 'op', ly: 364 },
  { x: 262, y: 392, label: 'Hybrid', status: 'dev', lx: 280, ly: 396, anchor: 'start' },
  { x: 52, y: 232, label: '[Next market]', status: 'pipe', lx: 58, ly: 258 }
];

const color = { op: '#0E7A4D', dev: '#0B63CE', pipe: '#8FA3B8' };
const HUB = { x: 230, y: 220 };

export const hubSvg = `
<svg viewBox="0 0 460 460" width="100%" height="100%" role="img" aria-label="Hub-and-spoke network: a regional hub in Bamako serving operating, in-development and pipeline sites">
  <defs><pattern id="cngDots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#D3DCE6"/></pattern></defs>
  <rect width="460" height="460" fill="url(#cngDots)"/>
  ${sites.map(s => `<path class="hub-spoke" d="M${HUB.x} ${HUB.y} L${s.x} ${s.y}" stroke="#B9C7D6" stroke-width="1.5" fill="none"/>`).join('')}
  <g class="hub-pulses" fill="#0B63CE">
    ${sites
      .filter(s => s.status !== 'pipe')
      .map(
        (s, i) =>
          `<circle r="3.5"><animateMotion dur="${2 + (i % 3) * 0.3}s" begin="${i * 0.35}s" repeatCount="indefinite" path="M${HUB.x} ${HUB.y} L${s.x} ${s.y}"/></circle>`
      )
      .join('')}
  </g>
  <g class="hub-core">
    <circle cx="${HUB.x}" cy="${HUB.y}" r="22" fill="#0B63CE" opacity="0.3"><animate attributeName="r" values="22;66" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.35;0" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="${HUB.x}" cy="${HUB.y}" r="22" fill="#0B63CE"/>
    <path d="M233 208 L222 223 h8 l-2 10 l11 -15 h-8 l2 -10 z" fill="#FFFFFF"/>
    <text x="${HUB.x}" y="262" text-anchor="middle" font-family="Space Grotesk Variable, sans-serif" font-size="13" font-weight="600" fill="#0A2540">Regional hub</text>
    <text x="${HUB.x}" y="278" text-anchor="middle" font-family="Inter Variable, sans-serif" font-size="11" fill="#5B6B7D">Bamako</text>
  </g>
  ${sites
    .map(
      s => `<g class="hub-node">
    <circle cx="${s.x}" cy="${s.y}" r="9" fill="#FFFFFF" stroke="${color[s.status]}" stroke-width="3"${s.status === 'pipe' ? ' stroke-dasharray="3 2"' : ''}/>
    <text x="${s.lx ?? s.x}" y="${s.ly ?? s.y - 20}" text-anchor="${s.anchor ?? 'middle'}" font-family="Inter Variable, sans-serif" font-size="12" font-weight="600" fill="#0A2540">${s.label}</text>
  </g>`
    )
    .join('')}
  <g font-family="Inter Variable, sans-serif" font-size="11.5" fill="#425466">
    <circle cx="28" cy="436" r="5" fill="#FFFFFF" stroke="#0E7A4D" stroke-width="2.5"/><text x="40" y="440">Operating</text>
    <circle cx="118" cy="436" r="5" fill="#FFFFFF" stroke="#0B63CE" stroke-width="2.5"/><text x="130" y="440">In development</text>
    <circle cx="236" cy="436" r="5" fill="#FFFFFF" stroke="#8FA3B8" stroke-width="2.5" stroke-dasharray="3 2"/><text x="248" y="440">Pipeline</text>
  </g>
</svg>`;

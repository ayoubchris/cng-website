// Footprint figure: a regional hub serving sites, drawn as a technical plan.
// Spokes draw in once on scroll (DrawSVG). No looping animation.

const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";

type Site = { x: number; y: number; label: string; status: 'op' | 'dev' | 'pipe'; lx?: number; ly?: number; anchor?: string };

const sites: Site[] = [
  { x: 96, y: 104, label: 'MINING', status: 'op', ly: 84 },
  { x: 372, y: 92, label: 'UTILITY', status: 'op', ly: 72 },
  { x: 396, y: 292, label: 'WATER', status: 'dev', ly: 320 },
  { x: 104, y: 338, label: 'INDUSTRIAL', status: 'op', ly: 366 },
  { x: 262, y: 392, label: 'HYBRID', status: 'dev', lx: 280, ly: 396, anchor: 'start' },
  { x: 52, y: 232, label: '[NEXT MARKET]', status: 'pipe', lx: 58, ly: 260 }
];

const color = { op: '#0A2540', dev: '#0B63CE', pipe: '#8A9AAD' };
const HUB = { x: 230, y: 220 };

export const hubSvg = `
<svg viewBox="0 0 460 460" width="100%" height="100%" role="img" aria-label="Hub-and-spoke plan: one regional hub serving operating, in-development and pipeline sites">
  <defs><pattern id="hubGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#E3E8EE" stroke-width="0.8"/></pattern></defs>
  <rect width="460" height="460" fill="url(#hubGrid)"/>
  <circle cx="${HUB.x}" cy="${HUB.y}" r="120" fill="none" stroke="#C9D3DE" stroke-width="1" stroke-dasharray="3 5"/>
  <circle cx="${HUB.x}" cy="${HUB.y}" r="190" fill="none" stroke="#DCE3EA" stroke-width="1" stroke-dasharray="3 5"/>
  ${sites.map(s => `<path class="${s.status === 'pipe' ? 'hub-spoke-dashed' : 'hub-spoke'}" d="M${HUB.x} ${HUB.y} L${s.x} ${s.y}" stroke="${s.status === 'pipe' ? '#B9C7D6' : '#0A2540'}" stroke-width="1.2" fill="none"${s.status === 'pipe' ? ' stroke-dasharray="4 4"' : ''}/>`).join('')}
  <g class="hub-core">
    <rect x="${HUB.x - 18}" y="${HUB.y - 18}" width="36" height="36" fill="#0A2540"/>
    <path d="M${HUB.x - 8} ${HUB.y} H${HUB.x + 8} M${HUB.x} ${HUB.y - 8} V${HUB.y + 8}" stroke="#FFFFFF" stroke-width="1.6"/>
    <text x="${HUB.x}" y="${HUB.y + 38}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#0A2540">REGIONAL HUB</text>
  </g>
  ${sites
    .map(
      s => `<g class="hub-node">
    <rect x="${s.x - 7}" y="${s.y - 7}" width="14" height="14" fill="#FFFFFF" stroke="${color[s.status]}" stroke-width="1.8"${s.status === 'pipe' ? ' stroke-dasharray="3 2"' : ''}/>
    <text x="${s.lx ?? s.x}" y="${s.ly ?? s.y - 18}" text-anchor="${s.anchor ?? 'middle'}" font-family="${MONO}" font-size="10.5" fill="#0A2540">${s.label}</text>
  </g>`
    )
    .join('')}
  <g font-family="${MONO}" font-size="10" fill="#425466">
    <rect x="22" y="430" width="10" height="10" fill="#FFFFFF" stroke="#0A2540" stroke-width="1.6"/><text x="38" y="439">OPERATING</text>
    <rect x="124" y="430" width="10" height="10" fill="#FFFFFF" stroke="#0B63CE" stroke-width="1.6"/><text x="140" y="439">IN DEVELOPMENT</text>
    <rect x="256" y="430" width="10" height="10" fill="#FFFFFF" stroke="#8A9AAD" stroke-width="1.6" stroke-dasharray="3 2"/><text x="272" y="439">PIPELINE</text>
  </g>
</svg>`;

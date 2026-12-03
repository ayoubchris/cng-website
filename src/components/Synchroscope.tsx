/**
 * A synchroscope face: the dial a plant operator watches before closing a generator's breaker.
 * The needle (class "sync-needle") is rotated by GSAP; twelve o'clock means in phase.
 */
export function Synchroscope({ size = 160, className = '' }: { size?: number; className?: string }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg className={`sync ${className}`} width={size} height={size} viewBox="-100 -100 200 200" aria-hidden="true">
      <circle className="sync-ring" r="92" />
      <circle className="sync-ring faint" r="74" />
      {ticks.map(a => (
        <line
          key={a}
          className={a % 90 === 0 ? 'sync-tick major' : 'sync-tick'}
          x1="0"
          y1="-92"
          x2="0"
          y2={a % 90 === 0 ? -78 : -85}
          transform={`rotate(${a})`}
        />
      ))}
      {/* the in-phase window at twelve o'clock */}
      <path className="sync-window" d="M -12 -70 A 70 70 0 0 1 12 -70" />
      <text className="sync-mark" x="-46" y="5">SLOW</text>
      <text className="sync-mark" x="46" y="5">FAST</text>
      <g className="sync-needle">
        <line x1="0" y1="14" x2="0" y2="-80" />
        <circle r="6" />
      </g>
    </svg>
  );
}

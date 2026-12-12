import type { SVGProps } from 'react';

const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
  'aria-hidden': true,
  ...p
});

export const Bolt = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></svg>
);
export const Sun = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const Drop = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M12 2.7s-6 6.6-6 11.3a6 6 0 0 0 12 0c0-4.7-6-11.3-6-11.3z" /></svg>
);
export const Wrench = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z" /></svg>
);
export const Genset = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="2" y="9" width="20" height="11" rx="1" /><path d="M7 9V4h3v5M15 13h4M15 16h4M5 13h6" /></svg>
);
export const Sliders = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
    <circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" />
  </svg>
);
export const Pylon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M12 2L7 22M12 2l5 20M8.5 15h7M10 9h4M4 6h16" /></svg>
);
export const Factory = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 21V10l5 3V10l5 3V10l5 3V5h3v16z" /></svg>
);
export const Check = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ strokeWidth: 2.2, ...p })}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

/** Button arrow: slides a few pixels on hover (see .btn-arrow). */
export const Arrow = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ width: 18, height: 18, strokeWidth: 2, ...p })}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

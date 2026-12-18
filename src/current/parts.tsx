import type { CSSProperties } from 'react';
import { Arrow } from '../components/Icons';
import { Heading, Label } from '../components/Chrome';
import { t } from '../i18n';
import { href } from '../site';
import { NextSite } from './NextSite';

/**
 * Pieces every "Current" page shares: the cable's waypoints, the three machines it starts from,
 * and the contact band where it draws the next site. The cable itself is <Flow> (Flow.tsx).
 */

/**
 * A waypoint for the cable: x, y within its parent, w the ribbon's half-width (px, or any CSS length).
 * m* are the phone values; d is the way the ribbon runs through it (see Flow);
 * only keeps it to one layout: desk above 760px, phone below, tablet between the two, stack where columns stack (960px).
 */
type Len = number | string;
const len = (v: Len) => (typeof v === 'number' ? `${v}px` : v);
export const Pt = ({ f = 'a', x, y, w, mx, my, mw, d, only }: { f?: string; x: string; y: string; w: Len; mx?: string; my?: string; mw?: Len; d?: 'h' | 'c'; only?: 'desk' | 'phone' | 'tablet' | 'stack' }) => (
  <i className={`fp${only ? ` fp-${only}` : ''}`} data-flow={f} data-dir={d} style={{ '--x': x, '--y': y, '--w': len(w), '--mx': mx ?? x, '--my': my ?? y, '--mw': len(mw ?? w) } as CSSProperties} />
);

/** The genset, solar table and battery the three ribbons start from (Flow draws them into these boxes). */
export const Machines = () => (
  <>
    <i className="cur-machine m-gen" data-machine="0" />
    <i className="cur-machine m-pan" data-machine="1" />
    <i className="cur-machine m-bat" data-machine="2" />
  </>
);

/** The last section. Home: a skyline of light that keeps becoming the next place (NextSite). With the ribbon, the cable comes down the right, crosses under the buttons and draws the next site. */
export function PowerContact({ heading, lead, ribbon = true }: { heading: string; lead: string; ribbon?: boolean }) {
  return (
    <section id="contact" className={`cta cur-cta${ribbon ? '' : ' is-plain'}`} data-dark>
      <div className="container cta-row">
        <div className="cta-copy">
          <Label color="var(--solar)" light>{t.contactLabel}</Label>
          <Heading text={heading} light />
          <p className="lead on-dark" data-reveal>{lead}</p>
        </div>
        <div className="actions" data-reveal>
          <a href={href.contact} className="btn btn-signal">{t.contactTeam}<Arrow className="btn-arrow" /></a>
          <a href={href.contactAbout('investors')} className="btn btn-outline-light">{t.investors}</a>
        </div>
      </div>
      {!ribbon && <NextSite />}
      {ribbon && (
        <>
          <Pt f="b" x="var(--rx)" y="90px" w="var(--rw)" mx="calc(100% - 22px)" my="50px" mw={12} />
          <div className="cur-finale" data-finale aria-hidden="true">
            <Pt f="b" d="h" x="40%" y="-115px" w={34} my="-86px" mw={12} />
            <Pt f="b" x="-18%" y="40px" w={36} mx="-18%" my="-10px" mw={12} />
          </div>
        </>
      )}
    </section>
  );
}

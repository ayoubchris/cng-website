import type { CSSProperties } from 'react';
import { Arrow } from '../components/Icons';
import { Heading, Label } from '../components/Chrome';
import { t } from '../i18n';
import { href } from '../site';

/**
 * Pieces every "Current" page shares: the cable's waypoints, the three machines it starts from,
 * and the contact band where it draws the next site. The cable itself is <Flow> (Flow.tsx).
 */

/** A waypoint for the cable: x, y within its parent, w the ribbon's half-width in px. m* are the phone values. */
export const Pt = ({ f = 'a', x, y, w, mx, my, mw }: { f?: string; x: string; y: string; w: number; mx?: string; my?: string; mw?: number }) => (
  <i className="fp" data-flow={f} style={{ '--x': x, '--y': y, '--w': `${w}px`, '--mx': mx ?? x, '--my': my ?? y, '--mw': `${mw ?? w}px` } as CSSProperties} />
);

/** The genset, solar table and battery the three ribbons start from (Flow draws them into these boxes). */
export const Machines = () => (
  <>
    <i className="cur-machine m-gen" data-machine="0" />
    <i className="cur-machine m-pan" data-machine="1" />
    <i className="cur-machine m-bat" data-machine="2" />
  </>
);

/** The last section: the cable comes down the right, crosses under the buttons and draws the next site. */
export function PowerContact({ heading, lead }: { heading: string; lead: string }) {
  return (
    <section id="contact" className="cta cur-cta" data-dark>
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
      <Pt f="b" x="88%" y="0%" w={44} mx="calc(100% - 22px)" my="0%" mw={14} />
      <div className="cur-finale" data-finale aria-hidden="true">
        <Pt f="b" x="89%" y="-170px" w={44} mx="96%" my="-120px" mw={14} />
        <Pt f="b" x="-19%" y="-24px" w={44} mx="-18%" my="-20px" mw={14} />
      </div>
    </section>
  );
}

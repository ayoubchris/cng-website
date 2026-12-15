import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { COLORS } from '../hero3d/state';
import { Heading, Label } from '../components/Chrome';
import { t } from '../i18n';
import { Pt } from './parts';
import { mountScene, type SceneKind } from './serveArt';
import { reducedMotion } from './kit';

/**
 * Who we serve: a night scene for each of cities, mines and events, where the plant's cable runs underground and
 * each place lights up as it passes (serveArt.ts). The page's own cable runs down the left edge and plugs each
 * sector's copy in. The other two audiences (businesses, investors) are listed below the scenes.
 */
const KINDS: SceneKind[] = ['city', 'mine', 'event'];
const TONES = [COLORS.solar, COLORS.diesel, COLORS.storage];
const TAPS = ['1', '0', '2'];

function Scene({ kind, children }: { kind: SceneKind; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mountScene(host.current!, kind, reducedMotion()), [kind]);
  return <div ref={host} className="sv-scene">{children}</div>;
}

export function Serve() {
  const scenes = t.sectors.slice(0, 3), others = t.sectors.slice(3);
  return (
    <section id="sectors" className="section cur-serve" data-dark>
      <Pt f="b" x="var(--rail)" y="0%" w={30} mx="22px" my="0%" mw={12} />
      <div className="container sv-head">
        <Label color={COLORS.solar} light>{t.nav.sectors}</Label>
        <Heading text={t.sectorsLead} light />
      </div>

      {scenes.map((s, i) => (
        <article key={s.word} className="sv-sector" style={{ '--c': TONES[i] } as CSSProperties}>
          <Scene kind={KINDS[i]}>
            <div className="container sv-title">
              <p className="sv-num">{String(i + 1).padStart(2, '0')} · {s.name}</p>
              <h3 className="sv-h">{t.heroLead} <em>{s.word}.</em></h3>
            </div>
          </Scene>
          <div className="container">
            <div className="sv-info" data-tap={TAPS[i]}>
              <p className="sv-name">{s.title}</p>
              <p className="body">{s.body}</p>
              <ul>{s.points.map(p => <li key={p}>{p}</li>)}</ul>
            </div>
          </div>
        </article>
      ))}

      <div className="container">
        <div className="sv-others" data-tap="0,1,2">
          {others.map((s, i) => (
            <div key={s.word} className="sv-other" style={{ '--c': [COLORS.diesel, COLORS.storage][i] } as CSSProperties}>
              <p className="sv-name">{s.title}</p>
              <p className="body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
      <Pt f="b" x="var(--rail)" y="calc(100% - 90px)" w={30} mx="22px" my="calc(100% - 40px)" mw={12} />
    </section>
  );
}

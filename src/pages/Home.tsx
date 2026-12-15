import { useEffect, useRef, useState, type CSSProperties } from 'react';
import ScrollReveal from '../components/reactbits/ScrollReveal';
import { Check, Arrow } from '../components/Icons';
import { COLORS } from '../hero3d/state';
import { Footer, Header, Heading, Label } from '../components/Chrome';
import { HubMap } from '../components/HubMap';
import { Flow } from '../current/Flow';
import { EvolveScene } from '../current/EvolveScene';
import { PlantArt, SectorArt, ServiceArt } from '../current/LightArt';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { href, render, renderSet } from '../site';
import '../current/current.css';

/**
 * Concept "Current" (branch concept/current): the whole home page is powered by one cable of light.
 * Three ribbons (gensets amber, solar gold, storage teal) leave the machines in the hero, run down the page and
 * switch each section on as you scroll; at the end they draw the site that CNG powers next.
 * The cable is drawn by <Flow>; the markers below (Pt) only say where it runs at each breakpoint.
 */

/** A waypoint for the cable: x, y within its parent, w the ribbon's half-width in px. m* are the phone values. */
const Pt = ({ f = 'a', x, y, w, mx, my, mw }: { f?: string; x: string; y: string; w: number; mx?: string; my?: string; mw?: number }) => (
  <i className="fp" data-flow={f} style={{ '--x': x, '--y': y, '--w': `${w}px`, '--mx': mx ?? x, '--my': my ?? y, '--mw': `${mw ?? w}px` } as CSSProperties} />
);

const SVC_TAPS = ['0', '1', '1,2', '2'];
const STAGE_TAPS = ['1', '0', '1', '0', '1,2'];
const SECTOR_TAPS = ['0', '1', '2', '0,1,2'];
const heroWords = t.heroWords;
const heroColors = ['#FFC72C', COLORS.diesel, COLORS.solar, COLORS.storage, '#FFC72C'];
const reasonColors = [COLORS.diesel, COLORS.solar, COLORS.storage, '#FFC72C'];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(1);
  useSmoothScroll();
  usePageMotion(root);

  // How it works (desktop): the plant on the right builds up to the chapter that has reached the middle of the screen
  useEffect(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>('.cur-chapter')];
    const io = new IntersectionObserver(() => {
      const mid = window.innerHeight * 0.55;
      const n = chapters.filter(c => c.getBoundingClientRect().top < mid).length;
      setStage(Math.max(1, n));
    }, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 1] });
    chapters.forEach(c => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="cur">
      <Flow root={root} />
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        {/* Hero: the genset, the solar table and the battery start up, and their ribbons run down into the page */}
        <section id="top" className="hero3d cur-hero" data-dark>
          <i className="cur-machine m-gen" data-machine="0" />
          <i className="cur-machine m-pan" data-machine="1" />
          <i className="cur-machine m-bat" data-machine="2" />
          <div className="container cur-hero-inner">
            <div className="hero3d-copy">
              <div className="label on-dark hero-label">{t.heroLabel}</div>
              <h1 className="hero-title">
                <span className="sr-only">{t.heroTagline}</span>
                <span className="hero-line" aria-hidden="true">{t.heroLead}</span>
                <span className="hero-line hero-roll" aria-hidden="true">
                  <span className="roll-mask">
                    <span className="roll-word" data-words={heroWords.join(',')} data-colors={heroColors.join(',')} style={{ color: heroColors[0] }}>{heroWords[0]}</span>
                  </span>
                </span>
              </h1>
              <p className="lead on-dark hero-sub">{t.heroSub}</p>
              <div className="actions hero-actions">
                <a href={href.contactAbout('power')} className="btn btn-signal">{t.requestPower}<Arrow className="btn-arrow" /></a>
                <a href="#how" className="btn btn-outline-light">{t.nav.how}</a>
              </div>
            </div>
          </div>
          <Pt x="74.5%" y="99%" w={70} mx="50%" my="99%" mw={34} />
        </section>

        <section className="statement cur-statement" data-dark>
          <Pt x="84%" y="34%" w={64} mx="calc(100% - 22px)" my="22%" mw={14} />
          <div className="container">
            <ScrollReveal baseOpacity={0.14} enableBlur={false} baseRotation={0} containerClassName="statement-text" wordAnimationEnd="bottom 60%">
              {t.statement}
            </ScrollReveal>
          </div>
        </section>

        {/* Services: the cable runs down the middle and plugs each service in */}
        <section id="services" className="section cur-services" data-dark>
          <Pt x="84%" y="6%" w={60} mx="calc(100% - 22px)" my="4%" mw={14} />
          <div className="container">
            <Label color={COLORS.diesel} light>{t.nav.services}</Label>
            <Heading text={t.servicesHeading} light />
            <p className="lead on-dark narrow" data-reveal>{t.servicesLead}</p>
            <div className="cur-rows">
              <Pt x="50%" y="0%" w={40} mx="22px" my="0%" mw={12} />
              {t.services.map((s, i) => (
                <article key={s.title} className={`cur-row${i % 2 ? ' is-flip' : ''}`} style={{ '--c': [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.storage][i] } as CSSProperties}>
                  <div className="cur-art" data-tap={SVC_TAPS[i]}><ServiceArt kind={i} /></div>
                  <div className="cur-copy" data-reveal>
                    <h3 className="h3">{s.title}</h3>
                    <p className="body">{s.body}</p>
                    <ul className="checks">
                      {s.points.map(p => <li key={p}><Check width={15} height={15} />{p}</li>)}
                    </ul>
                  </div>
                </article>
              ))}
              <Pt x="50%" y="100%" w={40} mx="22px" my="100%" mw={12} />
            </div>
            <div className="section-more" data-reveal>
              <a href={href.services} className="btn btn-signal">{t.allServices}<Arrow className="btn-arrow" /></a>
            </div>
          </div>
        </section>

        {/* How it works: the cable reaches each step, and the plant on the right builds up with it */}
        <section id="how" className="section cur-how" data-dark>
          <div className="container cur-how-grid">
            <Pt x="42%" y="0%" w={34} mx="22px" my="0%" mw={12} />
            <div className="cur-how-text">
              <Label color={COLORS.solar} light>{t.nav.how}</Label>
              <h2 className="h2 on-dark how-title">{t.howTitle}</h2>
              <ol className="cur-chapters">
                {t.chapters.map((c, i) => (
                  <li key={c.title} className="cur-chapter" data-tap={STAGE_TAPS[i]}>
                    <div className="cur-chapter-art" {...(i === 4 ? { 'data-flow': 'a-end' } : {})}><PlantArt stage={i + 1} /></div>
                    <span className="chapter-num">{i + 1}</span>
                    <div>
                      <h3 className="h3">{c.title}</h3>
                      <p className="body">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cur-how-figure">
              <div className="cur-how-sticky" role="img" aria-label={t.stageAlt(stage, t.chapters[stage - 1].title, t.chapters[stage - 1].body)}>
                <PlantArt stage={stage} />
                <p className="how-badge"><i />{t.stageOf[0]} {stage} {t.stageOf[1]}</p>
              </div>
              <i className="cur-how-end" data-flow="a-end" />
            </div>
          </div>
        </section>

        {/* Built to evolve: the approved scene, full width */}
        <section id="evolve" className="cur-evolve" data-dark aria-label={t.evolve.label}>
          <EvolveScene />
        </section>

        {/* Who we serve: the cable runs between "CNG powers ___" and the sites it powers */}
        <section id="sectors" className="section cur-sectors" data-dark>
          <div className="container sectors">
            <Pt f="b" x="calc(5 / 12 * (100% - 160px) + 80px)" y="0%" w={34} mx="22px" my="0%" mw={12} />
            <div className="sectors-sticky">
              <Label color={COLORS.solar} light>{t.nav.sectors}</Label>
              <h2 className="sr-only">{t.nav.sectors}</h2>
              <p className="powers" aria-hidden="true">
                {t.heroLead} <span className="nowrap"><span className="powers-word" style={{ '--c': COLORS.diesel } as CSSProperties}>{t.sectors[0].word}</span></span>
              </p>
              <p className="lead on-dark" data-reveal>{t.sectorsLead}</p>
            </div>
            <div className="sector-list">
              {t.sectors.map((s, i) => (
                <article key={s.title} className="card sector" data-word={s.word} data-color={[COLORS.diesel, COLORS.solar, COLORS.storage, '#FFC72C'][i]}
                  style={{ '--c': [COLORS.diesel, COLORS.solar, COLORS.storage, '#FFC72C'][i] } as CSSProperties}>
                  <div className="cur-sector-art" data-tap={SECTOR_TAPS[i]}><SectorArt kind={i} /></div>
                  <div>
                    <h3 className="h3">{s.title}</h3>
                    <p className="body">{s.body}</p>
                    <ul className="checks">{s.points.map(p => <li key={p}><Check width={16} height={16} />{p}</li>)}</ul>
                  </div>
                </article>
              ))}
            </div>
            <Pt f="b" x="calc(5 / 12 * (100% - 160px) + 80px)" y="100%" w={34} mx="22px" my="100%" mw={12} />
          </div>
        </section>

        {/* Why CNG: four reasons, each plugged in from the cable on the right */}
        <section id="company" className="section cur-company" data-dark>
          <Pt f="b" x="88%" y="18%" w={44} mx="calc(100% - 22px)" my="8%" mw={14} />
          <div className="container">
            <Label color={COLORS.diesel} light>{t.nav.company}</Label>
            <Heading text={t.companyHeading} light />
            <div className="reasons">
              {t.reasons.map((r, i) => (
                <div key={r.title} className="reason" data-power style={{ '--c': reasonColors[i] } as CSSProperties}>
                  <span className="reason-rule" />
                  <h3 className="h3">{r.title}</h3>
                  <p className="body">{r.body}</p>
                </div>
              ))}
            </div>
          </div>
          <Pt f="b" x="88%" y="96%" w={44} mx="calc(100% - 22px)" my="98%" mw={14} />
        </section>

        {/* Footprint: the cable feeds the hub, and the hub reaches every site */}
        <section id="footprint" className="section evening cur-footprint" data-dark>
          <div className="container split">
            <div className="split-left">
              <Label color={COLORS.storage} light>{t.footprintLabel}</Label>
              <Heading text={t.footprintHeading} light />
              <p className="lead on-dark" data-reveal>{t.footprintLead}</p>
              <dl className="facts">
                {t.hubFacts.map(([k, v]) => (
                  <div key={k} className="fact" data-reveal><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
            <figure className="hub-figure" data-power>
              <Pt f="b" x="50%" y="0%" w={20} mx="calc(100% - 22px)" my="0%" mw={12} />
              <Pt f="b" x="50%" y="43%" w={8} mx="50%" my="40%" mw={6} />
              <figcaption className="sr-only">{t.hubCaption}</figcaption>
              <HubMap />
              <Pt f="b" x="calc(100% + 24px)" y="78%" w={30} mx="calc(100% - 2px)" my="104%" mw={12} />
            </figure>
          </div>
        </section>

        {/* Night band: the one real photograph, the plant after dark */}
        <section className="night-band cur-night" aria-label={t.nightLabel} data-dark>
          <img src={render('night')} srcSet={renderSet('night', 1920)} sizes="100vw" alt={t.nightAlt} loading="lazy" decoding="async" width={1920} height={1080} />
          <div className="night-band-shade" aria-hidden="true" />
          <Pt f="b" x="80%" y="60%" w={56} mx="calc(100% - 26px)" my="60%" mw={16} />
          <div className="container night-band-copy">
            <p className="night-band-text" data-reveal>{t.nightText}</p>
          </div>
        </section>

        {/* Contact: the cable draws the next site */}
        <section id="contact" className="cta cur-cta" data-dark>
          <div className="container cta-row">
            <div className="cta-copy">
              <Label color="var(--solar)" light>{t.contactLabel}</Label>
              <Heading text={t.contactHeading} light />
              <p className="lead on-dark" data-reveal>{t.contactLead}</p>
            </div>
            <div className="actions" data-reveal>
              <a href={href.contact} className="btn btn-signal">{t.contactTeam}<Arrow className="btn-arrow" /></a>
              <a href={href.contactAbout('investors')} className="btn btn-outline-light">{t.investors}</a>
            </div>
          </div>
          <Pt f="b" x="88%" y="0%" w={44} mx="calc(100% - 22px)" my="0%" mw={14} />
          <div className="cur-finale" data-finale aria-hidden="true">
            {/* the cable comes down the right, crosses under the buttons and draws the site from the left */}
            <Pt f="b" x="89%" y="-170px" w={44} mx="96%" my="-120px" mw={14} />
            <Pt f="b" x="-19%" y="-24px" w={44} mx="-18%" my="-20px" mw={14} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

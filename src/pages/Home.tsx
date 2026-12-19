import { useEffect, useRef, useState, type CSSProperties } from 'react';
import ScrollReveal from '../components/reactbits/ScrollReveal';
import { Check, Arrow } from '../components/Icons';
import { COLORS } from '../hero3d/state';
import { Footer, Header, Heading, Label } from '../components/Chrome';
import { Flow } from '../current/Flow';
import { PlantArt, ServiceArt } from '../current/LightArt';
import { Serve } from '../current/Serve';
import { Handoff } from '../current/Handoff';
import { reducedMotion } from '../current/kit';
import { Machines, PowerContact, Pt } from '../current/parts';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { href } from '../site';
import { DayNight } from '../current/DayNight';
import '../current/current.css';

/**
 * Concept "Current" (branch concept/current): the first half of the home page is powered by one cable of light.
 * Three ribbons (gensets amber, solar gold, storage teal) leave the machines in the hero, run down the page and
 * end on the finished plant in How it works. The sections after it stand on their own.
 * The cable is drawn by <Flow>; the markers below (Pt) only say where it runs at each breakpoint.
 */

const SVC_TAPS = ['0', '1', '1,2', '2'];
const STAGE_TAPS = ['1', '0', '1', '0', '1,2'];
const heroWords = t.heroWords;
// cities, mines and events keep the colours they have in Who we serve
const heroColors = [COLORS.solar, COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.diesel, '#FFC72C'];
const heroFirst = reducedMotion() ? heroWords.length - 1 : 0; // less motion: the tagline, still
const reasonColors = [COLORS.diesel, COLORS.solar, COLORS.storage, '#FFC72C'];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(1);
  useSmoothScroll();
  usePageMotion(root);

  // How it works (desktop): the plant on the right builds up to the chapter that has reached the middle of the screen
  useEffect(() => {
    if (reducedMotion()) { setStage(5); return; } // less motion: the finished plant, still
    const chapters = [...document.querySelectorAll<HTMLElement>('.cur-chapter')];
    const update = () => {
      const mid = window.innerHeight * 0.55;
      const n = chapters.filter(c => c.getBoundingClientRect().top < mid).length;
      setStage(Math.max(1, n));
    };
    const io = new IntersectionObserver(update, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 1] });
    chapters.forEach(c => io.observe(c));
    const arrive = new IntersectionObserver(update); // a jump down the page can land past every chapter
    arrive.observe(document.getElementById('how')!);
    return () => { io.disconnect(); arrive.disconnect(); };
  }, []);

  return (
    <div ref={root} className="cur">
      <Flow root={root} />
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        {/* Hero: the genset, the solar table and the battery start up, and their ribbons run down into the page */}
        <section id="top" className="hero3d cur-hero" data-dark>
          <Machines />
          <div className="container cur-hero-inner">
            <div className="hero3d-copy">
              <div className="label on-dark hero-label">{t.heroLabel}</div>
              {/* the H1 is the full sentence, as in the page's HTML; what you see is the rolling headline */}
              <h1 className="sr-only">{t.heroTagline}</h1>
              <div className="hero-title" aria-hidden="true">
                <span className="hero-line">{t.heroLead}</span>
                <span className="hero-line hero-roll">
                  <span className="roll-mask">
                    <span className="roll-word" data-words={heroWords.join(',')} data-colors={heroColors.join(',')} style={{ color: heroColors[heroFirst] }}>{heroWords[heroFirst]}</span>
                  </span>
                </span>
              </div>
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
          <Pt only="phone" x="calc(100% - 22px)" y="calc(100% - 20px)" w={14} />
          <div className="container">
            <ScrollReveal baseOpacity={0.14} enableBlur={false} baseRotation={0} containerClassName="statement-text" wordAnimationEnd="bottom 60%">
              {t.statement}
            </ScrollReveal>
          </div>
        </section>

        {/* Services: the cable runs down the middle and plugs each service in */}
        <section id="services" className="section cur-services" data-dark>
          <Pt x="84%" y="130px" w={48} mx="calc(100% - 10px)" my="80px" mw={6} />
          <div className="container">
            <Label color={COLORS.diesel} light>{t.nav.services}</Label>
            <Heading text={t.servicesHeading} light />
            <p className="lead on-dark narrow" data-reveal>{t.servicesLead}</p>
            <div className="cur-rows">
              {/* phones: down the right margin past the heading, then across the gap above the first service */}
              <Pt only="phone" x="calc(100% + 10px)" y="-62px" w={6} />
              <Pt only="phone" d="h" x="50%" y="-14px" w={8} />
              <Pt only="tablet" x="90%" y="-80px" w={14} />
              <Pt only="tablet" d="h" x="66%" y="-20px" w={16} />
              <Pt x="50%" y="70px" w={40} mx="3px" my="44px" mw={11} />
              {t.services.map((s, i) => (
                <article key={s.title} className={`cur-row${i % 2 ? ' is-flip' : ''}`} style={{ '--c': [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.storage][i] } as CSSProperties}>
                  <div className="cur-art" data-tap={SVC_TAPS[i]} data-out><ServiceArt kind={i} /></div>
                  <div className="cur-copy" data-reveal>
                    <h3 className="h3">{s.title}</h3>
                    <p className="body">{s.body}</p>
                    <ul className="checks">
                      {s.points.map(p => <li key={p}><Check width={15} height={15} />{p}</li>)}
                    </ul>
                  </div>
                </article>
              ))}
              {/* desktop: round the left of the All services button */}
              <Pt x="50%" y="calc(100% - 130px)" w={40} mx="3px" my="100%" mw={11} />
              <Pt only="desk" x="calc(50% - 170px)" y="calc(100% + 66px)" w={22} />
            </div>
            <div className="section-more" data-reveal>
              <a href={href.services} className="btn btn-signal">{t.allServices}<Arrow className="btn-arrow" /></a>
            </div>
          </div>
        </section>

        {/* How it works: the cable reaches each step, and the plant on the right builds up with it */}
        <section id="how" className="section cur-how" data-dark>
          <div className="container cur-how-grid">
            <Pt x="42%" y="0%" w={34} mx="23px" my="0%" mw={11} />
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
              <div className="cur-how-end"><i data-flow="a-end" /><Handoff /></div>
            </div>
          </div>
        </section>

        {/* Who we serve: a night scene per sector. From here down the page has no ribbon (owner, 17 Dec 2026) */}
        <Serve />

        {/* Day and night: the sun sets and the moon comes up over a plant that keeps running */}
        <DayNight />

        {/* Why CNG: four reasons */}
        <section id="company" className="section cur-company" data-dark>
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
        </section>

        {/* Contact */}
        <PowerContact ribbon={false} heading={t.contactHeading} lead={t.contactLead} />
      </main>

      <Footer />
    </div>
  );
}

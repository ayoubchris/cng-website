import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Bolt, Check, Clock, Drop, Pin, Plus, Sliders, Sun, Wrench, Arrow } from '../components/Icons';
import { Footer, Header, Heading, Label, SERVICE_IDS } from '../components/Chrome';
import { COLORS } from '../hero3d/state';
import { Flow } from '../current/Flow';
import { PlantArt, ServiceArt } from '../current/LightArt';
import { Machines, PowerContact, Pt } from '../current/parts';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { href } from '../site';
import '../current/current.css';

/**
 * Services page (/services/, /fr/services/), in the "Current" look: the same cable as the home page starts at the
 * machines in the header, plugs in each service, builds the plant through the five stages, then runs through what we
 * need for a proposal and the questions, and draws the next site at the bottom. Copy: t.servicesPage in src/i18n.ts.
 */
const copy = t.servicesPage;

const services = [
  { icon: Bolt, color: COLORS.diesel },
  { icon: Wrench, color: '#FFC72C' },
  { icon: Sun, color: COLORS.solar },
  { icon: Drop, color: COLORS.storage }
].map((m, i) => ({ ...m, ...t.services[i], ...copy.details[i], id: SERVICE_IDS[i] }));

const SVC_TAPS = ['0', '1', '1,2', '2'];
const STAGE_TAPS = ['1', '0', '1', '0', '1,2'];
const BRIEF_TAPS = ['0', '1', '2', '1'];
const briefIcons = [Sliders, Pin, Clock, Drop];

export default function Services() {
  const root = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLOListElement>(null);
  const [stage, setStage] = useState(0);
  useSmoothScroll();
  usePageMotion(root);

  // the plant builds one stage for each step the cable has reached
  useEffect(() => {
    const list = steps.current;
    if (!list) return;
    const count = () => setStage(list.querySelectorAll('.is-on').length);
    const mo = new MutationObserver(count);
    mo.observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    count();
    return () => mo.disconnect();
  }, []);

  return (
    <div ref={root} className="cur">
      <Flow root={root} />
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        <section className="page-hero cur-hero cur-page-hero" data-dark>
          <Machines />
          <div className="container page-hero-inner">
            <div className="label on-dark hero-label page-hero-label">{copy.label}</div>
            <Heading text={copy.title} tag="h1" light className="page-title" />
            <p className="lead on-dark page-hero-lead" data-reveal>{copy.lead}</p>
            <nav className="jump" aria-label={copy.jump} data-reveal>
              {services.map(s => (
                <a key={s.id} href={`#${s.id}`} className="jump-link" style={{ '--c': s.color } as CSSProperties}>
                  <i />{s.title}
                </a>
              ))}
            </nav>
          </div>
          <Pt x="74.5%" y="99%" w={70} mx="50%" my="99%" mw={34} />
        </section>

        {/* Each service in depth: the cable runs down the middle and plugs each one in */}
        <section className="section cur-services cur-svc-page" data-dark>
          <div className="container">
            <div className="cur-rows">
              <Pt x="50%" y="30px" w={40} mx="3px" my="20px" mw={11} />
              {services.map(({ id, icon: Icon, color, title, body, tagline, included, fit }, i) => (
                <article key={id} id={id} className={`cur-row cur-svc${i % 2 ? ' is-flip' : ''}`} style={{ '--c': color } as CSSProperties}>
                  <div className="cur-art" data-tap={SVC_TAPS[i]} data-out><ServiceArt kind={i} /></div>
                  <div className="cur-copy">
                    <div className="label svc-label" data-reveal>
                      <span className="service-icon"><Icon width={18} height={18} /></span>
                      {title}
                    </div>
                    <Heading text={tagline} className="svc-title" light />
                    <p className="body" data-reveal>{body}</p>
                    <div className="svc-lists" data-reveal>
                      <h3 className="svc-sub">{copy.included}</h3>
                      <ul className="checks">
                        {included.map(p => <li key={p}><Check width={15} height={15} />{p}</li>)}
                      </ul>
                      <h3 className="svc-sub">{copy.fit}</h3>
                      <p className="body">{fit}</p>
                    </div>
                  </div>
                </article>
              ))}
              {/* phones: out to the very edge while the next heading passes */}
              <Pt x="50%" y="100%" w={40} mx="3px" my="calc(100% - 30px)" mw={11} />
              <Pt only="phone" x="-11px" y="calc(100% + 90px)" w={5} />
            </div>
          </div>
        </section>

        {/* The whole lifecycle with one team: each step the cable reaches adds a stage to the plant */}
        <section className="section cur-life" data-dark>
          <div className="container">
            <Label color={COLORS.solar} light>{copy.lifecycleLabel}</Label>
            <Heading text={copy.lifecycleHeading} light />
            <div className="cur-life-grid">
              <Pt only="phone" x="-11px" y="-40px" w={5} />
              <Pt only="desk" x="var(--life-x)" y="-60px" w={28} />
              <Pt x="42%" y="110px" w={34} mx="3px" my="60px" mw={11} />
              <ol className="cur-life-steps" ref={steps}>
                {copy.steps.map((c, i) => (
                  <li key={c.title} className="cur-chapter" data-tap={STAGE_TAPS[i]}>
                    <span className="chapter-num">{i + 1}</span>
                    <div>
                      <h3 className="h3">{c.title}</h3>
                      <p className="body">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="cur-life-plant" role="img" aria-label={t.stageAlt(5, copy.steps[4].title, copy.steps[4].body)}>
                <PlantArt stage={stage} />
                <i className="cur-life-plug" data-flow="a-end" />
                <i className="cur-life-out" data-flow="b-start" />
              </div>
            </div>
          </div>
        </section>

        {/* What helps us prepare a proposal */}
        <section className="section brief cur-brief" data-dark>
          <div className="container brief-grid">
            <Pt f="b" x="var(--gut)" y="20px" w={26} mx="22px" my="0%" mw={11} />
            <div>
              <Label color={COLORS.diesel} light>{copy.briefLabel}</Label>
              <Heading text={copy.briefHeading} light />
              <div data-reveal>
                <a href={href.contactAbout('power')} className="btn btn-signal">{copy.ctaButton}<Arrow className="btn-arrow" /></a>
              </div>
            </div>
            <ul className="brief-list">
              {copy.brief.map((b, i) => {
                const Icon = briefIcons[i];
                return (
                  <li key={b.title} data-tap={BRIEF_TAPS[i]}>
                    <span className="brief-icon"><Icon width={20} height={20} /></span>
                    <div>
                      <h3 className="h3">{b.title}</h3>
                      <p className="body">{b.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Common questions */}
        <section className="section faq cur-faq" data-dark>
          <div className="container faq-grid">
            <div>
              <Label color={COLORS.storage} light>{copy.faqLabel}</Label>
              <Heading text={copy.faqHeading} light />
            </div>
            <div className="faq-list">
              {copy.faq.map(f => (
                <details key={f.q} className="faq-item" data-reveal>
                  <summary>
                    <span>{f.q}</span>
                    <Plus className="faq-plus" width={20} height={20} />
                  </summary>
                  <p className="body">{f.a}</p>
                </details>
              ))}
            </div>
            <Pt f="b" x="var(--gut)" y="calc(100% - 50px)" w={26} mx="22px" my="calc(100% - 20px)" mw={11} />
          </div>
          <Pt f="b" d="h" x="75%" y="calc(100% - 62px)" w={26} my="calc(100% - 42px)" mw={10} />
        </section>

        <PowerContact heading={copy.ctaHeading} lead={copy.ctaLead} />
      </main>

      <Footer />
    </div>
  );
}

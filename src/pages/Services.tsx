import { useRef, type CSSProperties } from 'react';
import { Arrow, Bolt, Check, Clipboard, Clock, Drop, Pin, Plus, Pylon, Sliders, Sun, Truck, Wrench } from '../components/Icons';
import { ContactBand, Footer, Header, Heading, Label, SERVICE_IDS } from '../components/Chrome';
import { COLORS } from '../hero3d/state';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { href, render, renderSet } from '../site';

/**
 * Services page (/services/, /fr/services/): each service in depth, the lifecycle as one team,
 * what we need to prepare a proposal, and common questions. Copy: t.servicesPage in src/i18n.ts.
 */
const copy = t.servicesPage;

const services = [
  { icon: Bolt, color: COLORS.diesel, img: 'svc-power' },
  { icon: Wrench, color: COLORS.grid, img: 'svc-om' },
  { icon: Sun, color: COLORS.solar, img: 'svc-hybrid' },
  { icon: Drop, color: COLORS.water, img: 'svc-water' }
].map((m, i) => ({ ...m, ...t.services[i], ...copy.details[i], id: SERVICE_IDS[i] }));

const lifecycleIcons = [Clipboard, Truck, Pylon, Wrench, Sun];
const lifecycleColors = [COLORS.grid, COLORS.diesel, COLORS.grid, COLORS.diesel, COLORS.solar];
const briefIcons = [Sliders, Pin, Clock, Drop];

export default function Services() {
  const root = useRef<HTMLDivElement>(null);
  useSmoothScroll();
  usePageMotion(root);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        <section className="page-hero" data-dark>
          <img className="page-hero-img" src={render('stage-5')} srcSet={renderSet('stage-5', 1800)} sizes="100vw" alt="" fetchPriority="high" width={1800} height={1125} />
          <div className="page-hero-shade" aria-hidden="true" />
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
        </section>

        {services.map(({ id, icon: Icon, color, img, alt, title, body, tagline, included, fit }, i) => (
          <section key={id} id={id} className={`svc-block${i % 2 ? ' is-flip' : ''}`} style={{ '--c': color } as CSSProperties}>
            <div className="container svc-grid">
              <div className="svc-media" data-clip>
                <img src={render(img)} srcSet={renderSet(img, 1600)} sizes="(max-width: 900px) 100vw, 55vw" alt={alt} loading={i ? 'lazy' : 'eager'} decoding="async" width={1600} height={1000} />
              </div>
              <div className="svc-copy">
                <div className="label svc-label" data-reveal>
                  <span className="service-icon"><Icon width={18} height={18} /></span>
                  {title}
                </div>
                <Heading text={tagline} className="svc-title" />
                <p className="lead" data-reveal>{body}</p>
                <div className="svc-lists">
                  <div data-reveal>
                    <h3 className="svc-sub">{copy.included}</h3>
                    <ul className="checks">
                      {included.map(p => (
                        <li key={p}><Check width={15} height={15} />{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div data-reveal>
                    <h3 className="svc-sub">{copy.fit}</h3>
                    <p className="body">{fit}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}

        {/* The whole lifecycle with one team: the same five stages as the home page */}
        <section className="section lifecycle" data-dark>
          <div className="container">
            <Label color={COLORS.grid} light>{copy.lifecycleLabel}</Label>
            <Heading text={t.howTitle} light />
            <ol className="cycle">
              <span className="cycle-line" aria-hidden="true" />
              {t.chapters.map((c, i) => {
                const Icon = lifecycleIcons[i];
                return (
                  <li key={c.title} className="cycle-step" style={{ '--c': lifecycleColors[i] } as CSSProperties} data-reveal>
                    <span className="cycle-icon"><Icon width={20} height={20} /></span>
                    <h3 className="h3">{c.title}</h3>
                    <p className="body">{c.body}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* What helps us prepare a proposal */}
        <section className="section brief">
          <div className="container brief-grid">
            <div>
              <Label color={COLORS.diesel}>{copy.briefLabel}</Label>
              <Heading text={copy.briefHeading} />
              <div data-reveal>
                <a href={href.contactAbout('power')} className="btn btn-primary">{copy.ctaButton}<Arrow className="btn-arrow" /></a>
              </div>
            </div>
            <ul className="brief-list">
              {copy.brief.map((b, i) => {
                const Icon = briefIcons[i];
                return (
                  <li key={b.title} data-reveal>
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
        <section className="section faq">
          <div className="container faq-grid">
            <div>
              <Label color={COLORS.solar}>{copy.faqLabel}</Label>
              <Heading text={copy.faqHeading} />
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
          </div>
        </section>

        <ContactBand heading={copy.ctaHeading} lead={copy.ctaLead} />
      </main>

      <Footer />
    </div>
  );
}

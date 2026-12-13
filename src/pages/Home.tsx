import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import ScrollReveal from '../components/reactbits/ScrollReveal';
import { Bolt, Check, Drop, Sun, Wrench, Arrow } from '../components/Icons';
import { COLORS } from '../hero3d/state';
import { ContactBand, Footer, Header, Heading, Label, SERVICE_IDS } from '../components/Chrome';
import { HybridDay } from '../components/HybridDay';
import { HubMap } from '../components/HubMap';
import { ProjectCard, type ProjectItem } from '../components/ProjectCard';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { ASSET_V, assetRoot, href, render, renderSet } from '../site';

/**
 * Hero film: the photoreal dawn sequence rendered in Blender (3d/scene/build_scene.py --anim dawn).
 * Plays once and holds on its final morning frame. Phones get a lighter 1080p encode (hero-dawn-1080s, about 3.4 MB).
 * Reduced motion: the final frame as a still, no video.
 */
function HeroFilm({ onStage }: { onStage: (state: 'playing' | 'done') => void }) {
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const [still, setStill] = useState(reduce);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (still) onStage('done');
  }, [still, onStage]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // iOS only autoplays when "muted" is present as an attribute (React sets just the property)
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    // the services bar under the hero lights up in step with the film
    const onPlaying = () => onStage('playing');
    v.addEventListener('playing', onPlaying, { once: true });
    // Low Power Mode / data saver refuse playback: show the finished morning frame instead of a play button
    v.play()?.catch(() => setStill(true));
    return () => v.removeEventListener('playing', onPlaying);
  }, [onStage]);

  if (still) return <img className="hero-video" src={`${assetRoot}media/hero-dawn-last.webp?v=${ASSET_V}`} alt="" fetchPriority="high" />;
  return (
    <video ref={ref} className="hero-video" poster={`${assetRoot}media/hero-dawn-first.webp?v=${ASSET_V}`} autoPlay muted playsInline preload="auto" disablePictureInPicture>
      <source src={`${assetRoot}media/hero-dawn-1080s.mp4?v=${ASSET_V}`} type="video/mp4" media="(max-width: 760px)" />
      <source src={`${assetRoot}media/hero-dawn-1080.mp4?v=${ASSET_V}`} type="video/mp4" />
    </video>
  );
}

// Copy lives in src/i18n.ts; icons, colours and renders stay here.
const services = [
  { icon: Bolt, color: COLORS.diesel, img: 'svc-power' },
  { icon: Wrench, color: COLORS.grid, img: 'svc-om' },
  { icon: Sun, color: COLORS.solar, img: 'svc-hybrid' },
  { icon: Drop, color: COLORS.water, img: 'svc-water' }
].map((m, i) => ({ ...m, ...t.services[i] }));

const heroWords = t.heroWords;
// one solid energy colour per rolling word (DESIGN.md: no gradient text)
const heroColors = ['#FFC72C', COLORS.grid, COLORS.diesel, COLORS.storage, COLORS.water];
const chapters = t.chapters;

const sectors = [COLORS.diesel, COLORS.grid, COLORS.solar, COLORS.storage].map((color, i) => ({ color, ...t.sectors[i] }));

const reasons = t.reasons;
const hubFacts = t.hubFacts;

/** Home teaser: the mountain case study, the port and water from air (copy: t.projects). */
const fp = t.projects.featured;
const workTeaser: ProjectItem[] = [
  { id: 'case-mountain', cat: 'power', art: 'mountain', sector: fp.sector, title: fp.title, body: fp.blocks[2].p, tags: [fp.facts[0].v, fp.facts[1].v], alt: fp.artAlt },
  ...['port', 'water-from-air'].map(id => t.projects.items.find(p => p.id === id)!)
];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [film, setFilm] = useState<'waiting' | 'playing' | 'done'>('waiting');
  const onStage = useCallback((state: 'playing' | 'done') => setFilm(f => (f === 'done' ? f : state)), []);
  // if the film never starts (slow network, autoplay held back without an error), light the bar anyway
  useEffect(() => {
    const t = window.setTimeout(() => setFilm(f => (f === 'waiting' ? 'done' : f)), 5000);
    return () => window.clearTimeout(t);
  }, []);
  useSmoothScroll();
  usePageMotion(root);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">{t.skip}</a>

      <Header />

      <main id="main">
        {/* Hero: photoreal film of a CNG site switching on at dawn. */}
        <section id="top" className={`hero3d film-${film}`} ref={heroRef} data-dark>
          <div className="hero3d-stage" aria-hidden="true">
            <HeroFilm onStage={onStage} />
          </div>
          <div className="hero3d-shade" aria-hidden="true" />
          <div className="container hero3d-inner">
            <div className="hero3d-copy">
              <div className="label on-dark hero-label">{t.heroLabel}</div>
              <h1 className="hero-title">
                <span className="sr-only">{t.heroTagline}</span>
                <span className="hero-line" aria-hidden="true">{t.heroLead}</span>
                {/* the word rolls through what CNG powers, and comes back to "progress" */}
                <span className="hero-line hero-roll" aria-hidden="true">
                  <span className="roll-mask">
                    <span className="roll-word" data-words={heroWords.join(',')} data-colors={heroColors.join(',')} style={{ color: heroColors[0] }}>{heroWords[0]}</span>
                  </span>
                </span>
              </h1>
              <p className="lead on-dark hero-sub">
                {t.heroSub}
              </p>
              <div className="actions hero-actions">
                <a href={href.contactAbout('power')} className="btn btn-signal">{t.requestPower}<Arrow className="btn-arrow" /></a>
                <a href="#how" className="btn btn-outline-light">{t.nav.how}</a>
              </div>
            </div>
          </div>
          <div className="hero3d-services">
            <nav className="container hs-grid" aria-label={t.whatWeDo}>
              {services.map((s, i) => (
                <a key={s.title} href={`${href.services}#${SERVICE_IDS[i]}`} className="hs-cell" style={{ '--c': s.color, '--i': i } as CSSProperties}>
                  <i className="hs-dot" />
                  <span className="hs-name">{s.title}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Statement: words settle in as you scroll (React Bits ScrollReveal, no blur) */}
        <section className="statement">
          <div className="container">
            <ScrollReveal
              baseOpacity={0.14}
              enableBlur={false}
              baseRotation={0}
              containerClassName="statement-text"
              wordAnimationEnd="bottom 60%"
            >
              {t.statement}
            </ScrollReveal>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="section">
          <div className="container">
            <Label color={COLORS.diesel}>{t.nav.services}</Label>
            <Heading text={t.servicesHeading} />
            <p className="lead narrow" data-reveal>{t.servicesLead}</p>
            <div className="services">
              {services.map(({ icon: Icon, color, img, alt, title, body, points }) => (
                <article key={title} className="service" style={{ '--c': color } as CSSProperties} data-reveal>
                  <div className="service-media">
                    <img src={render(img)} srcSet={renderSet(img, 1600)} sizes="(max-width: 760px) 100vw, 50vw" alt={alt} loading="lazy" decoding="async" width={1600} height={1000} />
                  </div>
                  <div className="service-body">
                    <h3 className="h3 service-title">
                      <span className="service-icon"><Icon width={18} height={18} /></span>
                      {title}
                    </h3>
                    <p className="body">{body}</p>
                    <ul className="checks">
                      {points.map(p => (
                        <li key={p}><Check width={15} height={15} />{p}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
            <div className="section-more" data-reveal>
              <a href={href.services} className="btn btn-primary">{t.allServices}<Arrow className="btn-arrow" /></a>
            </div>
          </div>
        </section>

        {/* How it works: figure 02 builds stage by stage (pinned on desktop) */}
        <section id="how" className="how">
          <div className="how-pin">
            <div className="container how-grid">
              <div className="how-text">
                <Label color={COLORS.grid}>{t.nav.how}</Label>
                <h2 className="h2 how-title">{t.howTitle}</h2>
                <ol className="chapters">
                  {chapters.map((c, i) => (
                    <li key={c.title} className="chapter">
                      {/* phones show each stage as its own card; desktop uses the pinned figure instead */}
                      <img
                        className="chapter-shot"
                        src={render(`stage-${i + 1}`)}
                        srcSet={renderSet(`stage-${i + 1}`, 1800)}
                        sizes="100vw"
                        alt={t.stageAlt(i + 1, c.title, c.body)}
                        loading="lazy"
                        decoding="async"
                        width={1800}
                        height={1125}
                      />
                      <span className="chapter-num">{i + 1}</span>
                      <div>
                        <h3 className="h3">{c.title}</h3>
                        <p className="body">{c.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <figure className="how-figure">
                <div className="how-shots">
                  {chapters.map((c, i) => (
                    <img
                      key={c.title}
                      className="how-shot"
                      src={render(`stage-${i + 1}`)}
                      srcSet={renderSet(`stage-${i + 1}`, 1800)}
                      sizes="(max-width: 900px) 100vw, 60vw"
                      alt={t.stageAlt(i + 1, c.title, c.body)}
                      loading="lazy"
                      decoding="async"
                      width={1800}
                      height={1125}
                    />
                  ))}
                  <figcaption className="how-badge">
                    <i />{t.stageOf[0]} <span className="stage-num">1</span> {t.stageOf[1]}
                  </figcaption>
                </div>
                <div className="how-rail" aria-hidden="true">
                  <span className="how-fill" />
                </div>
                <ol className="how-steps" aria-hidden="true">
                  {chapters.map((c, i) => (
                    <li key={c.title} className={i === 0 ? 'is-active' : undefined}>{c.title}</li>
                  ))}
                </ol>
              </figure>
            </div>
          </div>
        </section>

        {/* Built to evolve: one illustrative day as solar and storage join the gensets */}
        <section id="evolve" className="section evolve">
          <div className="container">
            <Label color={COLORS.storage}>{t.evolve.label}</Label>
            <Heading text={t.evolve.heading} />
            <p className="lead narrow" data-reveal>{t.evolve.lead}</p>
            <HybridDay />
          </div>
        </section>

        {/* Who we serve: sticky "CNG powers ___" with the word changing per card */}
        <section id="sectors" className="section afternoon">
          <div className="container sectors">
            <div className="sectors-sticky">
              <Label color={COLORS.solar}>{t.nav.sectors}</Label>
              <h2 className="sr-only">{t.nav.sectors}</h2>
              <p className="powers" aria-hidden="true">
                {t.heroLead} <span className="nowrap"><span className="powers-word" style={{ '--c': sectors[0].color } as CSSProperties}>{sectors[0].word}</span></span>
              </p>
              <p className="lead" data-reveal>{t.sectorsLead}</p>
            </div>
            <div className="sector-list">
              {sectors.map(s => (
                <article key={s.title} className="card sector" data-word={s.word} data-color={s.color} style={{ '--c': s.color } as CSSProperties}>
                  <h3 className="h3">{s.title}</h3>
                  <p className="body">{s.body}</p>
                  <ul className="checks">
                    {s.points.map(p => (
                      <li key={p}><Check width={16} height={16} />{p}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Projects teaser: the case study and two others, then the full Projects page */}
        <section id="work" className="section work">
          <div className="container">
            <div className="project-head">
              <div>
                <Label color={COLORS.grid}>{t.projects.label}</Label>
                <Heading text={t.projects.homeHeading} />
                <p className="lead" data-reveal>{t.projects.homeLead}</p>
              </div>
              <div data-reveal>
                <a href={href.projects} className="btn btn-primary">{t.projects.homeLink}<Arrow className="btn-arrow" /></a>
              </div>
            </div>
            <div className="project-grid">
              {workTeaser.map(p => <ProjectCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>

        {/* Why CNG */}
        <section id="company" className="section dusk" data-dark>
          <div className="container">
            <Label color={COLORS.diesel} light>{t.nav.company}</Label>
            <Heading text={t.companyHeading} light />
            <div className="reasons">
              {reasons.map((r, i) => (
                <div key={r.title} className="reason" style={{ '--c': [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.grid][i] } as CSSProperties} data-reveal>
                  <span className="reason-rule" />
                  <h3 className="h3">{r.title}</h3>
                  <p className="body">{r.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footprint: hub-and-spoke, no place names */}
        <section id="footprint" className="section evening" data-dark>
          <div className="container split">
            <div className="split-left">
              <Label color={COLORS.storage} light>{t.footprintLabel}</Label>
              <Heading text={t.footprintHeading} light />
              <p className="lead on-dark" data-reveal>
                {t.footprintLead}
              </p>
              <dl className="facts">
                {hubFacts.map(([k, v]) => (
                  <div key={k} className="fact" data-reveal>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="hub-figure" data-reveal>
              <figcaption className="sr-only">{t.hubCaption}</figcaption>
              <HubMap />
            </figure>
          </div>
        </section>

        {/* Night band: the plant after dark, full width (real project stories go here once they can be shown) */}
        <section className="night-band" aria-label={t.nightLabel} data-dark>
          <img src={render('night')} srcSet={renderSet('night', 1920)} sizes="100vw" alt={t.nightAlt} loading="lazy" decoding="async" width={1920} height={1080} />
          <div className="night-band-shade" aria-hidden="true" />
          <div className="container night-band-copy">
            <p className="night-band-text" data-reveal>{t.nightText}</p>
          </div>
        </section>

        <ContactBand heading={t.contactHeading} lead={t.contactLead} />
      </main>

      <Footer />
    </div>
  );
}

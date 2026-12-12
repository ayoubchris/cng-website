import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import SplitText from './components/reactbits/SplitText';
import ScrollReveal from './components/reactbits/ScrollReveal';
import { Bolt, Check, Drop, Sun, Wrench, Arrow } from './components/Icons';
import { Logo } from './components/Logo';
import { COLORS } from './hero3d/state';
import { hubSvg } from './art/hub';
import { usePageMotion, useSmoothScroll } from './useMotion';
import { assetRoot, t } from './i18n';

/** Bump when renders or the hero film are re-rendered, so browsers fetch the new files instead of cached ones. */
const ASSET_V = '3';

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

/** Section heading with the React Bits SplitText reveal (masked rise, once). */
const Heading = ({ text, light = false }: { text: string; light?: boolean }) => (
  <SplitText
    text={text}
    tag="h2"
    className={`h2${light ? ' on-dark' : ''}`}
    splitType="words"
    effect="rise"
    mask
    delay={35}
    duration={0.9}
    textAlign="left"
    rootMargin="-60px"
  />
);

/** Section eyebrow: a small frosted chip, like the callouts in the 3D scene. */
const Label = ({ children, light = false, color }: { children: ReactNode; light?: boolean; color?: string }) => (
  <div className={`label${light ? ' on-dark' : ''}`} data-reveal>
    <i className="label-dot" style={color ? { background: color } : undefined} />
    {children}
  </div>
);

/** Renders of the 3D models (made with the dev-only render studio, public/renders/). */
const render = (name: string) => `${assetRoot}renders/${name}.webp?v=${ASSET_V}`;
// Phones and 1x screens take the 960px copy (scripts/render-960.py); larger screens the full render.
const renderSet = (name: string, full: number) => `${render(`${name}-960`)} 960w, ${render(name)} ${full}w`;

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

const navLinks: [string, string][] = [
  ['#services', t.nav.services],
  ['#how', t.nav.how],
  ['#sectors', t.nav.sectors],
  ['#company', t.nav.company],
  ['#footprint', t.nav.footprint]
];

const reasons = t.reasons;
const hubFacts = t.hubFacts;
const investorsMail = `mailto:info@cngpowers.com?subject=${encodeURIComponent(t.investorsSubject)}`;

/** Link to the same page in the other language. */
const LangSwitch = ({ className, full = false, onClick }: { className: string; full?: boolean; onClick?: () => void }) => (
  <a
    className={className}
    href={t.other.href}
    hrefLang={t.other.lang}
    lang={t.other.lang}
    aria-label={full ? undefined : t.other.label}
    onClick={onClick}
  >
    {full ? t.other.name : t.other.code}
  </a>
);

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [film, setFilm] = useState<'waiting' | 'playing' | 'done'>('waiting');
  const onStage = useCallback((state: 'playing' | 'done') => setFilm(f => (f === 'done' ? f : state)), []);
  // if the film never starts (slow network, autoplay held back without an error), light the bar anyway
  useEffect(() => {
    const t = window.setTimeout(() => setFilm(f => (f === 'waiting' ? 'done' : f)), 5000);
    return () => window.clearTimeout(t);
  }, []);
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);
  useSmoothScroll();
  usePageMotion(root);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">{t.skip}</a>

      <header className="site-header">
        <div className="container header-row">
          <a href="#top" className="brand" aria-label={t.home}>
            <Logo />
          </a>
          <nav aria-label={t.navMain} className="main-nav">
            {navLinks.map(([href, text]) => (
              <a key={href} href={href}>{text}</a>
            ))}
          </nav>
          <div className="header-actions">
            <LangSwitch className="lang-switch" />
            <a href="#contact" className="btn btn-primary btn-sm">{t.contactUs}</a>
            <button
              type="button"
              className={`menu-btn${menuOpen ? ' is-open' : ''}`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.menuClose : t.menuOpen}
              onClick={() => setMenuOpen(o => !o)}
            >
              <span /><span />
            </button>
          </div>
        </div>
        <nav id="mobile-menu" aria-label={t.navMobile} className={`mobile-menu${menuOpen ? ' is-open' : ''}`} hidden={!menuOpen}>
          <div className="container">
            {navLinks.map(([href, text]) => (
              <a key={href} href={href} onClick={closeMenu}>{text}</a>
            ))}
            <LangSwitch className="mobile-lang" full onClick={closeMenu} />
          </div>
        </nav>
      </header>

      <main id="main">
        {/* Hero: photoreal film of a CNG site switching on at dawn. */}
        <section id="top" className={`hero3d film-${film}`} ref={heroRef}>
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
                  <span className="roll-dot">.</span>
                </span>
              </h1>
              <p className="lead on-dark hero-sub">
                {t.heroSub}
              </p>
              <div className="actions hero-actions">
                <a href="#contact" className="btn btn-signal">{t.requestPower}<Arrow className="btn-arrow" /></a>
                <a href="#how" className="btn btn-outline-light">{t.nav.how}</a>
              </div>
            </div>
          </div>
          <div className="hero3d-services">
            <nav className="container hs-grid" aria-label={t.whatWeDo}>
              {services.map((s, i) => (
                <a key={s.title} href="#services" className="hs-cell" style={{ '--c': s.color, '--i': i } as CSSProperties}>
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

        {/* Who we serve: sticky "CNG powers ___" with the word changing per card */}
        <section id="sectors" className="section afternoon">
          <div className="container sectors">
            <div className="sectors-sticky">
              <Label color={COLORS.solar}>{t.nav.sectors}</Label>
              <h2 className="sr-only">{t.nav.sectors}</h2>
              <p className="powers" aria-hidden="true">
                {t.heroLead} <span className="nowrap"><span className="powers-word" style={{ '--c': sectors[0].color } as CSSProperties}>{sectors[0].word}</span>.</span>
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

        {/* Why CNG */}
        <section id="company" className="section dusk">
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
        <section id="footprint" className="section evening">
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
              <div className="hub-art" dangerouslySetInnerHTML={{ __html: hubSvg(t.hub) }} />
            </figure>
          </div>
        </section>

        {/* Night band: the plant after dark, full width (real project stories go here once they can be shown) */}
        <section className="night-band" aria-label={t.nightLabel}>
          <img src={render('night')} srcSet={renderSet('night', 1920)} sizes="100vw" alt={t.nightAlt} loading="lazy" decoding="async" width={1920} height={1080} />
          <div className="night-band-shade" aria-hidden="true" />
          <div className="container night-band-copy">
            <p className="night-band-text" data-reveal>{t.nightText}</p>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="cta">
          <div className="container cta-row">
            <div className="cta-copy">
              <Label color={COLORS.solar} light>{t.contactLabel}</Label>
              <Heading text={t.contactHeading} light />
              <p className="lead on-dark" data-reveal>{t.contactLead}</p>
            </div>
            <div className="actions" data-reveal>
              <a href="mailto:info@cngpowers.com" className="btn btn-signal">{t.contactTeam}<Arrow className="btn-arrow" /></a>
              <a href={investorsMail} className="btn btn-outline-light">{t.investors}</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Logo title="CNG" />
              <p>{t.footerLine}</p>
            </div>
            <nav aria-label={t.nav.services} className="footer-col">
              <div className="footer-title">{t.nav.services}</div>
              {services.map(s => (
                <a key={s.title} href="#services">{s.title}</a>
              ))}
            </nav>
            <nav aria-label={t.footerCompany} className="footer-col">
              <div className="footer-title">{t.footerCompany}</div>
              <a href="#company">{t.nav.company}</a>
              <a href="#how">{t.nav.how}</a>
              <a href="#sectors">{t.nav.sectors}</a>
              <a href="#footprint">{t.nav.footprint}</a>
            </nav>
            <div className="footer-col">
              <div className="footer-title">{t.contactLabel}</div>
              <a href="mailto:info@cngpowers.com">info@cngpowers.com</a>
              <a href="#contact">{t.requestPower}</a>
              <a href={investorsMail}>{t.investors}</a>
            </div>
          </div>
          <div className="footer-base">
            <span>{t.rights}</span>
            <span className="footer-tag">{t.heroTagline}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

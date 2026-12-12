import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import SplitText from './components/reactbits/SplitText';
import ScrollReveal from './components/reactbits/ScrollReveal';
import { Bolt, Check, Drop, Sun, Wrench } from './components/Icons';
import { Logo } from './components/Logo';
import { COLORS } from './hero3d/state';
import { hubSvg } from './art/hub';
import { usePageMotion, useSmoothScroll } from './useMotion';

/** Bump when renders or the hero film are re-rendered, so browsers fetch the new files instead of cached ones. */
const ASSET_V = '3';

/**
 * Hero film: the photoreal dawn sequence rendered in Blender (3d/scene/build_scene.py --anim dawn).
 * Plays once and holds on its final morning frame. Phones get a lighter 1080p encode (hero-dawn-1080m).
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

  if (still) return <img className="hero-video" src={`media/hero-dawn-last.webp?v=${ASSET_V}`} alt="" fetchPriority="high" />;
  return (
    <video ref={ref} className="hero-video" poster={`media/hero-dawn-first.webp?v=${ASSET_V}`} autoPlay muted playsInline preload="auto" disablePictureInPicture>
      <source src={`media/hero-dawn-1080m.mp4?v=${ASSET_V}`} type="video/mp4" media="(max-width: 760px)" />
      <source src={`media/hero-dawn-1080.mp4?v=${ASSET_V}`} type="video/mp4" />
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
const render = (name: string) => `renders/${name}.webp?v=${ASSET_V}`;

const services = [
  {
    icon: Bolt,
    color: COLORS.diesel,
    img: 'svc-power',
    alt: 'A row of containerized generator sets at sunrise, cabled to the plant bus',
    title: 'Power rental',
    body: 'Containerized generator sets, synchronized into complete plants with transformers, switchgear and fuel storage. Delivered, installed and commissioned by CNG.',
    points: ['Prime and standby power', 'Utility and grid support', 'Fast mobilization from our hub']
  },
  {
    icon: Wrench,
    color: COLORS.grid,
    img: 'svc-om',
    alt: 'Generator sets running at night under the site floodlights',
    title: 'Operations & maintenance',
    body: 'Our own crews run the plant and keep it available, with preventive maintenance and spares held close to your site.',
    points: ['Day-and-night operation', 'Spares and crews on call', 'One point of accountability']
  },
  {
    icon: Sun,
    color: COLORS.solar,
    img: 'svc-hybrid',
    alt: 'Battery storage containers beside a solar field',
    title: 'Hybrid solar + storage',
    body: 'Solar and batteries alongside the gensets to cut fuel use and fuel-truck dependence, without giving up reliability.',
    points: ['Added to existing plants', 'Lower fuel consumption', 'Controls that balance every source']
  },
  {
    icon: Drop,
    color: COLORS.water,
    img: 'svc-water',
    alt: 'A containerized water treatment plant and storage tanks beyond a solar field',
    title: 'Water technology',
    body: 'Reverse osmosis, wastewater treatment and water-from-air systems for sites and critical public services.',
    points: ['Treatment for remote sites', 'Wastewater systems', 'Supply for public services']
  }
];

// Hero headline: "CNG powers ___." The first word is the tagline and the one it settles back on.
const heroWords = ['progress', 'cities', 'mines', 'business', 'industry'];

const chapters = [
  { title: 'Survey', body: 'Load study and site survey: where the plant goes, what it must carry and how it ties in.' },
  { title: 'Deploy', body: 'Generator sets and fuel storage arrive from our regional hub and are set on prepared pads.' },
  { title: 'Connect', body: 'Units are synchronized, then tied in through switchgear, transformers and lines.' },
  { title: 'Operate', body: 'Our own crews run and maintain the plant, day and night, with spares close at hand.' },
  { title: 'Evolve', body: 'Solar and storage are added beside the gensets to cut fuel use as the site grows.' }
];

const sectors = [
  {
    word: 'mines',
    color: COLORS.diesel,
    title: 'Mining & industrial',
    body: 'Prime and backup power for remote mines and plants, with a clear path to hybrid as operations grow.',
    points: ['Off-grid prime power', 'Hybrid fuel savings', 'Site water & wastewater']
  },
  {
    word: 'cities',
    color: COLORS.grid,
    title: 'Utilities & governments',
    body: 'Emergency and medium-term capacity when demand outruns the grid, plus water systems for public services.',
    points: ['Fast-track capacity', 'Grid support', 'Municipal water systems']
  },
  {
    word: 'business',
    color: COLORS.solar,
    title: 'Businesses & critical services',
    body: 'Dependable power for banks, hotels, telecoms, factories and critical public services that cannot afford to go dark.',
    points: ['Dedicated plants', 'Backup and peak support', 'Full O&M included']
  },
  {
    word: 'growth',
    color: COLORS.storage,
    title: 'Investors & partners',
    body: 'An operating platform, already on the ground, built to grow into long-term hybrid assets.',
    points: ['Operating fleet and team', 'Hybrid transition', 'Room to expand']
  }
];

const navLinks: [string, string][] = [
  ['#services', 'Services'],
  ['#how', 'How it works'],
  ['#sectors', 'Who we serve'],
  ['#company', 'Why CNG'],
  ['#footprint', 'Footprint']
];

const reasons = [
  { title: 'Already there', body: 'Our fleet, spares and people are already in place. No waiting on imports, ports or convoys.' },
  { title: 'Proven under pressure', body: 'Our team has kept plants running through fuel shortages and grid crises.' },
  { title: 'Our own crews', body: 'We operate and maintain what we install. One team, one point of accountability.' },
  { title: 'Built to evolve', body: 'Start with gensets, add solar and storage when it makes sense. The plant grows with you.' }
];

const hubFacts = [
  ['Fleet', 'Generator sets, transformers and fuel storage held ready at the hub.'],
  ['Spares', 'Critical parts stocked at the hub, close to every site.'],
  ['Crews', 'Field teams mobilized from one base and kept on call.']
];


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
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="container header-row">
          <a href="#top" className="brand" aria-label="CNG home">
            <Logo />
          </a>
          <nav aria-label="Main" className="main-nav">
            {navLinks.map(([href, text]) => (
              <a key={href} href={href}>{text}</a>
            ))}
          </nav>
          <div className="header-actions">
            <a href="#contact" className="btn btn-primary btn-sm">Contact us</a>
            <button
              type="button"
              className={`menu-btn${menuOpen ? ' is-open' : ''}`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen(o => !o)}
            >
              <span /><span />
            </button>
          </div>
        </div>
        <nav id="mobile-menu" aria-label="Mobile" className={`mobile-menu${menuOpen ? ' is-open' : ''}`} hidden={!menuOpen}>
          <div className="container">
            {navLinks.map(([href, text]) => (
              <a key={href} href={href} onClick={closeMenu}>{text}</a>
            ))}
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
              <div className="label on-dark hero-label">Power &amp; water infrastructure</div>
              <h1 className="hero-title">
                <span className="sr-only">CNG powers progress.</span>
                <span className="hero-line" aria-hidden="true">CNG powers</span>
                {/* the word rolls through what CNG powers, and comes back to "progress" */}
                <span className="hero-line hero-roll" aria-hidden="true">
                  <span className="roll-mask">
                    <span className="roll-word" data-words={heroWords.join(',')}>{heroWords[0]}</span>
                  </span>
                  <span className="roll-dot">.</span>
                </span>
              </h1>
              <p className="lead on-dark hero-sub">
                Containerized power plants, delivered, run and maintained by our own crews. Ready when the grid isn't.
              </p>
              <div className="actions hero-actions">
                <a href="#contact" className="btn btn-primary">Request power</a>
                <a href="#how" className="btn btn-outline-light">How it works</a>
              </div>
            </div>
          </div>
          <div className="hero3d-services">
            <nav className="container hs-grid" aria-label="What we do">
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
              We don't just rent generators. We run the plant: deliver it, connect it, operate it and keep it running, until your site is ready for what comes next.
            </ScrollReveal>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="section">
          <div className="container">
            <Label color={COLORS.diesel}>Services</Label>
            <Heading text="Power that arrives ready to run, and stays that way" />
            <p className="lead narrow" data-reveal>Rental and operations are our core. Hybrid and water extend what a site can do.</p>
            <div className="services">
              {services.map(({ icon: Icon, color, img, alt, title, body, points }) => (
                <article key={title} className="service" style={{ '--c': color } as CSSProperties} data-reveal>
                  <div className="service-media">
                    <img src={render(img)} alt={alt} loading="lazy" decoding="async" width={1600} height={1100} />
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
                <Label color={COLORS.grid}>How it works</Label>
                <h2 className="h2 how-title">From survey to a plant that runs</h2>
                <ol className="chapters">
                  {chapters.map((c, i) => (
                    <li key={c.title} className="chapter">
                      {/* phones show each stage as its own card; desktop uses the pinned figure instead */}
                      <img
                        className="chapter-shot"
                        src={render(`stage-${i + 1}`)}
                        alt={`Stage ${i + 1}, ${c.title}: ${c.body}`}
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
                      alt={`Stage ${i + 1}, ${c.title}: ${c.body}`}
                      loading="lazy"
                      decoding="async"
                      width={1800}
                      height={1125}
                    />
                  ))}
                  <figcaption className="how-badge">
                    <i />Stage <span className="stage-num">1</span> of 5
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
              <Label color={COLORS.solar}>Who we serve</Label>
              <h2 className="sr-only">Who we serve</h2>
              <p className="powers" aria-hidden="true">
                CNG powers <span className="nowrap"><span className="powers-word">{sectors[0].word}</span>.</span>
              </p>
              <p className="lead" data-reveal>One operator for the sites that can't afford to stop.</p>
            </div>
            <div className="sector-list">
              {sectors.map(s => (
                <article key={s.title} className="card sector" data-word={s.word} style={{ '--c': s.color } as CSSProperties}>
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
            <Label color={COLORS.diesel} light>Why CNG</Label>
            <Heading text="Built for the hardest sites" light />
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
              <Label color={COLORS.storage} light>Our footprint</Label>
              <Heading text="A hub close to every site" light />
              <p className="lead on-dark" data-reveal>
                Our hub-and-spoke model keeps equipment, spares and crews within reach of every plant we run. We are
                expanding across West Africa and beyond.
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
              <figcaption className="sr-only">Hub-and-spoke operating model</figcaption>
              <div className="hub-art" dangerouslySetInnerHTML={{ __html: hubSvg }} />
            </figure>
          </div>
        </section>

        {/* Night band: the plant after dark, full width (real project stories go here once they can be shown) */}
        <section className="night-band" aria-label="Day and night operation">
          <img src={render('night')} alt="A CNG plant running at night under its floodlights" loading="lazy" decoding="async" width={1920} height={1080} />
          <div className="night-band-shade" aria-hidden="true" />
          <div className="container night-band-copy">
            <p className="night-band-text" data-reveal>Day and night, our own crews keep the plant running.</p>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="cta">
          <div className="container cta-row">
            <div className="cta-copy">
              <Label color={COLORS.solar} light>Contact</Label>
              <Heading text="What will CNG power next?" light />
              <p className="lead on-dark" data-reveal>Talk to our team about your site, tender or partnership.</p>
            </div>
            <div className="actions" data-reveal>
              <a href="mailto:info@cngpowers.com" className="btn btn-light">Contact our team</a>
              <a href="mailto:info@cngpowers.com?subject=Investor%20relations" className="btn btn-outline-light">Investor relations</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Logo title="CNG" />
              <p>Power and water infrastructure, delivered and operated by our own crews.</p>
            </div>
            <nav aria-label="Services" className="footer-col">
              <div className="footer-title">Services</div>
              {services.map(s => (
                <a key={s.title} href="#services">{s.title}</a>
              ))}
            </nav>
            <nav aria-label="Company" className="footer-col">
              <div className="footer-title">Company</div>
              <a href="#company">Why CNG</a>
              <a href="#how">How it works</a>
              <a href="#sectors">Who we serve</a>
              <a href="#footprint">Footprint</a>
            </nav>
            <div className="footer-col">
              <div className="footer-title">Contact</div>
              <a href="mailto:info@cngpowers.com">info@cngpowers.com</a>
              <a href="#contact">Request power</a>
              <a href="mailto:info@cngpowers.com?subject=Investor%20relations">Investor relations</a>
            </div>
          </div>
          <div className="footer-base">
            <span>© 2026 CNG. All rights reserved.</span>
            <span className="footer-tag">CNG powers progress.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

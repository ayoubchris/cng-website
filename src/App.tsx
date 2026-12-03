import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import SplitText from './components/reactbits/SplitText';
import ScrollReveal from './components/reactbits/ScrollReveal';
import { Bolt, Check, Drop, Sun, Wrench } from './components/Icons';
import { Logo } from './components/Logo';
import { BlackStart, ONLINE_EVENT, shouldBlackStart } from './components/BlackStart';
import { SyncDial } from './components/SyncDial';
import { COLORS } from './hero3d/state';
import { hubSvg } from './art/hub';
import { usePageMotion, useSmoothScroll } from './useMotion';

/** Bump when renders or the hero film are re-rendered, so browsers fetch the new files instead of cached ones. */
const ASSET_V = '2';

/**
 * Hero film: the photoreal dawn sequence rendered in Blender (3d/scene/build_scene.py --anim dawn).
 * Plays once and holds on its final morning frame. Phones get a lighter 720p file.
 * Reduced motion: the final frame as a still, no video.
 */
function HeroFilm({ waitForOnline = false }: { waitForOnline?: boolean }) {
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const [still, setStill] = useState(reduce);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // iOS only autoplays when "muted" is present as an attribute (React sets just the property)
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    // Low Power Mode / data saver refuse playback: show the finished morning frame instead of a play button
    const start = () => v.play()?.catch(() => setStill(true));
    if (!waitForOnline) {
      start();
      return;
    }
    // during the black start the film waits on its first (night) frame, then switches on with the page
    window.addEventListener(ONLINE_EVENT, start, { once: true });
    return () => window.removeEventListener(ONLINE_EVENT, start);
  }, [waitForOnline]);

  if (still) return <img className="hero-video" src={`media/hero-dawn-last.webp?v=${ASSET_V}`} alt="" />;
  return (
    <video ref={ref} className="hero-video" poster={`media/hero-dawn-first.webp?v=${ASSET_V}`} autoPlay={!waitForOnline} muted playsInline preload="auto" disablePictureInPicture>
      <source src={`media/hero-dawn-720.mp4?v=${ASSET_V}`} type="video/mp4" media="(max-width: 760px)" />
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
const Label = ({ children, light = false, index, color }: { children: ReactNode; light?: boolean; index?: string; color?: string }) => (
  <div className={`label${light ? ' on-dark' : ''}`} data-reveal>
    <i className="label-dot" style={color ? { background: color, boxShadow: `0 0 10px ${color}` } : undefined} />
    {index && <span className="label-index">{index}</span>}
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
    body: 'Containerized gensets, synchronized into one plant with switchgear, transformers and fuel storage. We deliver, install and commission it.',
    points: ['Prime and standby power', 'Utility and grid support', 'Mobilized from our hub']
  },
  {
    icon: Wrench,
    color: COLORS.grid,
    img: 'svc-om',
    alt: 'Generator sets running at night under the site floodlights',
    title: 'Operations & maintenance',
    body: 'Our crews run the plant day and night, with planned maintenance and spares held at our hub.',
    points: ['Round-the-clock operation', 'Spares and crews on call', 'One team answers for the plant']
  },
  {
    icon: Sun,
    color: COLORS.solar,
    img: 'svc-hybrid',
    alt: 'Battery storage containers beside a solar field',
    title: 'Hybrid solar + storage',
    body: 'The next step for a running plant: solar and batteries beside the gensets. Less fuel, fewer trucks, same reliability.',
    points: ['Added to running plants', 'Lower fuel use', 'Controls that balance every source']
  },
  {
    icon: Drop,
    color: COLORS.water,
    img: 'svc-water',
    alt: 'A containerized water treatment plant and storage tanks beyond a solar field',
    title: 'Water technology',
    body: 'Reverse osmosis, wastewater treatment and water-from-air units, where a site or public service needs them.',
    points: ['Treatment for remote sites', 'Wastewater systems', 'Supply for public services']
  }
];

// Hero headline: "CNG powers ___." The first word is the tagline and the one it settles back on.
// Each word takes one energy colour (no rainbow gradient): delivered power for progress, water for cities,
// diesel for mines, solar for concerts, storage for industry.
const heroWords: [string, string][] = [
  ['progress', COLORS.grid],
  ['cities', COLORS.water],
  ['mines', COLORS.diesel],
  ['concerts', COLORS.solar],
  ['industry', COLORS.storage]
];

const chapters = [
  { title: 'Survey', body: 'Load study and site visit: where the plant goes, what it must carry, how it connects.' },
  { title: 'Deploy', body: 'Gensets and fuel storage leave our hub and are set on prepared pads.' },
  { title: 'Connect', body: 'Units are synchronized and tied in through switchgear, transformers and lines.' },
  { title: 'Operate', body: 'Our crews run and maintain the plant, day and night, with spares at hand.' },
  { title: 'Evolve', body: 'When the site is ready, solar and storage go in beside the gensets to cut fuel use.' }
];

const sectors = [
  {
    word: 'mines',
    title: 'Mining & industrial',
    body: 'Prime and backup power for remote mines and processing plants, run by our crews on site. When the mine is ready, we add solar and storage.',
    points: ['Off-grid prime power', 'Hybrid as the next step', 'Site water & wastewater']
  },
  {
    word: 'cities',
    title: 'Utilities & governments',
    body: 'Emergency and medium-term capacity when demand outruns the grid, or the grid goes down.',
    points: ['Fast-track capacity', 'Grid support', 'Municipal water systems']
  },
  {
    word: 'business',
    title: 'Businesses & critical services',
    body: 'Dedicated power for banks, hotels, telecoms, factories and public services that can\'t go dark.',
    points: ['Dedicated plants', 'Backup and peak support', 'Full O&M included']
  },
  {
    word: 'growth',
    title: 'Investors & partners',
    body: 'A running fleet and team on the ground, moving toward long-term hybrid contracts.',
    points: ['Operating fleet and team', 'Path to hybrid contracts', 'Room to expand']
  }
];

const reasons = [
  { title: 'Already there', body: 'Our fleet, spares and crews are already in place. No waiting on imports, ports or convoys.' },
  { title: 'Proven under pressure', body: 'We have kept plants running through fuel blockades and grid crises.' },
  { title: 'Our own crews', body: 'We operate and maintain what we install. One team answers for the plant.' },
  { title: 'Built to evolve', body: 'Start with gensets. Add solar and storage when the numbers work. The plant grows with the site.' }
];

const hubFacts = [
  ['Fleet', 'Generator sets, transformers and fuel storage held ready at the hub.'],
  ['Spares', 'Critical parts stocked at the hub, close to every site.'],
  ['Crews', 'Field teams mobilized from one base and kept on call.']
];

/**
 * Anatomy of a plant: the parts of the finished plant in the hero film's last frame.
 * x / y are percentages of that 16:9 frame (hero-dawn-last.webp, 1920 × 1080).
 */
const anatomy = [
  { key: 'gensets', color: COLORS.diesel, x: 37, y: 61, title: 'Generator sets', body: 'Containerized sets, synchronized into one plant and sized to your load.' },
  { key: 'fuel', color: COLORS.diesel, x: 36, y: 46, title: 'Fuel storage', body: 'Bulk fuel held on site and topped up from our hub, so the plant never waits on a delivery.' },
  { key: 'switch', color: COLORS.grid, x: 80, y: 50, title: 'Switchgear & transformer', body: 'Protection and step-up that tie the plant into your network safely.' },
  { key: 'solar', color: COLORS.solar, x: 84, y: 43, title: 'Solar field', body: 'The next step: added beside the gensets to cut fuel use by day.' },
  { key: 'storage', color: COLORS.storage, x: 95, y: 52, title: 'Battery storage', body: 'Stores solar for the evening and steadies the plant when the load jumps.' },
  { key: 'lines', color: COLORS.grid, x: 33, y: 29, title: 'Power out', body: 'Delivered to your site, your mine or the grid, day and night.' }
];

// "CNG powers …" band: two rows that slide with the scroll
const bandWords = [
  ['mines', 'cities', 'factories', 'telecoms'],
  ['hotels', 'banks', 'utilities', 'progress']
];
const bandColors = [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.grid];

const projects = ['Power rental', 'Hybrid power', 'Water technology'];

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const blackStart = useMemo(shouldBlackStart, []);
  useSmoothScroll();
  usePageMotion(root, { waitForOnline: blackStart });

  return (
    <div ref={root}>
      <BlackStart active={blackStart} />
      <SyncDial />
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="container header-row">
          <a href="#top" className="brand" aria-label="CNG home">
            <Logo />
          </a>
          <nav aria-label="Main" className="main-nav">
            <a href="#services">Services</a>
            <a href="#how">How it works</a>
            <a href="#sectors">Who we serve</a>
            <a href="#company">Why CNG</a>
            <a href="#projects">Projects</a>
          </nav>
          <a href="#contact" className="btn btn-primary btn-sm">Contact us</a>
        </div>
      </header>

      <main id="main">
        {/* Hero: photoreal film of a CNG site switching on at dawn. */}
        <section id="top" className="hero3d" data-chapter="Ignition" ref={heroRef}>
          <div className="hero3d-stage" aria-hidden="true">
            <HeroFilm waitForOnline={blackStart} />
          </div>
          <div className="hero3d-shade" aria-hidden="true" />
          <div className="container hero3d-inner">
            <div className="hero3d-copy">
              <div className="label on-dark hero-label">Power rental &amp; operations</div>
              <h1 className="hero-title">
                <span className="sr-only">CNG powers progress.</span>
                <span className="hero-line" aria-hidden="true">CNG powers</span>
                {/* the word rolls through what CNG powers, and comes back to "progress" */}
                <span className="hero-line hero-roll" aria-hidden="true">
                  <span className="roll-mask">
                    <span className="roll-word" data-words={heroWords.map(w => w[0]).join(',')} data-colors={heroWords.map(w => w[1]).join(',')} style={{ color: heroWords[0][1] }}>{heroWords[0][0]}</span>
                  </span>
                  <span className="roll-dot">.</span>
                </span>
              </h1>
              <p className="lead on-dark hero-sub">
                Rental power plants, delivered and run by our own crews. Ready when the grid isn't.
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
                <a key={s.title} href="#services" className="hs-cell">
                  <i className="hs-dot" style={{ background: s.color, boxShadow: `0 0 12px ${s.color}` }} />
                  <span className="hs-index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="hs-name">{s.title}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Anatomy of a plant: the camera moves in on each part (pinned on desktop) */}
        <section id="anatomy" className="anatomy" data-chapter="Anatomy">
          <div className="anatomy-pin">
            <div className="container anatomy-head">
              <Label color={COLORS.grid} light>Inside a CNG plant</Label>
              <h2 className="h2 on-dark anatomy-title">Many machines. One steady supply.</h2>
            </div>
            <div className="anatomy-frame">
              <div className="anatomy-layer">
                <img src={`media/hero-dawn-last.webp?v=${ASSET_V}`} alt="A finished CNG plant: generator sets, fuel storage, switchgear, a solar field and battery storage" loading="lazy" decoding="async" width={1920} height={1080} />
                {anatomy.map((a, i) => (
                  <span key={a.key} className={a.x > 88 ? 'pin left' : 'pin'} style={{ left: `${a.x}%`, top: `${a.y}%`, '--c': a.color } as CSSProperties}>
                    <i />
                    <span className="pin-label">{String(i + 1).padStart(2, '0')}<span className="pin-name"> {a.title}</span></span>
                  </span>
                ))}
              </div>
              <div className="anatomy-caption">
                <div className="ac-count"><span className="ac-num">01</span> / {String(anatomy.length).padStart(2, '0')}</div>
                <ol className="ac-list">
                  {anatomy.map((a, i) => (
                    <li key={a.key} className="ac-item" style={{ '--c': a.color } as CSSProperties}>
                      <span className="ac-index">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <h3 className="h3">{a.title}</h3>
                        <p className="body">{a.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* "CNG powers …": two rows of type that slide with the scroll (never on their own) */}
        <section className="band" aria-label="What CNG powers" data-chapter="CNG powers">
          {bandWords.map((row, r) => (
            <div key={r} className={`band-row band-row-${r + 1}`} aria-hidden="true">
              {[0, 1, 2].map(rep =>
                row.map((w, i) => (
                  <span key={`${rep}-${w}`} className={`band-word${(i + r) % 2 ? ' outline' : ''}`}>
                    {w}
                    <i style={{ background: bandColors[i], boxShadow: `0 0 18px ${bandColors[i]}` }} />
                  </span>
                ))
              )}
            </div>
          ))}
          <p className="sr-only">CNG powers mines, cities, factories, telecoms, hotels, banks, utilities and progress.</p>
        </section>

        {/* Statement: words settle in as you scroll (React Bits ScrollReveal, no blur) */}
        <section className="statement" data-chapter="Statement">
          <div className="container">
            <ScrollReveal
              baseOpacity={0.14}
              enableBlur={false}
              baseRotation={0}
              containerClassName="statement-text"
              wordAnimationEnd="bottom 60%"
            >
              We don't just rent generators. We run the plant: deliver it, connect it and keep it running. When your site is ready, we add solar.
            </ScrollReveal>
          </div>
        </section>

        {/* Stats (placeholders until real figures are supplied) */}
        <section className="stats" aria-label="At a glance" data-chapter="At a glance">
          <div className="container stats-grid">
            {[
              ['[XX]+', 'Projects delivered'],
              ['[X]', 'Countries served'],
              ['[XX]+', 'Years of operating experience'],
              ['[XXX]', 'Engineers & field staff']
            ].map(([n, l], i) => (
              <div key={l} className="stat" data-reveal>
                <span className="stat-rule" style={{ background: [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.grid][i] }} />
                <div className="stat-num">{n}</div>
                <div className="stat-label">{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Services */}
        <section id="services" className="section" data-chapter="Services">
          <div className="container">
            <Label index="01" color={COLORS.diesel}>Services</Label>
            <Heading text="Power on site, run by our own crews" />
            <p className="lead narrow" data-reveal>Rental and maintenance are the core. Hybrid is where most sites go next.</p>
            <div className="services">
              {services.map(({ icon: Icon, color, img, alt, title, body, points }, i) => (
                <article key={title} className="service" style={{ '--c': color } as CSSProperties} data-reveal>
                  <div className="service-media">
                    <img src={render(img)} alt={alt} loading="lazy" decoding="async" width={1600} height={1100} />
                  </div>
                  <div className="service-body">
                    <div className="service-top">
                      <span className="service-chip"><Icon width={15} height={15} />{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="h3">{title}</h3>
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
        <section id="how" className="how" data-chapter="How it works">
          <div className="how-pin">
            <div className="container how-grid">
              <div className="how-text">
                <Label index="02" color={COLORS.grid}>How it works</Label>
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
                      <span className="chapter-num">{String(i + 1).padStart(2, '0')}</span>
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
                    <i />Stage <span className="stage-num">01</span> / 05
                  </figcaption>
                </div>
                <div className="how-rail" aria-hidden="true">
                  <span className="how-fill" />
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* Who we serve: sticky "CNG powers ___" with the word changing per card */}
        <section id="sectors" className="section afternoon" data-chapter="Who we serve">
          <div className="container sectors">
            <div className="sectors-sticky">
              <Label index="03" color={COLORS.solar}>Who we serve</Label>
              <p className="powers" aria-hidden="true">
                CNG powers <span className="nowrap"><span className="powers-word">{sectors[0].word}</span>.</span>
              </p>
              <p className="lead" data-reveal>One operator for the sites that can't afford to stop.</p>
            </div>
            <div className="sector-list">
              {sectors.map((s, i) => (
                <article key={s.title} className="card sector" data-word={s.word}>
                  <div className="kicker"><span className="sector-num">{String(i + 1).padStart(2, '0')}</span>CNG powers {s.word}.</div>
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
        <section id="company" className="section dusk" data-chapter="Why CNG">
          <div className="container">
            <Label index="04" color={COLORS.diesel} light>Why CNG</Label>
            <Heading text="Built for the hardest sites" light />
            <div className="reasons">
              {reasons.map((r, i) => (
                <div key={r.title} className="reason" style={{ '--c': [COLORS.diesel, COLORS.solar, COLORS.storage, COLORS.grid][i] } as CSSProperties} data-reveal>
                  <span className="reason-rule" />
                  <div className="reason-num">{String(i + 1).padStart(2, '0')}</div>
                  <h3 className="h3">{r.title}</h3>
                  <p className="body">{r.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footprint: hub-and-spoke, no place names */}
        <section id="footprint" className="section evening" data-chapter="Footprint">
          <div className="container split">
            <div className="split-left">
              <Label index="05" color={COLORS.storage} light>Our footprint</Label>
              <Heading text="A hub close to every site" light />
              <p className="lead on-dark" data-reveal>
                Fleet, spares and crews sit at our regional hub, within reach of every plant we run. We are expanding
                across West Africa and beyond.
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
              <figcaption className="fig-head">
                <span>Fig. 03</span>
                <span>Hub-and-spoke operating model</span>
              </figcaption>
              <div className="hub-art" dangerouslySetInnerHTML={{ __html: hubSvg }} />
            </figure>
          </div>
        </section>

        {/* Projects: photo-ready placeholders */}
        <section id="projects" className="section night" data-chapter="Projects">
          <div className="container">
            <div className="projects-head">
              <div>
                <Label index="06" color={COLORS.grid} light>Projects</Label>
                <Heading text="Proof in the field" light />
              </div>
              <a href="#projects" className="text-link big" data-reveal>View all projects →</a>
            </div>
            <div className="projects-grid">
              {projects.map(p => (
                <article key={p} className="project-card">
                  <div className="project-photo">
                    <span>[Project photo]</span>
                  </div>
                  <div className="project-body">
                    <div className="kicker small">{p} · [Country]</div>
                    <h3 className="h3">[Project name]</h3>
                    <div className="meta">[Client type] · [Year]</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="cta" data-chapter="Contact" style={{ '--cta-bg': `url(${render('night')})` } as CSSProperties}>
          <div className="container cta-row">
            <div className="cta-copy">
              <Label color={COLORS.solar} light>Contact</Label>
              <Heading text="What will CNG power next?" light />
              <p className="lead on-dark" data-reveal>Tell us about your site, tender or partnership.</p>
            </div>
            <div className="actions" data-reveal>
              <a href="mailto:info@cngpowers.com" className="btn btn-light">Email our team</a>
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
              <p>CNG powers progress.</p>
              {/* placeholder until the owner supplies the page: not a link yet */}
              <span className="text-link">[LinkedIn]</span>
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
              <a href="#footprint">Footprint</a>
              <a href="#projects">Projects</a>
              <a href="mailto:info@cngpowers.com?subject=Careers">Careers</a>
            </nav>
            <div className="footer-col">
              <div className="footer-title">Contact</div>
              <span>[Head office address]</span>
              <a href="mailto:info@cngpowers.com">info@cngpowers.com</a>
              <span>[Phone number]</span>
            </div>
          </div>
          <div className="footer-base">© 2026 CNG. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

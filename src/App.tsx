import { useRef, type ReactNode } from 'react';
import SplitText from './components/reactbits/SplitText';
import SpotlightCard from './components/reactbits/SpotlightCard';
import DotGrid from './components/reactbits/DotGrid';
import ScrollReveal from './components/reactbits/ScrollReveal';
import Magnet from './components/reactbits/Magnet';
import { Bolt, Check, Drop, Sun, Wrench } from './components/Icons';
import { diagramSvg } from './art/diagram';
import { storySvg } from './art/story';
import { hubSvg } from './art/hub';
import { conventionalSvg, hybridSvg, waterSvg } from './art/projects';
import { usePageMotion, useSmoothScroll } from './useMotion';

const ACCENT = '#0B63CE';

/** Section heading with the React Bits SplitText reveal. */
const Heading = ({ text, light = false }: { text: string; light?: boolean }) => (
  <SplitText
    text={text}
    tag="h2"
    className={`h2${light ? ' on-dark' : ''}`}
    splitType="words"
    effect="rise"
    mask
    delay={45}
    duration={0.9}
    textAlign="left"
    rootMargin="-60px"
  />
);

const Eyebrow = ({ children, light = false, index }: { children: ReactNode; light?: boolean; index?: string }) => (
  <div className={`eyebrow${light ? ' on-dark' : ''}`} data-reveal>
    {index && <span className="eyebrow-index">{index}</span>}
    {children}
  </div>
);

const services = [
  {
    icon: Bolt,
    title: 'Power rental',
    body: 'Containerized generator sets, synchronized into complete plants with transformers, switchgear and fuel storage. Delivered, installed and commissioned by CNG.',
    points: ['Prime and standby power', 'Utility and grid support', 'Fast mobilization from our hub'],
    wide: true
  },
  {
    icon: Wrench,
    title: 'Operations & maintenance',
    body: 'Our own crews run the plant and keep it available, with preventive maintenance and spares held close to your site.',
    points: ['Day-and-night operation', 'Spares and crews in-country', 'One point of accountability'],
    wide: true
  },
  {
    icon: Sun,
    title: 'Hybrid solar + storage',
    body: 'Solar and batteries alongside the gensets to cut fuel use and fuel-truck dependence, without giving up reliability.'
  },
  {
    icon: Drop,
    title: 'Water technology',
    body: 'Reverse osmosis, wastewater treatment and water-from-air systems for sites and critical public services.'
  }
];

const chapters = [
  { title: 'Arrive', body: 'Generators, spares and crews move from our Bamako hub to your site.' },
  { title: 'Connect', body: 'Units are synchronized, then tied in through transformers, switchgear and lines.' },
  { title: 'Operate', body: 'Our own crews run and maintain the plant, day and night.' },
  { title: 'Go hybrid', body: 'Solar and storage join the gensets to cut fuel use as the site grows.' },
  { title: 'Lights on', body: 'Your mine, plant or city keeps running, whatever the grid is doing.' }
];

const sectors = [
  {
    word: 'mines',
    title: 'Mining & industrial',
    body: 'Prime and backup power for remote mines and plants, with a clear path to hybrid as operations grow.',
    points: ['Off-grid prime power', 'Hybrid fuel savings', 'Site water & wastewater']
  },
  {
    word: 'cities',
    title: 'Utilities & governments',
    body: 'Emergency and medium-term capacity when demand outruns the grid, plus water systems for public services.',
    points: ['Fast-track capacity', 'Grid support', 'Municipal water systems']
  },
  {
    word: 'business',
    title: 'Businesses & critical services',
    body: 'Dependable power for banks, hotels, telecoms, factories and critical public services that cannot afford to go dark.',
    points: ['Dedicated plants', 'Backup and peak support', 'Full O&M included']
  },
  {
    word: 'growth',
    title: 'Investors & partners',
    body: 'An operating platform, already on the ground, built to grow into long-term hybrid assets.',
    points: ['Operating fleet and team', 'Hybrid transition', 'Room to expand']
  }
];

const reasons = [
  { title: 'Already there', body: 'Our fleet, spares and people are in-country. No waiting on imports, ports or convoys.' },
  { title: 'Proven under pressure', body: 'Our team has kept plants running through fuel shortages and grid crises.' },
  { title: 'Our own crews', body: 'We operate and maintain what we install. One team, one point of accountability.' },
  { title: 'Built to evolve', body: 'Start with gensets, add solar and storage when it makes sense. The plant grows with you.' }
];

const marquee = [
  'Power rental',
  'Operations & maintenance',
  'Hybrid solar + storage',
  'Water technology',
  'Mining & industrial',
  'Utility support',
  'Bamako hub'
];

const projects = [
  { art: conventionalSvg, tag: 'Power rental · [Country]', bg: '#12355A' },
  { art: hybridSvg, tag: 'Hybrid power · [Country]', bg: '#EAF1F9' },
  { art: waterSvg, tag: 'Water technology · [Country]', bg: '#E4F1F7' }
];

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  useSmoothScroll();
  usePageMotion(root);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="container header-row">
          <a href="#top" className="brand" aria-label="CNG home">
            <span className="brand-mark"><Bolt width={20} height={20} strokeWidth={2} /></span>
            <span className="brand-word">CNG</span>
          </a>
          <nav aria-label="Main" className="main-nav">
            <a href="#services">Services</a>
            <a href="#story">How it works</a>
            <a href="#sectors">Who we serve</a>
            <a href="#footprint">Footprint</a>
            <a href="#projects">Projects</a>
          </nav>
          <a href="#contact" className="btn btn-primary btn-sm">Contact us</a>
        </div>
      </header>

      <main id="main">
        {/* Hero: navy, interactive dot field, live plant schematic */}
        <section id="top" className="hero">
          <DotGrid
            className="hero-dots"
            dotSize={3}
            gap={22}
            baseColor="#1B4169"
            activeColor="#7FB2F0"
            proximity={150}
            strength={0.7}
            glow={0.6}
            fade={0.9}
            clickShock={false}
          />
          <div className="container hero-row">
            <div className="hero-copy">
              <div className="status hero-status">
                <span className="dot" /><span className="status-text">Bamako hub · operating</span>
              </div>
              <h1 className="hero-title">
                <span className="hero-line">CNG powers</span>
                <span className="hero-line rotator" aria-hidden="true">
                  <span className="rotator-word">progress.</span>
                  <span className="rotator-word">mines.</span>
                  <span className="rotator-word">cities.</span>
                  <span className="rotator-word">industry.</span>
                </span>
                <span className="sr-only">progress.</span>
              </h1>
              <p className="lead on-dark hero-sub">
                Containerized power plants, delivered, run and maintained by our own crews. Ready when the grid isn't.
              </p>
              <div className="actions hero-actions">
                <Magnet padding={60} magnetStrength={3}>
                  <a href="#contact" className="btn btn-primary">Request power</a>
                </Magnet>
                <a href="#story" className="btn btn-outline-light">See how it works</a>
              </div>
            </div>
            <div className="hero-visual">
              <div className="panel">
                <div className="panel-head">
                  <span>Plant schematic</span>
                  <span className="panel-live"><span className="dot" />live</span>
                </div>
                <div className="diagram" dangerouslySetInnerHTML={{ __html: diagramSvg }} />
                <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
              </div>
            </div>
          </div>
          <div className="scroll-cue" aria-hidden="true"><span /></div>
        </section>

        {/* Capability ticker, speed follows scroll velocity */}
        <div className="ticker" aria-label="What we do">
          <div className="ticker-track">
            {[0, 1].map(copy => (
              <div className="ticker-set" key={copy} aria-hidden={copy === 1}>
                {marquee.map(m => (
                  <span key={m} className="ticker-item">{m}<span className="ticker-sep">/</span></span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Statement: words light up as you scroll (React Bits ScrollReveal) */}
        <section className="statement">
          <div className="container">
            <ScrollReveal
              baseOpacity={0.12}
              enableBlur
              blurStrength={6}
              baseRotation={0}
              containerClassName="statement-text"
              wordAnimationEnd="bottom 55%"
            >
              We don't just rent generators. We run the plant: deliver it, connect it, operate it and keep it running, until your site is ready for what comes next.
            </ScrollReveal>
          </div>
        </section>

        {/* Stats (placeholders until real figures are supplied) */}
        <section className="stats" aria-label="At a glance">
          <div className="container stats-grid">
            {[
              ['[XX]+', 'Projects delivered'],
              ['[X]', 'Countries served'],
              ['[XX]+', 'Years of operating experience'],
              ['[XXX]', 'Engineers & field staff']
            ].map(([n, l]) => (
              <div key={l} className="stat" data-reveal>
                <span className="stat-rule" />
                <div className="stat-num">{n}</div>
                <div className="stat-label">{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Services bento */}
        <section id="services" className="section">
          <div className="container">
            <Eyebrow index="01">Services</Eyebrow>
            <Heading text="Power that arrives ready to run, and stays that way" />
            <p className="lead narrow" data-reveal>Rental and operations are our core. Hybrid and water extend what a site can do.</p>
            <div className="bento">
              {services.map(({ icon: Icon, title, body, points, wide }, i) => (
                <SpotlightCard
                  key={title}
                  theme="light"
                  spotlightColor={ACCENT}
                  intensity={0.5}
                  spotlightSize={320}
                  className={`service-card${wide ? ' wide' : ''}`}
                  data-reveal
                >
                  <div className="service-top">
                    <span className="icon-box"><Icon /></span>
                    <span className="service-index">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="h3">{title}</h3>
                  <p className="body">{body}</p>
                  {points && (
                    <ul className="checks">
                      {points.map(p => (
                        <li key={p}><Check width={18} height={18} />{p}</li>
                      ))}
                    </ul>
                  )}
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>

        {/* Site story: pinned, scroll-scrubbed build of a site (stacked on mobile) */}
        <section id="story" className="story">
          <div className="story-pin">
            <div className="story-art" dangerouslySetInnerHTML={{ __html: storySvg }} />
            <div className="story-ui">
              <div className="story-head">
                <Eyebrow light index="02">How it works</Eyebrow>
                <h2 className="h2 on-dark story-title">From empty site to lights on</h2>
              </div>
              <ol className="story-chapters">
                {chapters.map((c, i) => (
                  <li key={c.title} className="chapter">
                    <span className="chapter-num">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="h3">{c.title}</h3>
                      <p className="body">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="story-rail" aria-hidden="true">
                <span className="story-fill" />
                {chapters.map(c => <span key={c.title} className="story-tick">{c.title}</span>)}
              </div>
            </div>
          </div>
        </section>

        {/* Who we serve: sticky "CNG powers ___" with the word swapping per card */}
        <section id="sectors" className="section alt">
          <div className="container sectors">
            <div className="sectors-sticky">
              <Eyebrow index="03">Who we serve</Eyebrow>
              <p className="powers" aria-hidden="true">
                CNG powers <span className="powers-word">{sectors[0].word}</span><span className="powers-dot">.</span>
              </p>
              <p className="lead" data-reveal>One operator for the sites that can't afford to stop.</p>
            </div>
            <div className="sector-list">
              {sectors.map(s => (
                <article key={s.title} className="card sector" data-word={s.word}>
                  <div className="kicker">CNG powers {s.word}.</div>
                  <h3 className="h3">{s.title}</h3>
                  <p className="body">{s.body}</p>
                  <ul className="checks">
                    {s.points.map(p => (
                      <li key={p}><Check width={18} height={18} />{p}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Why CNG */}
        <section id="company" className="section">
          <div className="container">
            <Eyebrow index="04">Why CNG</Eyebrow>
            <Heading text="Built for the hardest sites" />
            <div className="reasons">
              {reasons.map((r, i) => (
                <div key={r.title} className="reason" data-reveal>
                  <span className="reason-rule" />
                  <div className="reason-num">{String(i + 1).padStart(2, '0')}</div>
                  <h3 className="h3">{r.title}</h3>
                  <p className="body">{r.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footprint */}
        <section id="footprint" className="section alt">
          <div className="container split center">
            <div className="split-left">
              <Eyebrow index="05">Our footprint</Eyebrow>
              <Heading text="Rooted in Mali. Ready to travel." />
              <p className="lead" data-reveal>
                Our hub-and-spoke model keeps equipment, spares and crews close to every site. We operate from an
                established base in Mali and are expanding across West Africa and beyond.
              </p>
              <div className="markets">
                {[
                  ['Mali', 'Power & water operations', 'Operating', 'chip-green'],
                  ['[Next market]', '[Project type]', 'In development', 'chip-blue'],
                  ['[Next market]', '[Project type]', 'Pipeline', 'chip-gray']
                ].map(([name, sub, status, cls], i) => (
                  <div key={i} className="market" data-reveal>
                    <div>
                      <div className="market-name">{name}</div>
                      <div className="market-sub">{sub}</div>
                    </div>
                    <span className={`chip ${cls}`}>{status}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="hub-art" dangerouslySetInnerHTML={{ __html: hubSvg }} />
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="section">
          <div className="container">
            <div className="projects-head">
              <div>
                <Eyebrow index="06">Projects</Eyebrow>
                <Heading text="Proof in the field" />
              </div>
              <a href="#projects" className="text-link big" data-reveal>View all projects →</a>
            </div>
            <div className="grid-3 projects-grid">
              {projects.map(p => (
                <article key={p.tag} className="project-card">
                  <div className="project-art" style={{ background: p.bg }} dangerouslySetInnerHTML={{ __html: p.art }} />
                  <div className="project-body">
                    <div className="kicker small">{p.tag}</div>
                    <h3 className="h3">[Project name]</h3>
                    <div className="meta">[Client type] · [Year]</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="cta">
          <DotGrid className="cta-dots" dotSize={3} gap={24} baseColor="#173A60" activeColor="#7FB2F0" proximity={140} strength={0.6} fade={0.8} clickShock={false} intro={false} />
          <div className="container cta-row">
            <div className="cta-copy">
              <Heading text="What will CNG power next?" light />
              <p className="lead on-dark" data-reveal>Talk to our team about your site, tender or partnership.</p>
            </div>
            <div className="actions" data-reveal>
              <Magnet padding={60} magnetStrength={3}>
                <a href="mailto:info@cngpowers.com" className="btn btn-light">Contact our team</a>
              </Magnet>
              <a href="mailto:info@cngpowers.com?subject=Investor%20relations" className="btn btn-outline-light">Investor relations</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="brand-word">CNG</div>
              <p>CNG powers progress.</p>
              <a href="#top" className="text-link">[LinkedIn]</a>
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
              <a href="#contact">Careers</a>
            </nav>
            <div className="footer-col">
              <div className="footer-title">Contact</div>
              <span>[Head office address], Bamako, Mali</span>
              <a href="mailto:info@cngpowers.com">info@cngpowers.com</a>
              <span>[+223 XX XX XX XX]</span>
            </div>
          </div>
          <div className="footer-base">© 2026 CNG. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

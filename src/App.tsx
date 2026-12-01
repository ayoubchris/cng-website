import { useRef, type ReactNode } from 'react';
import SplitText from './components/reactbits/SplitText';
import SpotlightCard from './components/reactbits/SpotlightCard';
import { Bolt, Check, Drop, Factory, Genset, Pylon, Sliders, Sun, Wrench } from './components/Icons';
import { heroSvg } from './art/hero';
import { hubSvg } from './art/hub';
import { conventionalSvg, hybridSvg, waterSvg } from './art/projects';
import { usePageMotion, useSmoothScroll } from './useMotion';

const ACCENT = '#0B63CE';

/** Section heading with the React Bits SplitText reveal. */
const Heading = ({ text, light = false, as = 'h2' }: { text: string; light?: boolean; as?: 'h2' | 'h3' }) => (
  <SplitText
    text={text}
    tag={as}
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

const Eyebrow = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <div className={`eyebrow${light ? ' on-dark' : ''}`} data-reveal>
    {children}
  </div>
);

const solutions = [
  { icon: Bolt, title: 'Conventional power', body: 'Rapidly deployed thermal generation, from temporary rental fleets to long-term independent power plants.' },
  { icon: Sun, title: 'Hybrid, solar & storage', body: 'Solar, batteries and smart controls integrated with generators to cut fuel costs and emissions without sacrificing reliability.' },
  { icon: Drop, title: 'Water technology', body: 'Reverse osmosis, wastewater treatment and water-from-air systems for communities and sites with limited infrastructure.' },
  { icon: Wrench, title: 'Operations & maintenance', body: 'Full lifecycle service — design, installation, operation and maintenance — delivered by local field teams.' }
];

const onsite = [
  { icon: Drop, title: 'Fuel & sun', body: 'Diesel and solar feed the plant, backed by on-site fuel storage.' },
  { icon: Genset, title: 'Generation', body: 'Containerized gensets and hybrid systems produce power right where it’s needed.' },
  { icon: Sliders, title: 'Control', body: 'Synchronized switchgear and smart controls balance load and keep every unit efficient.' },
  { icon: Pylon, title: 'Distribution', body: 'Transformers and lines deliver power across your site or into the grid.' },
  { icon: Factory, title: 'Your operation', body: 'Mines, cities and industry run on reliable power, day and night.' }
];

const sectors = [
  {
    kicker: 'CNG powers cities.',
    title: 'Utilities & governments',
    body: 'Emergency and long-term capacity, independent power projects and water infrastructure for national utilities and public agencies.',
    points: ['Fast-track capacity', 'Independent power projects', 'Municipal water systems']
  },
  {
    kicker: 'CNG powers mines.',
    title: 'Mining & industrial',
    body: 'Reliable off-grid and hybrid power for mines, plants and construction sites in the most demanding environments.',
    points: ['Off-grid prime power', 'Hybrid fuel savings', 'Site water & wastewater']
  },
  {
    kicker: 'CNG powers growth.',
    title: 'Investors & development partners',
    body: 'A growing portfolio of energy and water assets, with a clear pipeline for expansion.',
    points: ['Infrastructure-grade assets', 'Multi-country pipeline', 'Hybrid & renewable transition']
  }
];

const work = [
  { title: 'Assess & design', body: 'Load studies, site surveys and the right technology mix for each project.' },
  { title: 'Deploy', body: 'Mobilize equipment and crews quickly through our regional hub network.' },
  { title: 'Operate & maintain', body: 'Keep plants available with local field teams and preventive maintenance.' },
  { title: 'Evolve', body: 'Add solar, storage and efficiency upgrades as sites grow and fuel costs change.' }
];

const projects = [
  { art: conventionalSvg, tag: 'Conventional power · [Country]', bg: '#12355A' },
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
            <a href="#solutions">Solutions</a>
            <a href="#onsite">On-site power</a>
            <a href="#sectors">Who we serve</a>
            <a href="#projects">Projects</a>
            <a href="#footprint">Footprint</a>
          </nav>
          <a href="#contact" className="btn btn-primary btn-sm">Contact us</a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="hero">
          <div className="container hero-row">
            <div className="hero-copy">
              <div className="pill hero-eyebrow">Power &amp; water infrastructure</div>
              <h1 className="hero-title">
                CNG <span className="accent">powers</span> progress.
              </h1>
              <p className="lead hero-sub">
                Reliable power and clean water for national grids, industry and the most remote sites. We develop, build
                and operate conventional, hybrid and renewable plants and water systems.
              </p>
              <div className="actions hero-actions">
                <a href="#solutions" className="btn btn-primary">Explore our solutions</a>
                <a href="#contact" className="btn btn-ghost">Partner with us</a>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-art" dangerouslySetInnerHTML={{ __html: heroSvg }} />
              <div className="hero-chip"><span className="dot" />On-site power, ready to run</div>
            </div>
          </div>
        </section>

        {/* Stats */}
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

        {/* Solutions */}
        <section id="solutions" className="section">
          <div className="container">
            <Eyebrow>Solutions</Eyebrow>
            <Heading text="One partner from the first megawatt to full operation" />
            <p className="lead narrow" data-reveal>Integrated power and water solutions, engineered for on-grid and off-grid operations.</p>
            <div className="grid-4">
              {solutions.map(({ icon: Icon, title, body }) => (
                <SpotlightCard
                  key={title}
                  theme="light"
                  spotlightColor={ACCENT}
                  intensity={0.5}
                  spotlightSize={260}
                  className="solution-card"
                  data-reveal
                >
                  <span className="icon-box"><Icon /></span>
                  <h3 className="h3">{title}</h3>
                  <p className="body">{body}</p>
                  <a href="#contact" className="text-link">Learn more →</a>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>

        {/* On-site power (pinned on desktop) */}
        <section id="onsite" className="onsite">
          <div className="container onsite-inner">
            <Eyebrow light>On-site power</Eyebrow>
            <Heading text="From fuel to finished power, right on your site" light />
            <p className="lead on-dark narrow" data-reveal>We engineer every link in the chain, so your operation runs without waiting on the grid.</p>
            <div className="onsite-track" aria-hidden="true"><span className="onsite-fill" /></div>
            <ol className="onsite-steps">
              {onsite.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="onsite-step">
                  <span className="onsite-icon"><Icon /></span>
                  <span className="onsite-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="h3 on-dark">{title}</h3>
                  <p className="body on-dark-muted">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Who we serve */}
        <section id="sectors" className="section alt">
          <div className="container">
            <Eyebrow>Who we serve</Eyebrow>
            <Heading text="Partners across the energy value chain" />
            <div className="grid-3">
              {sectors.map(s => (
                <article key={s.title} className="card" data-reveal>
                  <div className="kicker">{s.kicker}</div>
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

        {/* How we work */}
        <section id="company" className="section">
          <div className="container split">
            <div className="split-left">
              <Eyebrow>How we work</Eyebrow>
              <Heading text="Engineered for the hardest sites" />
              <p className="lead" data-reveal>
                Our hub-and-spoke model keeps equipment, spares and expert teams close to where they’re needed — so we
                deploy fast in remote locations, complex terrain and high-demand environments.
              </p>
            </div>
            <div className="work-steps">
              {work.map((w, i) => (
                <div key={w.title} className="work-step" data-reveal>
                  <span className="work-rule" />
                  <div className="work-num">{String(i + 1).padStart(2, '0')}</div>
                  <h3 className="h3">{w.title}</h3>
                  <p className="body">{w.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footprint */}
        <section id="footprint" className="section alt">
          <div className="container split center">
            <div className="split-left">
              <Eyebrow>Our footprint</Eyebrow>
              <Heading text="Rooted in Mali. Built for a continent." />
              <p className="lead" data-reveal>We operate from an established base in Mali and are expanding across West Africa and beyond.</p>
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
                <Eyebrow>Projects</Eyebrow>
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
          <div className="container cta-row">
            <div className="cta-copy">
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
              <div className="brand-word">CNG</div>
              <p>CNG powers progress.</p>
              <a href="#top" className="text-link">LinkedIn</a>
            </div>
            <nav aria-label="Solutions" className="footer-col">
              <div className="footer-title">Solutions</div>
              {solutions.map(s => (
                <a key={s.title} href="#solutions">{s.title}</a>
              ))}
            </nav>
            <nav aria-label="Company" className="footer-col">
              <div className="footer-title">Company</div>
              <a href="#company">About us</a>
              <a href="#company">Leadership</a>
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

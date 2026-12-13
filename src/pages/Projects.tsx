import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ContactBand, Footer, Header, Heading, Label } from '../components/Chrome';
import { ProjectArt } from '../components/ProjectArt';
import { CAT_COLOR, ProjectCard, type ProjectCat } from '../components/ProjectCard';
import { COLORS } from '../hero3d/state';
import { usePageMotion, useSmoothScroll } from '../useMotion';
import { t } from '../i18n';
import { render, renderSet } from '../site';

/**
 * Projects page (/projects/, /fr/projects/): one case study told as challenge, what we did and result,
 * then the selected projects with a filter by type. Every drawing is original (src/components/ProjectArt.tsx).
 * Clients and countries are not named, and no MW or generation figures appear. Copy: t.projects in src/i18n.ts.
 */
const copy = t.projects;
type Filter = 'all' | ProjectCat;
const FILTERS: Filter[] = ['all', 'power', 'hybrid', 'water'];

export default function Projects() {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>('all');
  useSmoothScroll();
  usePageMotion(root);

  // cards change height when a filter hides some: re-measure the scroll triggers below
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [filter]);

  const f = copy.featured;
  const shown = copy.items.filter(p => filter === 'all' || p.cat === filter);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header />

      <main id="main">
        <section className="page-hero" data-dark>
          <img className="page-hero-img" src={render('stage-3')} srcSet={renderSet('stage-3', 1800)} sizes="100vw" alt="" fetchPriority="high" width={1800} height={1125} />
          <div className="page-hero-shade" aria-hidden="true" />
          <div className="container page-hero-inner">
            <div className="label on-dark hero-label page-hero-label">{copy.label}</div>
            <Heading text={copy.title} tag="h1" light className="page-title" />
            <p className="lead on-dark page-hero-lead" data-reveal>{copy.lead}</p>
          </div>
        </section>

        {/* Case study: challenge, what we did, result, with the site drawn in as you arrive */}
        <section className="section case" aria-labelledby="case-title">
          <div className="container">
            <div className="case-grid">
              <figure className="case-art">
                <ProjectArt kind="mountain" title={f.artAlt} />
              </figure>
              <div className="case-copy">
                <Label color={COLORS.diesel}>{copy.featuredLabel}</Label>
                <div className="project-sector" style={{ '--c': COLORS.diesel } as CSSProperties} data-reveal><i />{f.sector}</div>
                <h2 id="case-title" className="h2 case-title" data-reveal>{f.title}</h2>
                <ol className="case-steps">
                  {f.blocks.map((b, i) => (
                    <li key={b.h} data-reveal>
                      <span className="case-num">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <h3 className="case-h">{b.h}</h3>
                        <p className="body">{b.p}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <dl className="case-facts">
              {f.facts.map((x, i) => (
                <div key={x.k} className="case-fact" style={{ '--c': [COLORS.diesel, COLORS.grid, COLORS.solar, COLORS.storage][i] } as CSSProperties} data-reveal>
                  <dt>{x.v}</dt>
                  <dd>{x.k}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Selected projects, filtered by type */}
        <section className="section project-list">
          <div className="container">
            <div className="project-head">
              <div>
                <Label color={COLORS.grid}>{copy.listLabel}</Label>
                <Heading text={copy.listHeading} />
              </div>
              <div className="project-filters" role="group" aria-label={copy.filtersLabel} data-reveal>
                {FILTERS.map(key => (
                  <button
                    key={key}
                    type="button"
                    className="project-filter"
                    aria-pressed={filter === key}
                    style={{ '--c': key === 'all' ? 'var(--navy)' : CAT_COLOR[key] } as CSSProperties}
                    onClick={() => setFilter(key)}
                  >
                    {key !== 'all' && <i />}
                    {copy.filters[key]}
                    <span className="project-count">{key === 'all' ? copy.items.length : copy.items.filter(p => p.cat === key).length}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="project-grid" aria-live="polite">
              {shown.map(p => <ProjectCard key={`${p.id}-${filter}`} p={p} />)}
            </div>
            <p className="project-note" data-reveal>{copy.note}</p>
          </div>
        </section>

        <ContactBand heading={copy.ctaHeading} lead={copy.ctaLead} />
      </main>

      <Footer />
    </div>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import SplitText from './reactbits/SplitText';
import { Logo } from './Logo';
import { Arrow } from './Icons';
import { t } from '../i18n';
import { EMAIL, href, page } from '../site';

/** Section heading with the React Bits SplitText reveal (masked rise, once). */
export const Heading = ({ text, light = false, tag = 'h2', className = '' }: { text: string; light?: boolean; tag?: 'h1' | 'h2'; className?: string }) => (
  <SplitText
    text={text}
    tag={tag}
    className={`h2${light ? ' on-dark' : ''}${className ? ` ${className}` : ''}`}
    splitType="words"
    effect="rise"
    mask
    delay={35}
    duration={0.9}
    textAlign="left"
    rootMargin="-60px"
  />
);

/** Section eyebrow: an energy-colour dot and a sentence-case label. */
export const Label = ({ children, light = false, color }: { children: ReactNode; light?: boolean; color?: string }) => (
  <div className={`label${light ? ' on-dark' : ''}`} data-reveal>
    <i className="label-dot" style={color ? { background: color } : undefined} />
    {children}
  </div>
);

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

type NavLink = { to: string; text: string; current?: boolean };

/** Services and Projects are pages of their own; the rest are sections of the home page. */
const navLinks: NavLink[] = [
  { to: href.services, text: t.nav.services, current: page === 'services' },
  { to: href.projects, text: t.nav.projects, current: page === 'projects' },
  { to: href.section('how'), text: t.nav.how },
  { to: href.section('sectors'), text: t.nav.sectors },
  { to: href.section('company'), text: t.nav.company },
  { to: href.section('footprint'), text: t.nav.footprint }
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="container header-row">
        <a href={page === 'home' ? '#top' : href.home} className="brand" aria-label={t.home}>
          <Logo />
        </a>
        <nav aria-label={t.navMain} className="main-nav">
          {navLinks.map(l => (
            <a key={l.to} href={l.to} className={l.current ? 'is-current' : undefined} aria-current={l.current ? 'page' : undefined}>{l.text}</a>
          ))}
        </nav>
        <div className="header-actions">
          <LangSwitch className="lang-switch" />
          <a href={href.contact} className="btn btn-primary btn-sm" aria-current={page === 'contact' ? 'page' : undefined}>{t.contactUs}</a>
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
          {navLinks.map(l => (
            <a key={l.to} href={l.to} onClick={closeMenu} aria-current={l.current ? 'page' : undefined}>{l.text}</a>
          ))}
          <LangSwitch className="mobile-lang" full onClick={closeMenu} />
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-dark>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo title="CNG" />
            <p>{t.footerLine}</p>
          </div>
          <nav aria-label={t.nav.services} className="footer-col">
            <div className="footer-title">{t.nav.services}</div>
            {t.services.map((s, i) => (
              <a key={s.title} href={`${href.services}#${SERVICE_IDS[i]}`}>{s.title}</a>
            ))}
          </nav>
          <nav aria-label={t.footerCompany} className="footer-col">
            <div className="footer-title">{t.footerCompany}</div>
            <a href={href.section('company')}>{t.nav.company}</a>
            <a href={href.projects}>{t.nav.projects}</a>
            <a href={href.section('how')}>{t.nav.how}</a>
            <a href={href.section('sectors')}>{t.nav.sectors}</a>
            <a href={href.section('footprint')}>{t.nav.footprint}</a>
          </nav>
          <div className="footer-col">
            <div className="footer-title">{t.contactLabel}</div>
            <a href={href.contact}>{t.contactUs}</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={href.contactAbout('investors')}>{t.investors}</a>
          </div>
        </div>
        <div className="footer-base">
          <span>{t.rights}</span>
          <span className="footer-tag">{t.heroTagline}</span>
        </div>
      </div>
    </footer>
  );
}

/** Anchor ids of the four services on the Services page, in the order of t.services. */
export const SERVICE_IDS = ['power-rental', 'operations', 'hybrid', 'water'];

/** The closing contact band, shared by every page. */
export function ContactBand({ heading, lead, color }: { heading: string; lead: string; color?: string }) {
  return (
    <section id="contact" className="cta" data-dark>
      <div className="container cta-row">
        <div className="cta-copy">
          <Label color={color ?? 'var(--solar)'} light>{t.contactLabel}</Label>
          <Heading text={heading} light />
          <p className="lead on-dark" data-reveal>{lead}</p>
        </div>
        <div className="actions" data-reveal>
          <a href={href.contact} className="btn btn-signal">{t.contactTeam}<Arrow className="btn-arrow" /></a>
          <a href={href.contactAbout('investors')} className="btn btn-outline-light">{t.investors}</a>
        </div>
      </div>
    </section>
  );
}

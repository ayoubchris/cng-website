/**
 * Which page this is, and how to link between pages and languages.
 *
 * Every HTML entry sets <html lang> and data-page. English pages sit at /, /services/, /contact/;
 * French ones one folder down at /fr/, /fr/services/, /fr/contact/. All links stay relative (base './'),
 * so the build works on any host or sub-path.
 */
export type Lang = 'en' | 'fr';
export type Page = 'home' | 'services' | 'contact';

const html = document.documentElement;
export const lang: Lang = html.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
const raw = html.dataset.page;
export const page: Page = raw === 'services' || raw === 'contact' ? raw : 'home';

/** Relative path from this page up to the site root (where media/, renders/ and the favicons live). */
export const assetRoot = (lang === 'fr' ? '../' : '') + (page === 'home' ? '' : '../');

/** Relative path from this page to its own language's home page. */
const langRoot = page === 'home' ? './' : '../';

export const href = {
  home: langRoot,
  services: `${langRoot}services/`,
  contact: `${langRoot}contact/`,
  /** a section of the home page: a plain anchor on the home page itself */
  section: (id: string) => (page === 'home' ? `#${id}` : `${langRoot}#${id}`),
  /** the contact page with a topic already chosen */
  contactAbout: (topic: string) => `${langRoot}contact/?topic=${topic}`,
  /** the same page in the other language */
  otherLang: assetRoot + (lang === 'en' ? 'fr/' : '') + (page === 'home' ? '' : `${page}/`)
};

export const EMAIL = 'info@cngpowers.com';

/** Bump when renders or the hero film are re-rendered, so browsers fetch the new files instead of cached ones. */
export const ASSET_V = '3';

/** Same, for the three day films behind "Built to evolve" (public/media/day/). */
export const DAY_V = '1';

/** Renders of the 3D models (public/renders/). */
export const render = (name: string) => `${assetRoot}renders/${name}.webp?v=${ASSET_V}`;
/** Phones and 1x screens take the 960px copy (scripts/render-960.py); larger screens the full render. */
export const renderSet = (name: string, full: number) => `${render(`${name}-960`)} 960w, ${render(name)} ${full}w`;

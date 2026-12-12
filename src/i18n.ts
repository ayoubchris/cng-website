/**
 * Site copy in English and French. The page's own <html lang> picks the language:
 * index.html is English, fr/index.html is French (served at /fr/).
 *
 * French is written for francophone clients and public bodies, not translated word for word.
 * The same content rules hold in both languages (see CLAUDE.md): no figures, no place names,
 * Africa named once, in Footprint.
 */
export type Lang = 'en' | 'fr';

export const lang: Lang = document.documentElement.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';

/** The French page lives one folder down (/fr/), so its relative asset paths step back up. */
export const assetRoot = lang === 'fr' ? '../' : '';

// French typography: a no-break space before : ; ? !
const N = ' ';

const en = {
  skip: 'Skip to content',
  home: 'CNG home',
  navMain: 'Main',
  navMobile: 'Mobile',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  contactUs: 'Contact us',
  // link to the other language
  other: { href: 'fr/', code: 'FR', name: 'Français', label: 'FR, version française', lang: 'fr' },
  nav: { services: 'Services', how: 'How it works', sectors: 'Who we serve', company: 'Why CNG', footprint: 'Footprint' },

  heroLabel: 'Power & water infrastructure',
  heroLead: 'CNG powers',
  heroTagline: 'CNG powers progress.',
  // "CNG powers ___." The first word is the tagline and the one it settles back on.
  heroWords: ['progress', 'cities', 'mines', 'business', 'industry'],
  heroSub: "Containerized power plants, delivered, run and maintained by our own crews. Ready when the grid isn't.",
  requestPower: 'Request power',
  whatWeDo: 'What we do',

  statement:
    "We don't just rent generators. We run the plant: deliver it, connect it, operate it and keep it running, until your site is ready for what comes next.",

  servicesHeading: 'Power that arrives ready to run, and stays that way',
  servicesLead: 'Rental and operations are our core. Hybrid and water extend what a site can do.',
  services: [
    {
      title: 'Power rental',
      alt: 'A row of containerized generator sets at sunrise, cabled to the plant bus',
      body: 'Containerized generator sets, synchronized into complete plants with transformers, switchgear and fuel storage. Delivered, installed and commissioned by CNG.',
      points: ['Prime and standby power', 'Utility and grid support', 'Fast mobilization from our hub']
    },
    {
      title: 'Operations & maintenance',
      alt: 'Generator sets running at night under the site floodlights',
      body: 'Our own crews run the plant and keep it available, with preventive maintenance and spares held close to your site.',
      points: ['Day-and-night operation', 'Spares and crews on call', 'One point of accountability']
    },
    {
      title: 'Hybrid solar + storage',
      alt: 'Battery storage containers beside a solar field',
      body: 'Solar and batteries alongside the gensets to cut fuel use and fuel-truck dependence, without giving up reliability.',
      points: ['Added to existing plants', 'Lower fuel consumption', 'Controls that balance every source']
    },
    {
      title: 'Water technology',
      alt: 'A containerized water treatment plant and storage tanks beyond a solar field',
      body: 'Reverse osmosis, wastewater treatment and water-from-air systems for sites and critical public services.',
      points: ['Treatment for remote sites', 'Wastewater systems', 'Supply for public services']
    }
  ],

  howTitle: 'From survey to a plant that runs',
  stageAlt: (n: number, title: string, body: string) => `Stage ${n}, ${title}: ${body}`,
  stageOf: ['Stage', 'of 5'],
  chapters: [
    { title: 'Survey', body: 'Load study and site survey: where the plant goes, what it must carry and how it ties in.' },
    { title: 'Deploy', body: 'Generator sets and fuel storage arrive from our regional hub and are set on prepared pads.' },
    { title: 'Connect', body: 'Units are synchronized, then tied in through switchgear, transformers and lines.' },
    { title: 'Operate', body: 'Our own crews run and maintain the plant, day and night, with spares close at hand.' },
    { title: 'Evolve', body: 'Solar and storage are added beside the gensets to cut fuel use as the site grows.' }
  ],

  sectorsLead: 'One operator for the sites that can\'t afford to stop.',
  sectors: [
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
  ],

  companyHeading: 'Built for the hardest sites',
  reasons: [
    { title: 'Already there', body: 'Our fleet, spares and people are already in place. No waiting on imports, ports or convoys.' },
    { title: 'Proven under pressure', body: 'Our team has kept plants running through fuel shortages and grid crises.' },
    { title: 'Our own crews', body: 'We operate and maintain what we install. One team, one point of accountability.' },
    { title: 'Built to evolve', body: 'Start with gensets, add solar and storage when it makes sense. The plant grows with you.' }
  ],

  footprintLabel: 'Our footprint',
  footprintHeading: 'A hub close to every site',
  footprintLead:
    'Our hub-and-spoke model keeps equipment, spares and crews within reach of every plant we run. We are expanding across West Africa and beyond.',
  hubFacts: [
    ['Fleet', 'Generator sets, transformers and fuel storage held ready at the hub.'],
    ['Spares', 'Critical parts stocked at the hub, close to every site.'],
    ['Crews', 'Field teams mobilized from one base and kept on call.']
  ] as [string, string][],
  hubCaption: 'Hub-and-spoke operating model',
  hub: {
    aria: 'Hub-and-spoke plan: one regional hub keeping equipment, spares and crews close to every site it serves',
    hub: 'Regional hub',
    labels: ['Mining', 'Utilities', 'Water', 'Industry', 'Hybrid']
  },

  nightLabel: 'Day and night operation',
  nightAlt: 'A CNG plant running at night under its floodlights',
  nightText: 'Day and night, our own crews keep the plant running.',

  contactLabel: 'Contact',
  contactHeading: 'What will CNG power next?',
  contactLead: 'Talk to our team about your site, tender or partnership.',
  contactTeam: 'Contact our team',
  investors: 'Investor relations',
  investorsSubject: 'Investor relations',

  footerLine: 'Power and water infrastructure, delivered and operated by our own crews.',
  footerCompany: 'Company',
  rights: '© 2026 CNG. All rights reserved.'
};

export type Copy = typeof en;

const fr: Copy = {
  skip: 'Aller au contenu',
  home: 'Accueil CNG',
  navMain: 'Principal',
  navMobile: 'Mobile',
  menuOpen: 'Ouvrir le menu',
  menuClose: 'Fermer le menu',
  contactUs: 'Nous contacter',
  other: { href: '../', code: 'EN', name: 'English', label: 'EN, English version', lang: 'en' },
  nav: { services: 'Services', how: 'Notre méthode', sectors: 'Nos clients', company: 'Pourquoi CNG', footprint: 'Implantation' },

  heroLabel: "Infrastructures d’énergie et d’eau",
  heroLead: 'CNG alimente',
  heroTagline: 'CNG alimente le progrès.',
  heroWords: ['le progrès', 'les villes', 'les mines', 'les usines', "l’industrie"],
  heroSub:
    'Des centrales électriques conteneurisées, livrées, exploitées et entretenues par nos propres équipes. Prêtes quand le réseau fait défaut.',
  requestPower: 'Demander un devis',
  whatWeDo: 'Nos activités',

  statement: `Nous ne nous contentons pas de louer des groupes électrogènes. Nous prenons en charge la centrale${N}: nous la livrons, la raccordons, l’exploitons et la maintenons en service, jusqu’à ce que votre site soit prêt pour la suite.`,

  servicesHeading: 'Une énergie livrée prête à fonctionner, et qui le reste',
  servicesLead: "La location et l’exploitation sont notre cœur de métier. L’hybride et l’eau élargissent ce qu’un site peut accomplir.",
  services: [
    {
      title: "Location d’énergie",
      alt: 'Une rangée de groupes électrogènes conteneurisés au lever du soleil, raccordés au jeu de barres de la centrale',
      body: "Des groupes électrogènes conteneurisés, synchronisés en centrales complètes avec transformateurs, appareillage de commutation et stockage de carburant. Livrées, installées et mises en service par CNG.",
      points: ['Production principale et secours', 'Appui aux réseaux électriques', 'Mobilisation rapide depuis notre base']
    },
    {
      title: 'Exploitation et maintenance',
      alt: 'Des groupes électrogènes en marche la nuit sous les projecteurs du site',
      body: 'Nos propres équipes exploitent la centrale et en assurent la disponibilité, avec une maintenance préventive et des pièces de rechange stockées au plus près de votre site.',
      points: ['Exploitation jour et nuit', "Pièces et équipes d’astreinte", 'Un seul interlocuteur responsable']
    },
    {
      title: 'Hybride solaire et stockage',
      alt: "Des conteneurs de stockage par batteries à côté d’un champ solaire",
      body: 'Du solaire et des batteries aux côtés des groupes électrogènes, pour réduire la consommation de carburant et la dépendance aux camions-citernes, sans rien céder sur la fiabilité.',
      points: ['Ajouté aux centrales existantes', 'Moins de carburant consommé', 'Un pilotage qui équilibre chaque source']
    },
    {
      title: "Technologies de l’eau",
      alt: "Une station de traitement d’eau conteneurisée et des réservoirs de stockage derrière un champ solaire",
      body: "Osmose inverse, traitement des eaux usées et production d’eau à partir de l’air, pour les sites et les services publics essentiels.",
      points: ['Traitement pour sites isolés', "Systèmes d’eaux usées", 'Approvisionnement des services publics']
    }
  ],

  howTitle: "De l’étude à une centrale en service",
  stageAlt: (n, title, body) => `Étape ${n}, ${title}${N}: ${body}`,
  stageOf: ['Étape', 'sur 5'],
  chapters: [
    { title: 'Étude', body: `Étude de charge et visite du site${N}: où implanter la centrale, ce qu’elle doit alimenter et comment la raccorder.` },
    { title: 'Déploiement', body: 'Les groupes électrogènes et le stockage de carburant arrivent de notre base régionale et sont posés sur des dalles préparées.' },
    { title: 'Raccordement', body: "Les groupes sont synchronisés, puis raccordés par l’appareillage de commutation, les transformateurs et les lignes." },
    { title: 'Exploitation', body: 'Nos propres équipes exploitent et entretiennent la centrale, jour et nuit, avec les pièces de rechange à portée de main.' },
    { title: 'Évolution', body: "Le solaire et le stockage s’ajoutent aux groupes électrogènes pour réduire la consommation de carburant à mesure que le site se développe." }
  ],

  sectorsLead: "Un seul opérateur pour les sites qui ne peuvent pas se permettre de s’arrêter.",
  sectors: [
    {
      word: 'les mines',
      title: 'Mines et industrie',
      body: "Énergie principale et de secours pour les mines et les usines isolées, avec une voie claire vers l’hybride à mesure que l’activité se développe.",
      points: ['Production hors réseau', "Économies de carburant grâce à l’hybride", 'Eau et eaux usées sur site']
    },
    {
      word: 'les villes',
      title: "Sociétés d’électricité et pouvoirs publics",
      body: "Capacité d’urgence et à moyen terme quand la demande dépasse le réseau, ainsi que des systèmes d’eau pour les services publics.",
      points: ['Capacité déployée en urgence', 'Appui au réseau', "Systèmes d’eau municipaux"]
    },
    {
      word: 'les entreprises',
      title: 'Entreprises et services essentiels',
      body: 'Une énergie fiable pour les banques, les hôtels, les opérateurs télécoms, les usines et les services publics essentiels qui ne peuvent pas se permettre une coupure.',
      points: ['Centrales dédiées', 'Secours et appoint en pointe', 'Exploitation et maintenance incluses']
    },
    {
      word: 'la croissance',
      title: 'Investisseurs et partenaires',
      body: 'Une plateforme en exploitation, déjà présente sur le terrain, conçue pour évoluer vers des actifs hybrides de long terme.',
      points: ['Parc et équipes en activité', "Transition vers l’hybride", 'Potentiel de croissance']
    }
  ],

  companyHeading: 'Conçus pour les sites les plus exigeants',
  reasons: [
    { title: 'Déjà sur place', body: "Notre parc, nos pièces de rechange et nos équipes sont déjà en place. Aucune attente liée aux importations, aux ports ou aux convois." },
    { title: 'Éprouvés sous pression', body: 'Notre équipe a maintenu des centrales en service à travers des pénuries de carburant et des crises du réseau.' },
    { title: 'Nos propres équipes', body: 'Nous exploitons et entretenons ce que nous installons. Une seule équipe, un seul interlocuteur responsable.' },
    { title: 'Pensés pour évoluer', body: 'Commencez avec des groupes électrogènes, ajoutez le solaire et le stockage au bon moment. La centrale grandit avec vous.' }
  ],

  footprintLabel: 'Notre implantation',
  footprintHeading: 'Une base au plus près de chaque site',
  footprintLead:
    "Notre modèle en étoile garde équipements, pièces de rechange et équipes à portée de chaque centrale que nous exploitons. Nous nous développons en Afrique de l’Ouest et au-delà.",
  hubFacts: [
    ['Parc', 'Groupes électrogènes, transformateurs et stockage de carburant prêts à la base.'],
    ['Pièces', 'Pièces critiques stockées à la base, au plus près de chaque site.'],
    ['Équipes', "Équipes de terrain mobilisées depuis une seule base et maintenues d’astreinte."]
  ],
  hubCaption: "Modèle d’exploitation en étoile",
  hub: {
    aria: `Plan en étoile${N}: une base régionale qui garde équipements, pièces de rechange et équipes au plus près de chaque site desservi`,
    hub: 'Base régionale',
    labels: ['Mines', 'Réseaux', 'Eau', 'Industrie', 'Hybride']
  },

  nightLabel: 'Exploitation jour et nuit',
  nightAlt: 'Une centrale CNG en marche la nuit sous ses projecteurs',
  nightText: 'Jour et nuit, nos propres équipes assurent la marche de la centrale.',

  contactLabel: 'Contact',
  contactHeading: `Que va alimenter CNG demain${N}?`,
  contactLead: "Parlez à notre équipe de votre site, de votre appel d’offres ou d’un partenariat.",
  contactTeam: 'Contacter notre équipe',
  investors: 'Relations investisseurs',
  investorsSubject: 'Relations investisseurs',

  footerLine: "Infrastructures d’énergie et d’eau, livrées et exploitées par nos propres équipes.",
  footerCompany: 'Entreprise',
  rights: '© 2026 CNG. Tous droits réservés.'
};

export const t: Copy = lang === 'fr' ? fr : en;

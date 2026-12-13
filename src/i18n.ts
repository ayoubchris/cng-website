/**
 * Site copy in English and French. The page's own <html lang> picks the language:
 * index.html is English, fr/index.html is French (served at /fr/).
 *
 * French is written for francophone clients and public bodies, not translated word for word.
 * The same content rules hold in both languages (see CLAUDE.md): no figures, no place names,
 * Africa named once, in Footprint.
 */
import { href, lang } from './site';

export { assetRoot, lang } from './site';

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
  other: { href: href.otherLang, code: 'FR', name: 'Français', label: 'FR, version française', lang: 'fr' },
  nav: { services: 'Services', how: 'How it works', sectors: 'Who we serve', company: 'Why CNG', footprint: 'Footprint', contact: 'Contact', projects: 'Projects' },
  allServices: 'All services',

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
    labels: ['Mining', 'Utilities', 'Water', 'Industry', 'Hybrid'],
    pick: 'Choose a site type',
    details: [
      'Off-grid prime power for remote mines, with a path to hybrid as the site grows.',
      'Fast-track capacity and grid support when demand outruns the grid.',
      'Treatment and supply for remote sites and critical public services.',
      'Dedicated plants and backup for operations that cannot stop.',
      'Solar and storage added beside running gensets to cut fuel use.'
    ]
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
  rights: '© 2026 CNG. All rights reserved.',
  pages: 'Pages',

  // Home: one illustrative day of a site's power, as solar and storage join the gensets
  evolve: {
    label: 'Built to evolve',
    heading: 'Start with gensets. Add sun and storage as the site grows.',
    lead: "A hybrid plant doesn't retire the generators. It lets them rest. Here is how one day of a site's power changes as solar and storage join the plant.",
    tabsLabel: 'Plant setup',
    steps: [
      { tab: 'Gensets', title: 'Gensets carry the whole day', body: 'Generator sets run around the clock and follow the load. Reliable from the first day, with the fuel deliveries to match.' },
      { tab: '+ Solar', title: 'Solar takes the middle of the day', body: 'From mid-morning to late afternoon, the solar field carries most of the load and the gensets throttle back.' },
      { tab: '+ Storage', title: 'Batteries carry the sun into the night', body: 'Surplus solar charges the batteries at midday. After sunset they run the site, and the gensets start only when they are needed.' }
    ],
    legend: { diesel: 'Gensets', solar: 'Solar', storage: 'Batteries', charge: 'Charging', load: 'Site demand' },
    meter: 'Energy from gensets',
    note: 'Illustrative day, not data from a CNG site.',
    chartAria: 'Chart of one illustrative day: site demand over 24 hours and the share carried by gensets, solar and batteries.'
  },

  // Projects page and the home-page teaser. Clients and countries are not named; no MW or generation figures.
  projects: {
    label: 'Projects',
    title: 'Work our crews have delivered',
    lead: 'Utility grids in peak season, a mountain camp, a port, a shopping centre, farms and building sites. A few of the plants our engineers and crews have designed, delivered and run.',
    filtersLabel: 'Show projects by type',
    filters: { all: 'All', power: 'Power', hybrid: 'Hybrid & solar', water: 'Water' },
    featuredLabel: 'Case study',
    featured: {
      sector: 'Infrastructure & construction',
      title: 'Off-grid power above the snowline',
      blocks: [
        { h: 'The challenge', p: 'A construction base camp 2,500 metres up in remote mountains, with no grid, winter snow and a schedule that could not slip.' },
        { h: 'What we did', p: 'A complete diesel plant at 33 kV, engineered for altitude and cold. Our crews mobilised, installed and commissioned it on a tight timeline, then stayed on to run it.' },
        { h: 'The result', p: 'Commissioned two weeks after mobilisation, the plant has powered the camp without interruption since it was switched on.' }
      ],
      facts: [
        { v: '2,500 m', k: 'above sea level' },
        { v: '33 kV', k: 'plant voltage' },
        { v: '2 weeks', k: 'from mobilisation to commissioning' },
        { v: 'No grid', k: 'fully off-grid' }
      ],
      artAlt: 'Line drawing of a containerized power plant on a snowy mountain ridge, cabled down to a base camp.'
    },
    listLabel: 'Selected projects',
    listHeading: 'Power and water where the grid falls short',
    items: [
      { id: 'port', cat: 'power', art: 'port', sector: 'Ports & logistics', title: 'Temporary power for a critical port', body: 'A temporary diesel plant at 13.8 kV, delivered and installed on the quay so a busy port kept working.', tags: ['13.8 kV', 'Temporary'], alt: 'Line drawing of gensets on a quay cabled to a ship-to-shore crane.' },
      { id: 'grid-support', cat: 'power', art: 'grid', sector: 'Utilities', title: 'Holding the grid through peak summer', body: "An on-grid plant tied into a national utility's network, keeping supply steady through the hottest months of the year.", tags: ['On-grid', 'Peak support'], alt: 'Line drawing of gensets and a transformer feeding a utility transmission tower.' },
      { id: 'substation-testing', cat: 'hybrid', art: 'hybrid', sector: 'Leisure & development', title: 'Hybrid power for substation testing', body: 'A medium-voltage plant at 13.8 kV with a solar field alongside, powering substation testing for a landmark leisure development.', tags: ['13.8 kV', 'Gensets + solar'], alt: 'Line drawing of a solar field and gensets feeding a substation building.' },
      { id: 'turnkey', cat: 'power', art: 'offgrid', sector: 'Infrastructure', title: 'A turnkey plant for a flagship project', body: 'Designed, delivered and commissioned as one package at 33 kV, giving a major infrastructure project a supply of its own.', tags: ['33 kV', 'Turnkey'], alt: 'Line drawing of a fuel tank, a row of gensets and an overhead line to a project site.' },
      { id: 'overnight', cat: 'power', art: 'mall', sector: 'Retail', title: 'Overnight power for a shopping centre', body: 'Heavy generator units delivered and connected in a single night, so a busy shopping centre kept trading without a break.', tags: ['Emergency', 'Overnight'], alt: 'Line drawing of two gensets at night cabled into a shopping centre.' },
      { id: 'site-offices', cat: 'hybrid', art: 'offices', sector: 'Construction', title: 'Solar-hybrid power for site offices', body: "A turnkey solar-hybrid system running a contractor's modular site offices and cutting the site's dependence on diesel.", tags: ['Off-grid', 'Less diesel'], alt: 'Line drawing of solar panels, a battery and a genset powering stacked site cabins.' },
      { id: 'light-towers', cat: 'hybrid', art: 'lights', sector: 'Oil & gas', title: 'Solar light towers for a remote site', body: 'Quick-to-deploy lighting that runs on the sun: no fuel, no emissions and very little upkeep on a remote oilfield site.', tags: ['Zero emission', 'Remote'], alt: 'Line drawing of three solar-powered light towers.' },
      { id: 'solar-pumping', cat: 'water', art: 'pump', sector: 'Agriculture', title: 'Solar water pumping for a farm', body: 'A solar field driving a large irrigation pump through a variable-speed drive, with no fuel deliveries to the well.', tags: ['Solar', 'Irrigation'], alt: 'Line drawing of a solar field driving a well pump that waters crops.' },
      { id: 'water-from-air', cat: 'water', art: 'air', sector: 'Environment & public services', title: 'Drinking water from air, run by the sun', body: 'An off-grid unit that draws clean drinking water from the air, powered entirely by solar, for an environmental services group.', tags: ['Off-grid', 'Water from air'], alt: 'Line drawing of a solar-powered unit drawing water from the air into a tank.' }
    ],
    note: "Clients aren't named here. We're glad to talk through projects like yours.",
    ctaHeading: 'Have a site like one of these?',
    ctaLead: "Tell us what it needs to run, and we'll show you how we would power it.",
    homeHeading: 'Plants our crews have delivered',
    homeLead: 'From a mountain camp with no grid to a port that had to keep working.',
    homeLink: 'See all projects'
  },

  servicesPage: {
    label: 'Services',
    title: 'Power and water, delivered and run by one team',
    lead: 'Rental and operations are our core. Hybrid and water extend what a site can do. Every plant comes with the crew that keeps it running.',
    jump: 'On this page',
    included: "What's included",
    fit: 'A good fit for',
    details: [
      {
        tagline: 'Complete plants, not just generators',
        included: ['Containerized generator sets, synchronized into one plant', 'Transformers, switchgear and fuel storage', 'Delivery, installation and commissioning', 'Prime, standby and grid-support duty'],
        fit: 'Mines and industrial sites, utilities that need capacity fast, and businesses that cannot go dark.'
      },
      {
        tagline: 'Our crews keep it running, day and night',
        included: ['Day-and-night operation by our own crews', 'Preventive maintenance', 'Spares held at our hub, close to your site', 'One point of accountability for the plant'],
        fit: 'Every plant we install, and any site that wants one team answerable for keeping the power on.'
      },
      {
        tagline: 'Less fuel, the same reliability',
        included: ['Solar fields sized to the site', 'Battery storage in containers', 'Controls that balance gensets, solar and batteries', 'Added to new or existing plants'],
        fit: 'Sites that run long hours and depend on fuel deliveries.'
      },
      {
        tagline: "Clean water where the network doesn't reach",
        included: ['Reverse osmosis treatment', 'Wastewater treatment', 'Water-from-air systems', 'Containerized units for remote sites'],
        fit: 'Remote sites and critical public services.'
      }
    ],
    lifecycleLabel: 'One team, start to finish',
    briefLabel: 'Planning a project',
    briefHeading: 'What helps us prepare a proposal',
    brief: [
      { title: 'Your load', body: 'What the plant must carry, and how demand moves through the day.' },
      { title: 'Your site', body: 'Where the plant would sit, access for trucks and any grid connection.' },
      { title: 'Your timeline', body: 'When you need power, and for how long.' },
      { title: 'Fuel and water', body: 'How fuel reaches the site today, and any water needs.' }
    ],
    faqLabel: 'Questions',
    faqHeading: 'Common questions',
    faq: [
      { q: 'Do you only rent the equipment?', a: 'No. We deliver the plant, connect it, operate it and maintain it with our own crews, so one team is accountable for it.' },
      { q: 'Can solar and storage be added to a plant that is already running?', a: 'Yes. Solar and batteries can be added beside existing generator sets to cut fuel use, without giving up reliability.' },
      { q: 'Do you work with utilities and public bodies?', a: 'Yes. We provide emergency and medium-term capacity when demand outruns the grid, and water systems for public services.' },
      { q: 'What happens after we get in touch?', a: 'We come back with questions about your load, site and timeline, survey the site where needed, then propose a plant and the terms to run it.' }
    ],
    ctaHeading: 'Tell us about your site',
    ctaLead: 'Share what the site needs and when. We come back with questions, then a plan.',
    ctaButton: 'Request a proposal'
  },

  contactPage: {
    label: 'Contact',
    title: 'Tell us about your site',
    lead: 'Power for a site, a tender, a partnership or an investment: start here and the right person at CNG will pick it up.',
    formTitle: 'Your request',
    name: 'Your name',
    org: 'Organization',
    email: 'Email',
    phone: 'Phone',
    optional: 'optional',
    topic: 'What is it about?',
    topics: [
      ['power', 'Power for a site'],
      ['om', 'Operations and maintenance'],
      ['hybrid', 'Hybrid solar and storage'],
      ['water', 'Water technology'],
      ['tender', 'Tender or public project'],
      ['partner', 'Partnership'],
      ['investors', 'Investor relations'],
      ['other', 'Something else']
    ] as [string, string][],
    timeline: 'When do you need it?',
    timelines: ['As soon as possible', 'Within 3 months', 'In 3 to 12 months', 'Still planning'],
    message: 'About the site',
    messageHint: 'What the plant must run, the kind of site, any equipment already there.',
    submit: 'Open in my email app',
    submitNote: 'Your email app opens with these details filled in. Nothing is sent until you press send there.',
    errName: 'Add your name.',
    errEmail: 'Add an email address we can reply to.',
    errMessage: 'Tell us a little about the site.',
    done: "Your email app should open now. If it doesn't, write to us at {email}.",
    bodyLabels: { name: 'Name', org: 'Organization', email: 'Email', phone: 'Phone', timeline: 'Timeline', message: 'About the site' },
    directTitle: 'Prefer to write directly?',
    copy: 'Copy address',
    copied: 'Copied',
    nextTitle: 'What happens next',
    next: [
      { title: 'We read your request', body: 'We come back with questions about your load, site and timeline.' },
      { title: 'We study the site', body: 'With a load study, and a site survey where needed.' },
      { title: 'We propose a plant', body: 'And the terms to deliver, run and maintain it.' }
    ],
    investorsTitle: 'Investors and partners',
    investorsBody: 'For investment, financing and partnership enquiries, choose Investor relations or Partnership in the form.'
  }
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
  other: { href: href.otherLang, code: 'EN', name: 'English', label: 'EN, English version', lang: 'en' },
  nav: { services: 'Services', how: 'Notre méthode', sectors: 'Nos clients', company: 'Pourquoi CNG', footprint: 'Implantation', contact: 'Contact', projects: 'Projets' },
  allServices: 'Tous nos services',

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
    labels: ['Mines', 'Réseaux', 'Eau', 'Industrie', 'Hybride'],
    pick: 'Choisissez un type de site',
    details: [
      'Énergie principale hors réseau pour les mines isolées, avec une voie vers l’hybride à mesure que le site grandit.',
      'Capacité déployée en urgence et appui au réseau quand la demande le dépasse.',
      'Traitement et approvisionnement pour les sites isolés et les services publics essentiels.',
      'Centrales dédiées et secours pour les activités qui ne peuvent pas s’arrêter.',
      'Solaire et stockage ajoutés aux groupes en service pour réduire la consommation de carburant.'
    ]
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
  rights: '© 2026 CNG. Tous droits réservés.',
  pages: 'Pages',

  evolve: {
    label: 'Pensés pour évoluer',
    heading: 'Des groupes électrogènes d’abord. Le soleil et le stockage ensuite.',
    lead: `Une centrale hybride ne met pas les groupes électrogènes à la retraite${N}: elle les laisse souffler. Voici comment une journée d’énergie sur un site évolue quand le solaire et le stockage rejoignent la centrale.`,
    tabsLabel: 'Configuration de la centrale',
    steps: [
      { tab: 'Groupes', title: 'Les groupes portent toute la journée', body: 'Les groupes électrogènes tournent jour et nuit et suivent la charge. Fiables dès le premier jour, avec les livraisons de carburant qui vont avec.' },
      { tab: '+ Solaire', title: 'Le solaire prend le relais en journée', body: 'Du milieu de matinée à la fin d’après-midi, le champ solaire porte l’essentiel de la charge et les groupes réduisent leur régime.' },
      { tab: '+ Stockage', title: 'Les batteries prolongent le soleil la nuit', body: 'Le surplus solaire charge les batteries à la mi-journée. Après le coucher du soleil, elles alimentent le site, et les groupes ne démarrent que lorsque c’est nécessaire.' }
    ],
    legend: { diesel: 'Groupes', solar: 'Solaire', storage: 'Batteries', charge: 'Recharge', load: 'Demande du site' },
    meter: 'Énergie fournie par les groupes',
    note: 'Journée type à titre d’illustration, pas des données d’un site CNG.',
    chartAria: `Graphique d’une journée type${N}: la demande du site sur 24 heures et la part fournie par les groupes, le solaire et les batteries.`
  },

  projects: {
    label: 'Projets',
    title: 'Des centrales livrées par nos équipes',
    lead: `Réseaux électriques en pleine saison, camp de montagne, port, centre commercial, exploitations agricoles et chantiers${N}: quelques-unes des centrales que nos ingénieurs et nos équipes ont conçues, livrées et exploitées.`,
    filtersLabel: 'Afficher les projets par type',
    filters: { all: 'Tous', power: 'Énergie', hybrid: 'Hybride et solaire', water: 'Eau' },
    featuredLabel: 'Étude de cas',
    featured: {
      sector: 'Infrastructures et construction',
      title: 'Hors réseau, au-dessus des neiges',
      blocks: [
        { h: 'Le défi', p: 'Un camp de base de chantier à 2 500 mètres d’altitude, en montagne isolée, sans réseau, sous la neige l’hiver, avec un calendrier qui ne pouvait pas glisser.' },
        { h: 'Notre réponse', p: 'Une centrale diesel complète en 33 kV, conçue pour l’altitude et le froid. Nos équipes l’ont mobilisée, installée et mise en service dans des délais serrés, puis sont restées pour l’exploiter.' },
        { h: 'Le résultat', p: 'Mise en service deux semaines après la mobilisation, la centrale alimente le camp sans interruption depuis son démarrage.' }
      ],
      facts: [
        { v: '2 500 m', k: 'd’altitude' },
        { v: '33 kV', k: 'tension de la centrale' },
        { v: '2 semaines', k: 'de la mobilisation à la mise en service' },
        { v: 'Sans réseau', k: 'entièrement hors réseau' }
      ],
      artAlt: 'Dessin au trait d’une centrale conteneurisée sur une crête enneigée, raccordée à un camp de base.'
    },
    listLabel: 'Projets choisis',
    listHeading: 'L’énergie et l’eau là où le réseau ne suffit pas',
    items: [
      { id: 'port', cat: 'power', art: 'port', sector: 'Ports et logistique', title: 'Une centrale temporaire pour un port stratégique', body: 'Une centrale diesel temporaire en 13,8 kV, livrée et installée sur le quai pour que l’activité d’un grand port ne s’arrête pas.', tags: ['13,8 kV', 'Temporaire'], alt: 'Dessin au trait de groupes électrogènes sur un quai, raccordés à une grue portuaire.' },
      { id: 'grid-support', cat: 'power', art: 'grid', sector: 'Sociétés d’électricité', title: 'Soutenir le réseau au cœur de l’été', body: 'Une centrale raccordée au réseau d’une société d’électricité nationale, pour stabiliser l’alimentation pendant les mois les plus chauds de l’année.', tags: ['Sur réseau', 'Appui en pointe'], alt: 'Dessin au trait de groupes électrogènes et d’un transformateur alimentant un pylône.' },
      { id: 'substation-testing', cat: 'hybrid', art: 'hybrid', sector: 'Loisirs et aménagement', title: 'Une centrale hybride pour tester des postes électriques', body: 'Une centrale moyenne tension en 13,8 kV, complétée par un champ solaire, pour alimenter les essais des postes électriques d’un grand projet de loisirs.', tags: ['13,8 kV', 'Groupes + solaire'], alt: 'Dessin au trait d’un champ solaire et de groupes électrogènes alimentant un poste électrique.' },
      { id: 'turnkey', cat: 'power', art: 'offgrid', sector: 'Infrastructures', title: 'Une centrale clés en main pour un projet phare', body: 'Conçue, livrée et mise en service d’un seul tenant en 33 kV, pour donner à un grand projet d’infrastructure sa propre alimentation.', tags: ['33 kV', 'Clés en main'], alt: 'Dessin au trait d’une cuve, d’une rangée de groupes électrogènes et d’une ligne aérienne vers un chantier.' },
      { id: 'overnight', cat: 'power', art: 'mall', sector: 'Commerce', title: 'Une alimentation installée en une nuit', body: 'Des groupes électrogènes lourds livrés et raccordés en une seule nuit, pour qu’un grand centre commercial reste ouvert sans interruption.', tags: ['Urgence', 'En une nuit'], alt: 'Dessin au trait de deux groupes électrogènes, la nuit, raccordés à un centre commercial.' },
      { id: 'site-offices', cat: 'hybrid', art: 'offices', sector: 'Construction', title: 'Des bureaux de chantier en hybride solaire', body: 'Un système hybride solaire clés en main pour les bureaux modulaires d’une entreprise de construction, qui réduit la dépendance du chantier au diesel.', tags: ['Hors réseau', 'Moins de diesel'], alt: 'Dessin au trait de panneaux solaires, d’une batterie et d’un groupe alimentant des bungalows de chantier.' },
      { id: 'light-towers', cat: 'hybrid', art: 'lights', sector: 'Pétrole et gaz', title: 'Des tours d’éclairage solaires pour un site isolé', body: `Un éclairage rapide à déployer et alimenté par le soleil${N}: ni carburant, ni émissions, et très peu d’entretien sur un site pétrolier isolé.`, tags: ['Zéro émission', 'Site isolé'], alt: 'Dessin au trait de trois tours d’éclairage solaires.' },
      { id: 'solar-pumping', cat: 'water', art: 'pump', sector: 'Agriculture', title: 'Un pompage solaire pour une exploitation agricole', body: 'Un champ solaire qui entraîne une grande pompe d’irrigation par un variateur de vitesse, sans aucune livraison de carburant au forage.', tags: ['Solaire', 'Irrigation'], alt: 'Dessin au trait d’un champ solaire entraînant une pompe qui irrigue des cultures.' },
      { id: 'water-from-air', cat: 'water', art: 'air', sector: 'Environnement et services publics', title: 'De l’eau potable tirée de l’air, grâce au soleil', body: 'Une unité hors réseau qui produit de l’eau potable à partir de l’air, entièrement alimentée par le solaire, pour un groupe de services environnementaux.', tags: ['Hors réseau', 'Eau tirée de l’air'], alt: 'Dessin au trait d’une unité solaire qui tire l’eau de l’air vers une cuve.' }
    ],
    note: 'Nos clients ne sont pas nommés ici. Nous présentons volontiers des projets comparables au vôtre.',
    ctaHeading: `Votre site ressemble à l’un de ceux-ci${N}?`,
    ctaLead: 'Dites-nous ce qu’il doit faire tourner, et nous vous montrerons comment nous l’alimenterions.',
    homeHeading: 'Des centrales livrées par nos équipes',
    homeLead: 'D’un camp de montagne sans réseau à un port qui ne pouvait pas s’arrêter.',
    homeLink: 'Voir tous les projets'
  },

  servicesPage: {
    label: 'Services',
    title: 'L’énergie et l’eau, livrées et exploitées par une seule équipe',
    lead: 'La location et l’exploitation sont notre cœur de métier. L’hybride et l’eau élargissent ce qu’un site peut accomplir. Chaque centrale arrive avec l’équipe qui la fait tourner.',
    jump: 'Sur cette page',
    included: 'Ce qui est inclus',
    fit: 'Pour qui',
    details: [
      {
        tagline: 'Des centrales complètes, pas seulement des groupes',
        included: ['Groupes électrogènes conteneurisés, synchronisés en une seule centrale', 'Transformateurs, appareillage de commutation et stockage de carburant', 'Livraison, installation et mise en service', 'Production principale, secours et appui au réseau'],
        fit: 'Les mines et sites industriels, les sociétés d’électricité qui ont besoin de capacité rapidement, et les entreprises qui ne peuvent pas se permettre une coupure.'
      },
      {
        tagline: 'Nos équipes la font tourner, jour et nuit',
        included: ['Exploitation jour et nuit par nos propres équipes', 'Maintenance préventive', 'Pièces de rechange stockées à notre base, près de votre site', 'Un seul interlocuteur responsable de la centrale'],
        fit: 'Chaque centrale que nous installons, et tout site qui veut une seule équipe garante de la continuité de l’alimentation.'
      },
      {
        tagline: 'Moins de carburant, la même fiabilité',
        included: ['Champs solaires dimensionnés pour le site', 'Stockage par batteries en conteneurs', 'Un pilotage qui équilibre groupes, solaire et batteries', 'Ajouté aux centrales neuves ou existantes'],
        fit: 'Les sites qui tournent de longues heures et dépendent des livraisons de carburant.'
      },
      {
        tagline: 'De l’eau propre là où le réseau n’arrive pas',
        included: ['Traitement par osmose inverse', 'Traitement des eaux usées', 'Production d’eau à partir de l’air', 'Unités conteneurisées pour sites isolés'],
        fit: 'Les sites isolés et les services publics essentiels.'
      }
    ],
    lifecycleLabel: 'Une seule équipe, du début à la fin',
    briefLabel: 'Préparer un projet',
    briefHeading: 'Ce qui nous aide à préparer une offre',
    brief: [
      { title: 'Votre charge', body: 'Ce que la centrale doit alimenter, et comment la demande évolue au fil de la journée.' },
      { title: 'Votre site', body: 'L’emplacement de la centrale, l’accès pour les camions et un éventuel raccordement au réseau.' },
      { title: 'Votre calendrier', body: 'Quand vous avez besoin d’énergie, et pour combien de temps.' },
      { title: 'Carburant et eau', body: 'Comment le carburant arrive aujourd’hui sur le site, et vos besoins en eau.' }
    ],
    faqLabel: 'Questions',
    faqHeading: 'Questions fréquentes',
    faq: [
      { q: `Louez-vous seulement le matériel${N}?`, a: `Non. Nous livrons la centrale, la raccordons, l’exploitons et l’entretenons avec nos propres équipes${N}: une seule équipe en est responsable.` },
      { q: `Peut-on ajouter du solaire et du stockage à une centrale déjà en service${N}?`, a: 'Oui. Le solaire et les batteries peuvent s’ajouter aux groupes électrogènes existants pour réduire la consommation de carburant, sans rien céder sur la fiabilité.' },
      { q: `Travaillez-vous avec les sociétés d’électricité et les pouvoirs publics${N}?`, a: 'Oui. Nous apportons une capacité d’urgence et à moyen terme quand la demande dépasse le réseau, ainsi que des systèmes d’eau pour les services publics.' },
      { q: `Que se passe-t-il une fois que nous vous avons contactés${N}?`, a: 'Nous revenons vers vous avec des questions sur votre charge, votre site et votre calendrier, nous visitons le site si nécessaire, puis nous proposons une centrale et les conditions pour l’exploiter.' }
    ],
    ctaHeading: 'Parlez-nous de votre site',
    ctaLead: 'Dites-nous ce dont le site a besoin, et quand. Nous revenons avec des questions, puis un plan.',
    ctaButton: 'Demander une offre'
  },

  contactPage: {
    label: 'Contact',
    title: 'Parlez-nous de votre site',
    lead: `Énergie pour un site, appel d’offres, partenariat ou investissement${N}: commencez ici, et la bonne personne chez CNG prendra le relais.`,
    formTitle: 'Votre demande',
    name: 'Votre nom',
    org: 'Organisation',
    email: 'E-mail',
    phone: 'Téléphone',
    optional: 'facultatif',
    topic: `De quoi s’agit-il${N}?`,
    topics: [
      ['power', 'Énergie pour un site'],
      ['om', 'Exploitation et maintenance'],
      ['hybrid', 'Hybride solaire et stockage'],
      ['water', 'Technologies de l’eau'],
      ['tender', 'Appel d’offres ou projet public'],
      ['partner', 'Partenariat'],
      ['investors', 'Relations investisseurs'],
      ['other', 'Autre demande']
    ],
    timeline: `Pour quand${N}?`,
    timelines: ['Dès que possible', 'Sous 3 mois', 'Dans 3 à 12 mois', 'En phase de réflexion'],
    message: 'À propos du site',
    messageHint: 'Ce que la centrale doit alimenter, le type de site, les équipements déjà en place.',
    submit: 'Ouvrir dans ma messagerie',
    submitNote: 'Votre messagerie s’ouvre avec ces informations déjà remplies. Rien n’est envoyé tant que vous n’appuyez pas sur Envoyer.',
    errName: 'Indiquez votre nom.',
    errEmail: 'Indiquez une adresse e-mail pour vous répondre.',
    errMessage: 'Dites-nous quelques mots sur le site.',
    done: 'Votre messagerie devrait s’ouvrir. Sinon, écrivez-nous à {email}.',
    bodyLabels: { name: 'Nom', org: 'Organisation', email: 'E-mail', phone: 'Téléphone', timeline: 'Calendrier', message: 'À propos du site' },
    directTitle: `Vous préférez écrire directement${N}?`,
    copy: 'Copier l’adresse',
    copied: 'Adresse copiée',
    nextTitle: 'Et ensuite',
    next: [
      { title: 'Nous lisons votre demande', body: 'Nous revenons vers vous avec des questions sur votre charge, votre site et votre calendrier.' },
      { title: 'Nous étudions le site', body: 'Avec une étude de charge, et une visite du site si nécessaire.' },
      { title: 'Nous proposons une centrale', body: 'Et les conditions pour la livrer, l’exploiter et l’entretenir.' }
    ],
    investorsTitle: 'Investisseurs et partenaires',
    investorsBody: 'Pour toute demande d’investissement, de financement ou de partenariat, choisissez Relations investisseurs ou Partenariat dans le formulaire.'
  }
};

export const t: Copy = lang === 'fr' ? fr : en;

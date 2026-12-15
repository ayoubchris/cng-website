# CNG design system: "plant at first light"

The film and the renders carry the colour. The interface around them stays quiet, so the plant looks like the real thing and the company looks established. Every value below exists as a CSS variable in `src/index.css`; pages use the names, never raw values.

## Where this comes from

Compared on Dec 12, 2026 (homepages, desktop and phone):

- **Aggreko** (power rental, the closest peer): very large, light-weight display type over full-bleed footage; one brand colour, used almost only on the main action; arrow buttons; simple three-word method (design, deploy, optimise).
- **Wärtsilä Energy**: full-bleed plant photography, jump links under the hero, a quiet numbers row, project stories tagged by place and sector.
- **CrossBoundary Energy** (mining and industrial power in Africa): aerial site photography, white pill call to action, project cards with small technical tags, hairline dividers.
- **Form Energy**: one warm accent (yellow) on a dark-and-paper palette, editorial alternating image and text blocks, generous white space.
- **Fluence**, as the counter-example: colour gradients laid over photos, all capitals in the navigation, carousels. It reads dated; avoid all three.

What the good ones share: real imagery at full width, one accent used sparingly, big confident type, small corner radii, hairline rules instead of boxes, and a clear rhythm of dark and light sections.

## Colour

| Token | Value | Role |
|---|---|---|
| `--navy` | `#0A2540` | Brand navy (logo on light). Primary button on light backgrounds. |
| `--ink` | `#0B1B2F` | Headings and body text on light. |
| `--body` | `#46566A` | Paragraph text on light (7.0:1 on paper). |
| `--muted` | `#66778B` | Captions and secondary labels (4.6:1 on paper). |
| `--paper` | `#F5F3EE` | Every light section. Warm off-white that sits with the dawn film. |
| `--paper-2` | `#ECE8E0` | Quiet panels and image backdrops on paper. |
| `--white` | `#FFFFFF` | Raised surfaces only (active sector row, menus). |
| `--line` | `rgba(11,27,47,0.12)` | Hairlines on paper. |
| `--night` | `#07111F` | Every dark section (why CNG to the footer). |
| `--night-2` | `#0C1A2E` | Raised surfaces on dark. |
| `--on-dark` | `rgba(226,233,242,0.78)` | Paragraph text on dark (8.9:1). |
| `--line-dark` | `rgba(255,255,255,0.12)` | Hairlines on dark. |
| `--signal` | `#FFC72C` | Logo yellow. The one main action on dark (hero, contact), with navy text (10.6:1). Never on light backgrounds. |
| `--blue` | `#0B63CE` | Text links and the focus ring. |

Energy colours code the four services and nothing else: diesel amber `#FF9A2E`, solar gold `#FFD23F`, storage teal `#1FE0C0`, delivered power blue `#3D9BFF`, water aqua `#59D6FF` (`src/hero3d/state.ts`). They appear as dots, 2px rules, the How it works rail and the rolling hero word (one solid colour per word). On paper, energy colours never colour text (yellow and teal can't hold contrast there): the word stays ink and the colour runs under it as a thick rule. No gradient text, no rainbow glows, no colour washes behind sections.

## Typography

Space Grotesk (display) and Inter (text), self-hosted. Display weight 400, tracking tightens as size grows.

| Token | Size / line height | Use |
|---|---|---|
| `--t-display` | clamp(52px, 7vw, 104px) / 0.96, -0.05em | Hero headline |
| `--t-h2` | clamp(36px, 4.4vw, 64px) / 1.02, -0.04em | Section headings, statement |
| `--t-h3` | 26px / 1.15, -0.02em | Service, sector and reason titles |
| `--t-lead` | 19px / 1.55 | Section intros (max 36em) |
| `--t-body` | 16px / 1.65 | Paragraphs (max 68 characters) |
| `--t-small` | 14px / 1.5 | Lists, footer, captions |
| `--t-label` | 13px / 1, 600, +0.02em | Eyebrow labels, step names |

## Spacing and layout

8px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Sections 128px top and bottom on desktop, 88px on phones; back-to-back sections of the same tone share one gap. Content width 1240px with 32px gutters (20px on phones). Layouts are left-aligned on a 12-column grid; nothing important is centred.

Each section opens with a **section rule**: a full-width hairline, then the eyebrow label 20px below it. This is the engineering-drawing thread through the page.

## Shape and depth

Radius: `--r-sm` 6px (buttons, chips), `--r-md` 10px (images, figures), `--r-lg` 14px (the hub figure). One shadow, `--shadow-media`, only under the How it works figure and media that floats over a background. Cards are not boxes: content sits on the page, separated by hairlines.

## Components

- **Buttons**: 48px tall (44px small), 6px radius, 600 weight, arrow icon that moves 3px on hover. Primary on dark: signal yellow with navy text. Primary on light: navy with white text. Secondary: 1px outline in the current text colour. Focus: 2px blue ring, 3px offset. Press: scale 0.97. No glow shadows.
- **Links**: blue, underline on hover, 2px offset.
- **Eyebrow label**: 8px energy dot plus sentence-case label, no chip, no capitals.
- **Header**: transparent over the hero with the yellow-and-white logo; paper glass with navy logo over light sections; night glass over dark ones. Contact button follows the button rules for its background.
- **Service item**: image (10px radius, 16:10), 2px energy rule under it, then icon, title, text and a short tick list. No card box.
- **Sector row**: hairline-separated rows; the row in view turns white with an energy rule on its left.
- **Reason column**: 2px energy rule on top, title, text; four across, two on tablets, one on phones.
- **Footer**: night, four columns, tagline in the base row.
- **Day film (Built to evolve)**: full-width film of the plant over 24 hours; the day's power runs edge to edge along the foreground in the energy colours, full strength up to the hour on screen and quiet after it, demand as a white line. Large clock and one-line status top left; name-and-state tags with a 2px energy leader sit on the equipment. The three setups stand side by side on paper below, each with an energy rule that fills when it is chosen and a bar for the genset share. Labelled as illustrative; no figures. On phones the film, tags, curve and three tabs stack.
- **Hub figure**: hub-and-spoke plan on the night footprint section; choosing a site draws its route and updates the text beside it. No real place names.
- **Page hero (Services, Contact)**: night band with a render behind a scrim, label, split-word heading, intro and jump links as outline chips with energy dots; a four-colour energy rule closes it.
- **Lifecycle**: five numbered steps on night joined by a line that draws in on scroll (across on desktop, down on phones).
- **Form**: white card, 48px fields on paper fill, labels above, optional fields marked in muted text, errors under the field. It opens the visitor's mail app; nothing sends until they press Send there.

## Imagery and icons

Photoreal renders of CNG equipment (white containers, radiators, BESS and RO containers) until real site photos exist; real photos replace them one for one. Images are never tinted with brand colours; dark scrims only where text sits on them. Icons: the stroke set in `src/components/Icons.tsx`, 1.6px stroke, 18–20px.

## Motion

Ease `cubic-bezier(0.2, 0.7, 0.2, 1)`. Interface feedback 150–250ms, reveals 600–900ms, nothing bounces. Text rises out of a mask once; images do not fly in. Everything turns off under `prefers-reduced-motion`.

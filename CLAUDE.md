# CNG website (cngpowers.com) — project brief

**Read also:** `docs/company-profile.md` (what the business does, heritage, positioning, voice; use it for all site copy) and `PRIVATE-CONTEXT.md` if present (confidential background; git-ignored; never commit it or put any of it on the site).

## The company
- **CNG** is a new power and water infrastructure company. Its operating base is in **Mali (Bamako)**, and it plans to grow across West Africa and beyond.
- Services: **conventional power** (containerized diesel gensets, rental fleets, independent power plants), **hybrid / solar + battery storage**, **water technology** (reverse osmosis, wastewater, water-from-air), and **operations & maintenance**.
- Audiences: utilities and governments, mining and industrial sites, investors and development partners (DFIs, financiers), plus partners and future hires.
- Operating model: **hub-and-spoke**, with a regional hub keeping equipment, spares and crews close to remote sites.

## Brand decisions (settled)
- Name on the site: **CNG** (wordmark). Not "CNG Energies" or "CNG Energy".
- Logo (v1.0, Dec 2026): Generator G symbol + custom stencil wordmark, as an inline SVG in `src/components/Logo.tsx`. It is navy on light; yellow `#FFC72C` symbol + white wordmark on dark (the header over the hero, and the footer). The favicon set is in `public/`. The source and rules are in `../brand/CNG-logo/` (read the guidelines PDF). Never redraw the logo, recolour it red, or add gradients to it.
- Tagline: **"CNG powers progress."** The "CNG powers …" device repeats through the page ("CNG powers cities / mines / growth").
- Domain: **cngpowers.com** (purchased). Contact address on the site: info@cngpowers.com. Email on the domain may not be set up yet.
- Look: clean, light, corporate. Navy `#0A2540`, blue accent `#0B63CE`, green for status `#0E7A4D`, light grey sections `#F5F8FB`. Type: Space Grotesk (headings) + Inter (body), self-hosted via @fontsource.
- Visuals: custom SVG illustrations of on-site power (gensets, fuel tank, transformer, power line, mine, solar), animated subtly. No stock photos yet.

## Content rules (owner's instructions; follow them)
- **Mention Africa sparingly.** The home page no longer mentions it (its one mention was in the Footprint section, removed 17 Dec 2026). Don't add it to headlines or every section.
- **Never name Mali or Bamako on the site** (owner decision, Dec 2026). Say "regional hub" / "our hub", and use placeholders like [Head office address].
- **Look and feel: visionary and colourful, never cartoonish** (owner decision, Dec 2026, replaces the earlier "industrial only" rule). The hero is a 3D React Three Fiber scene of a full CNG site switching on at dawn, in a clean product-render style. Each energy type has one colour used everywhere: diesel amber `#ff9a2e`, solar gold `#ffd23f`, storage teal `#1fe0c0`, delivered power blue `#3d9bff`, water aqua `#59d6ff` (`src/hero3d/state.ts`). Below the hero, sections keep the engineering-drawing details (figure labels, callouts). Still no cartoon/low-poly game look, cursor-reactive effects or bouncy easing. No logos in the 3D scene for now.
- **Equipment references:** the owner approved using sesrent.com to see what the equipment looks like (white 20/40 ft containers, roof radiator fans and silencers, BESS containers, RO containers). Look only: never name it, copy its images or use its branding.
- **Never show generation figures** (MW installed, MW online, m³/day, etc.). The owner considers them private. Stats are projects delivered, countries served, years of experience and team size.
- **No invented facts.** Every unknown number, name, project or contact is a [bracketed placeholder] until the owner supplies the real one.
- **Don't mention any predecessor company (SES), acquisition or transaction history** on the site until the owner confirms what is public. The heritage facts in docs/company-profile.md are ready for when that happens.
- **Never commit PRIVATE-CONTEXT.md.** Check `git status` before the first commit and confirm it's ignored.

## Tech
- React 19 + Vite + TypeScript. Static site, `base: './'`.
- **GSAP** (ScrollTrigger, SplitText, DrawSVG; free under the GSAP Standard "No Charge" license), **Lenis** smooth scroll (synced to GSAP's ticker), **React Bits** components (SplitText, SpotlightCard; MIT + Commons Clause).
- All motion turns off under `prefers-reduced-motion`.
- `npm run dev` · `npm run build` → `dist/`. `PREVIEW=1 npx vite build` → `dist-preview/` with fonts inlined (for single-document hosts).

## File map
- Pages: `src/pages/Home.tsx`, `Services.tsx`, `Contact.tsx`, picked in `src/main.tsx` from `<html data-page>`. Six HTML entries (`index.html`, `services/`, `contact/`, and the same under `fr/`) are listed in `vite.config.ts`; add any new page to all three places and to `public/sitemap.xml`. `src/site.ts` holds the language, page, link helpers (`href`), `EMAIL` and `ASSET_V`. **All copy lives in `src/i18n.ts`**, in English and French; change both together.
- `src/components/Chrome.tsx`: shared header, footer, section heading and label, contact band. `HybridDay.tsx`: the illustrative one-day chart (gensets → + solar → + storage), plays through once when it scrolls into view. `HubMap.tsx`: the hub-and-spoke figure on the footprint section; picking a site lights its route. Neither shows real figures.
- Languages: `index.html` (English, `/`) and `fr/index.html` (French, `/fr/`) are two Vite entries sharing one bundle; the page's `<html lang>` picks the copy. Keep both heads in step (meta, hreflang, poster `?v=`). French is written for francophone clients and public bodies, not word for word, and follows every content rule above (no figures, no place names, Africa once, in Footprint). Add any new page to `public/sitemap.xml` with its hreflang pair.
- `src/useMotion.ts`: Lenis setup and every GSAP animation, one block per section.
- `src/hero3d/`: the earlier live three.js scene. No longer on the page; still used by the dev-only render studio, and `state.ts` holds the energy colours (`COLORS`) the site uses. **Photoreal pipeline:** `../3d/scene/build_scene.py` (Blender 5.3 + Cycles on the RTX card, outside this repo) builds the plant from code plus CC0 Poly Haven assets in `../3d/assets/free`; licensed assets go in `../3d/assets/bought` and must never be committed. Hero film: `blender -b --python build_scene.py -- --anim dawn --samples 200 --res 1920x1080 --out ../renders/dawn`, then ffmpeg to `public/media/hero-dawn-1080.mp4` (x264 `-preset slower -crf 19`), `-1080m.mp4` (phones, `-crf 22`; kept but no longer served), `-1080s.mp4` (what phones load: from the `-1080.mp4` file, x264 `-preset veryslow -crf 26 -tune film -movflags +faststart`, about half the size and indistinguishable at phone size) and the first/last-frame `.webp` posters. Site stills: `../3d/scene/render_site_stills.sh` (stages, services, night) writes `public/renders/*.webp`. **After any re-render, bump `ASSET_V` in `src/site.ts`** so browsers fetch the new files instead of cached ones. Then run `python3 scripts/render-960.py` (Pillow) to remake the 960px copies that phones load through `srcset`.
- **Design system "one day at the plant"** (`src/index.css`): sections run dawn (hero) → morning (statement, stats) → day (services, how it works) → afternoon (who we serve) → dusk (why CNG) → evening (footprint) → night (projects, contact, footer). Eyebrow labels are frosted chips with an energy-colour dot; cards are rounded glass (radius 18–24px); fonts Space Grotesk / Inter / JetBrains Mono (self-hosted).
- **Render studio (dev only):** `render.html` + `src/render/studio.tsx` render stills of the 3D models; `npm run dev`, then open `/render.html` and use the "save" links. Images land in `public/renders/` (service product shots `svc-*.webp`, How it works stages `stage-1..5.webp`). A dev-only Vite plugin in `vite.config.ts` writes the files; nothing of the studio ships in the build.
- `src/art/diagram.ts` (Fig. 01) and `story.ts` (Fig. 02 line drawing) are currently unused; How it works uses the stage renders.
- `src/components/Icons.tsx`: stroke icons. `src/components/reactbits/`: vendored React Bits (SplitText, ScrollReveal).
- `src/index.css`: design tokens, layout and responsive rules.

## Copy v3 (owner's text, 18 Dec 2026)
- The English copy is the owner's own wording: don't reword it. Voice: confident, plain, short; lead with the customer's outcome; American spelling; no buzzwords. Say "generators", "main power" and "backup power" on the home page.
- The owner then removed the 04 Business and 05 Progress blocks from Who we serve (18 Dec 2026): cities, mines and events only.
- In Services, power comes OUT of the equipment and joins the ribbon (`data-out` in `Flow.tsx`), never into it (owner, 18 Dec 2026).
- French still has the earlier text and needs new translations. The Services page has its own texts (`servicesPage.details[].body`, `steps`, `lifecycleHeading`), separate from the home page's.
- Lines waiting on facts are comments in `src/i18n.ts`: hub city, years of experience, three FAQ answers (delivery time, fuel, tenders).
- Each HTML entry holds the page's one H1 inside `#root` (hidden with JavaScript on, replaced by React), Organization schema, and on `services/` FAQPage schema that must match `servicesPage.faq` word for word.

## Key animations (keep them working)
- Hero: photoreal 10 s film (`public/media/hero-dawn-*`): night under floodlights → gensets start (amber) → power out on the lines (blue) → sunrise, solar (gold) → batteries (teal); camera settles with the plant on the right. Plays once and holds on the last frame; lighter 1080p file on phones; reduced motion shows the last frame as a still; slight push-in on scroll. Services bar with energy-colour dots at the bottom. Headline "CNG powers ___." rolls through `heroWords` in `src/pages/Home.tsx` (progress, cities, mines, business, industry), each held ~2.4 s, looping back to "progress"; paused off screen; static "progress" under reduced motion.
- How it works: pins on ≥960px at its natural height, locking when centred in the screen (a forced 100vh height left empty bands above and below on tall screens); the five stage renders (survey, deploy, connect, operate, evolve) crossfade as you scroll, chapter text, stage badge and energy-gradient rail follow. Scrubbed without pinning on mobile; reduced motion shows the finished plant.
- Who we serve (`src/current/Serve.tsx`, `serveArt.ts`): a night scene each for cities, mines and events; the plant's cable runs underground and each place lights up as it passes, then slow ambient motion (paused off screen). Reduced motion shows every scene lit and still.
- Removed from the home page by the owner on 17 Dec 2026: the Built to evolve scene (`EvolveScene.tsx`), the Footprint section (`HubMap.tsx`) and the ribbon after How it works. The files and copy are kept, unused.
- How it works → Who we serve (`src/current/Handoff.tsx`): three thin wires leave the plant on pylons, drawn by scroll, and fade above the city. Complete and still under reduced motion.
- Hero headline rolls once through sites and industries and stops on "progress" (owner's order, 17 Dec 2026). Reduced motion shows "progress". Keep French words short: long ones run off small phones.
- "Day and night, our own crews…" (`src/current/DayNight.tsx`): the sun crosses and sets, the moon rises and the floodlights come on over a line-drawn plant, by scroll. It replaced the 3D night render, which the owner felt did not fit the theme (17 Dec 2026). Reduced motion: sun and moon both up, still. Copy v3 took it out; the owner asked for it back the same day (18 Dec 2026), now between Who we serve and Why CNG.
- "What will CNG power next?" on the home page (`src/current/NextSite.tsx`): a skyline of light that turns from city to mine to festival to an empty plot marked "Your site", and round again. It stands beside the words in one screen from 1000px up (owner asked to see it without scrolling), under them below that. Stops off screen; reduced motion shows the city, still.
- Header hides on scroll down and shows on scroll up. Dashed lines fade in (drawing them would remove the dashes).

## Status (Dec 2026)
- Homepage copy was written before the full business context was available. Revisit it against docs/company-profile.md: lead with power rental and O&M as the core, mining/industrial as the growth focus, and hybrid as the evolution.
- Homepage built and working on desktop and mobile. No console errors.
- **Open decisions:** logo direction (A "Stacks" bars mark, B "Current" wordmark with power-line underline, C "Horizon" sun + bolt); whether to add a **French version** (recommended, since francophone West African clients and governments expect it).
- **Waiting on the owner for:** real stats, 2–3 showable projects, office address / phone, photos.
- **Hosting (live since Dec 2026):** GitHub `ayoubchris/cng-website` (private), branch `main` → Cloudflare Pages project `cng-website` (build `npm run build`, output `dist`, Node from `.nvmrc`) → https://cngpowers.com and www (DNS on Cloudflare, two proxied CNAMEs to `cng-website-b3p.pages.dev`). **Every push to `main` deploys to the live site**, so push only owner-approved work. The domain has no MX records: email on cngpowers.com is not set up yet.
- **Next:** the Solutions, About/Leadership and Contact (working form) pages, a French toggle, and later possibly a CMS (e.g. Sanity) for projects and news.

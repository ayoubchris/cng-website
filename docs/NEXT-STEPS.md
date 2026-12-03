# Next steps for cngpowers.com (parked 2026-12-03)

Written after the "In Sync" audit and fixes on branch `concept/in-sync`. Ordered by impact on winning work.

## 1. Make enquiries reach someone (most urgent)
- cngpowers.com has no MX records, so mail to info@cngpowers.com bounces. Every "Request power" / "Email our team" click currently goes nowhere.
- Owner action: turn on **Cloudflare Email Routing** to forward info@cngpowers.com to an inbox they already use.
- Build: a short **enquiry form** (site type, load needed, duration, timing, location) sent through a Cloudflare Pages Function, replacing the mailto links.

## 2. French version
- Francophone buyers (mines, utilities, ministries) read French first. Build a language switch and a first translation; a native speaker reviews before it goes live.

## 3. Replace placeholders with real proof (needs the owner)
- 4 real stats: projects delivered, countries served, years of experience, team size.
- 2–3 showable projects (client names optional, e.g. "Gold mine, prime power, [year]").
- Real photos of CNG's own equipment and crews.

## 4. What procurement looks for (needs the owner)
- Safety / HSE section: approach and certifications actually held.
- Equipment overview: the kinds of kit in the fleet, with no generation figures.
- Downloadable capability statement (PDF) for tender files.

## 5. Speed and search (no owner input needed)
- Measure load time on a mid-range phone; the hero film and renders are the heavy parts.
- Structured data (Organization) and a proper social-share image.

## Leftovers from the audit
- Remove "View all projects →" until a projects page exists (it links to itself).
- How it works on phones: five full-width pictures make the phone page ~15,100px long; consider a swipeable row of stages.
- "Synchronizing" status uses diesel amber; give status its own colour so energy colours keep one meaning each.
- Accessibility: a manual pass with a real screen reader (NVDA / VoiceOver) is still to do.

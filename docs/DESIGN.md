# DESIGN.md — CNG homepage concept "In Sync"

Status: concept for the owner's approval (branch `concept/in-sync`, not on the live site).

## The idea

Before a generator can feed a plant, it has to be **synchronized**: its frequency and phase are brought into line with the bus, the synchroscope needle slows to twelve o'clock, and only then does the breaker close. That moment, chaos settling into one steady 50 Hz, is what CNG sells: many machines, one dependable supply.

So the whole site behaves like a plant coming online:

1. **Black start** (first visit only, about 2.5 s, skippable). A dark control panel. A synchroscope needle spins, slows and locks at twelve. The readout climbs to 50.0 Hz, the status changes from "Synchronizing" to "In sync · breaker closed", and a thin line of blue light opens into the hero film. The film starts only then, so every visitor sees the night-to-dawn switch-on from its first frame.
2. **Ignition** (hero). The existing dawn film and the "CNG powers ___." headline, which rolls through its words once and rests on "progress". Each word has one energy colour: progress blue, cities aqua, mines amber, concerts gold, industry teal.
3. **Anatomy of a plant** (new, pinned on desktop). The finished plant from the film's last frame. Its midnight background lightens toward the band. As you scroll (about two-thirds of a screen per part), the view moves in on each part in turn (generator sets, fuel storage, switchgear and transformer, solar field, battery storage, power out), with a numbered caption in that energy's colour. It ends by pulling back to show every part pinned at once.
4. **"CNG powers …" band** (new). Two rows of large type that slide in opposite directions as you scroll: mines, cities, factories, telecoms, hotels, banks, utilities, progress. Driven by scroll only, so it never moves by itself. Its background lightens from night to pre-dawn navy, handing over to the morning statement, so the dark run sits right after the dawn hero and the "one day at the plant" order holds.
5. **Statement** (morning). Words darken one by one as you scroll.
6. The rest of the page continues as before (services, how it works, who we serve, why CNG, footprint, projects, contact).
7. **Sync dial** (persistent, desktop ≥1400px only, so it sits in the page margin and never covers text). A small synchroscope in the bottom-left corner; the current chapter name and readout open out on hover. Its needle drifts off twelve as you scroll and settles back to twelve, "In sync", when you reach Contact. The page itself ends synchronized.

## Where the ideas come from

| Source | What we took | What we left |
| --- | --- | --- |
| motionsites.ai "Crane Lift" | One hero object, a dimensioned technical diagram, a large keyword band | The crane/stone story and its art |
| getdesign.ai "Airform" DESIGN.md | A pinned scroll that breaks a product into its parts; the word-by-word statement; light numerals; this document's format | The all-white palette (owner wants colour) |
| igloo.inc, lusion.co | Scroll as the camera: the page moves through one continuous scene | Heavy live WebGL and cursor effects |
| Tesla Megapack page | Industrial equipment presented like a premium product | Their photography and branding |
| Power-plant control rooms (synchroscope) | The black start, the sync dial, mono readouts | Nothing: this one is ours |

## Visual language (unchanged tokens, new uses)

- Colours: navy `#0A2540`, midnight `#050C1A`; energy colours diesel `#FF9A2E`, solar `#FFD23F`, storage `#1FE0C0`, delivered blue `#3D9BFF`, water `#59D6FF`. Each part in the Anatomy section uses its energy's colour.
- Type: Space Grotesk for display, Inter for body, **JetBrains Mono for every readout** (Hz, phase, chapter numbers, "01 / 06").
- The band uses Space Grotesk at about 9vw, weight 600, alternating solid white and outlined (1px stroke) words, separated by a small energy-colour dot.
- Radii: cards 18–24px, chips 100px.

## Motion rules

- Calm and owned by the scroll. Nothing loops by itself, nothing follows the cursor, no bounce. The black start is the only timed sequence, it plays once per browser session, and a click or key skips it.
- Eases: `power2.out` for settles, `power3.out` for the needle locking, `none` for scrubbed motion.
- `prefers-reduced-motion`: no black start, no pinning, no zoom; the Anatomy section shows the plant with every part labelled, and the dial sits at twelve.
- Phones: no black start dial animation beyond 1.6 s, no sync dial, Anatomy shows the labelled plant and a numbered list instead of pinning.

## Do / Don't

- **Do:** treat the page as a plant coming online; use mono readouts sparingly; let energy colours carry meaning; keep every number a placeholder unless the owner supplied it.
- **Don't:** show MW, kVA or other generation figures; name places or the predecessor company; add busy particle effects or fast pulses; redraw or recolour the logo.

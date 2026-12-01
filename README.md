# cngpowers.com

The CNG website: React + Vite, with GSAP (ScrollTrigger, SplitText, DrawSVG), Lenis smooth scrolling and React Bits components.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production files in dist/
```

## Deploy on Cloudflare Pages (free)

1. Push this folder to a GitHub repo.
2. In Cloudflare: Workers & Pages → Create → Pages → connect the repo.
3. Build command: `npm run build` · Output directory: `dist`.
4. After the first deploy, open the project's **Custom domains** tab and add `cngpowers.com` and `www.cngpowers.com`.

## Where things live

- `src/App.tsx` holds all page sections and copy. Placeholders are in [brackets].
- `src/useMotion.ts` holds Lenis setup and every GSAP animation, with notes per section.
- `src/art/` holds the SVG illustrations (hero plant, hub-and-spoke map, project scenes).
- `src/components/reactbits/` holds the React Bits components (SplitText, SpotlightCard). See the license file there.
- `src/index.css` holds the colors, type and layout.

Animations switch off automatically for visitors who have "reduce motion" turned on in their device settings.

## Licenses

- GSAP: free under the Standard "No Charge" GSAP License, commercial use included (https://gsap.com/standard-license).
- Lenis: MIT.
- React Bits: MIT + Commons Clause. Free to use in this site; don't resell the components themselves.

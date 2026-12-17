import { StrictMode, useEffect, useRef, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../index.css';
import './night.css';
import { Logo } from '../components/Logo';
import { COLORS } from '../hero3d/state';

gsap.registerPlugin(ScrollTrigger);

/**
 * Concept test "Night falls. Nothing changes."
 * A pre-rendered Blender sequence (3d/scene/build_scene.py --anim dusk), drawn to a canvas and
 * scrubbed by scroll, Apple-style. Power is the product: the plant is the supporting actor,
 * the steady blue line of delivered power never changes.
 */
const FRAMES = 180;
const frameUrl = (i: number) => `media/dusk/d-${String(i + 1).padStart(3, '0')}.webp`;

// beats on the 0..1 timeline of the sequence; they match the keyframes in setup_dusk()
const beats = [
  { from: 0.02, to: 0.27, color: COLORS.solar, kicker: 'Sunset', text: 'Solar carries the site.' },
  { from: 0.32, to: 0.53, color: COLORS.storage, kicker: 'The sun drops', text: 'Storage takes the load.' },
  { from: 0.58, to: 0.74, color: COLORS.diesel, kicker: 'Dusk', text: 'The gensets pick up. Nothing flickers.' },
  { from: 0.77, to: 0.88, color: '#ffb46b', kicker: 'On the horizon', text: 'The grid dips.' }
];
// which source is carrying the load, for the indicator under the picture
const sources = [
  { key: 'solar', label: 'Solar', color: COLORS.solar, from: 0, to: 0.4 },
  { key: 'storage', label: 'Storage', color: COLORS.storage, from: 0.36, to: 0.8 },
  { key: 'gensets', label: 'Gensets', color: COLORS.diesel, from: 0.62, to: 1.01 }
];

function NightFalls() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let current = reduce ? FRAMES - 1 : 0;

    const draw = () => {
      // nearest frame already loaded, so scrolling ahead of the download never shows a blank
      let i = current;
      while (i > 0 && !imgs[i]?.complete) i--;
      const img = imgs[i];
      if (!img?.complete) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth * dpr;
      const h = cv.clientHeight * dpr;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      // cover-fit, anchored a little right of centre so the plant stays in frame on phones
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) * 0.55, (h - dh) / 2, dw, dh);
    };

    const load = (i: number) =>
      new Promise<void>(res => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = im.onerror = () => {
          imgs[i] = im;
          if (i === current || i < current) draw();
          res();
        };
        im.src = frameUrl(i);
      });

    // first and last frames first (the opening shot, and the still for reduced motion), then the rest in order
    let cancelled = false;
    (async () => {
      await load(current);
      if (reduce) return;
      for (let i = 1; i < FRAMES && !cancelled; i += 6) await Promise.all([0, 1, 2, 3, 4, 5].map(k => (i + k < FRAMES ? load(i + k) : null)));
    })();

    window.addEventListener('resize', draw);
    if (reduce) {
      root.current?.classList.add('is-still');
      return () => window.removeEventListener('resize', draw);
    }

    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const beatEls = root.current!.querySelectorAll<HTMLElement>('.nf-beat');
    const srcEls = root.current!.querySelectorAll<HTMLElement>('.nf-src');
    const endEl = root.current!.querySelector<HTMLElement>('.nf-end')!;
    const fade = (p: number, a: number, b: number, edge = 0.03) => Math.max(0, Math.min(1, (p - a) / edge, (b - p) / edge));

    const st = ScrollTrigger.create({
      trigger: '.nf-scroll',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: self => {
        const p = self.progress;
        const f = Math.min(FRAMES - 1, Math.round(p * (FRAMES - 1)));
        if (f !== current) {
          current = f;
          requestAnimationFrame(draw);
        }
        beats.forEach((b, i) => {
          const o = fade(p, b.from, b.to);
          beatEls[i].style.opacity = String(o);
          beatEls[i].style.transform = `translateY(${(1 - o) * 12}px)`;
        });
        sources.forEach((s, i) => srcEls[i].classList.toggle('is-on', p >= s.from && p < s.to));
        const e = Math.max(0, Math.min(1, (p - 0.9) / 0.06));
        endEl.style.opacity = String(e);
        endEl.style.transform = `translateY(${(1 - e) * 16}px)`;
      }
    });

    return () => {
      cancelled = true;
      st.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.removeEventListener('resize', draw);
    };
  }, []);

  return (
    <div ref={root} className="nf">
      <header className="nf-header">
        <a href="./" className="brand" aria-label="CNG home"><Logo /></a>
        <a href="#request" className="btn btn-primary btn-sm">Request power</a>
      </header>

      <main>
        <section className="nf-intro">
          <p className="nf-eyebrow">Power, handled</p>
          <h1 className="nf-title">The sun goes down.<br />Your site doesn't.</h1>
          <p className="nf-lead">Scroll through one evening at a site we power.</p>
        </section>

        {/* the sequence: a tall track with a sticky stage; scroll position picks the frame */}
        <section className="nf-scroll" aria-label="One evening at a CNG-powered site">
          <div className="nf-stage">
            <canvas ref={canvas} className="nf-canvas" role="img" aria-label="A CNG plant at sunset: solar carries the site, batteries take over as the sun drops, then the generator sets. Floodlights come on and the site stays lit while a town on the horizon briefly dims." />
            <div className="nf-shade" aria-hidden="true" />

            <ol className="nf-beats">
              {beats.map(b => (
                <li key={b.kicker} className="nf-beat" style={{ '--c': b.color } as CSSProperties}>
                  <span className="nf-kicker"><i />{b.kicker}</span>
                  <span className="nf-text">{b.text}</span>
                </li>
              ))}
            </ol>

            <div className="nf-end">
              <h2>Night falls.<br />Nothing changes.</h2>
            </div>

            <div className="nf-sources" aria-hidden="true">
              <span className="nf-src-label">Carrying the load</span>
              {sources.map(s => (
                <span key={s.key} className="nf-src" style={{ '--c': s.color } as CSSProperties}><i />{s.label}</span>
              ))}
              <span className="nf-delivered"><i />Delivered<span className="nf-long"> power · steady</span></span>
            </div>
          </div>
        </section>

        <section className="nf-promise">
          <p className="nf-figure">99.9<span>%</span></p>
          <p className="nf-figure-label">availability</p>
          <p className="nf-note">[Basis to confirm with the owner: measured across CNG plants, or contracted]</p>
          <p className="nf-lead dark">Sun, storage, diesel: whichever carries the load, your site sees one steady supply. Our crews make sure of it, day and night.</p>
        </section>

        <section id="request" className="nf-cta">
          <h2>Tell us what has to keep running.</h2>
          <a href="mailto:info@cngpowers.com" className="btn btn-light">Request power</a>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NightFalls />
  </StrictMode>
);

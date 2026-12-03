import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';
import { ONLINE_EVENT, isOnline } from './components/BlackStart';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);

// House style: calm, one-time motion. Lines draw in, content settles. Nothing loops, bounces or follows the cursor.
const EASE = 'power2.out';
const HEADER_OFFSET = -68;

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in step.
 * Lenis' respectReducedMotion (default) turns smoothing off for users who ask for less motion.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: HEADER_OFFSET } });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

/** Every scroll and load animation on the page, scoped to the root element. */
export function usePageMotion(scope: RefObject<HTMLElement | null>, { waitForOnline = false }: { waitForOnline?: boolean } = {}) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const header = document.querySelector<HTMLElement>('.site-header');
      const reduceNow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // ---- Header: rule appears once scrolled, hides on the way down, returns on the way up ----
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: self => {
          if (!header) return;
          const y = self.scroll();
          header.classList.toggle('is-scrolled', y > 8);
          header.classList.toggle('is-hidden', self.direction === 1 && y > 480);
        }
      });

      // ---- "CNG powers ___": the word follows the sector card in view ----
      const word = q('.powers-word')[0] as HTMLElement | undefined;
      const swapWord = (next: string) => {
        if (!word || word.textContent === next) return;
        if (reduceNow) {
          word.textContent = next;
          return;
        }
        gsap
          .timeline()
          .to(word, { autoAlpha: 0, y: -8, duration: 0.2, ease: 'power1.in', overwrite: true })
          .add(() => {
            word.textContent = next;
          })
          .fromTo(word, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: EASE });
      };

      const mm = gsap.matchMedia();
      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 960px)' },
        ctx => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };

          q('.sector').forEach(card => {
            ScrollTrigger.create({
              trigger: card,
              start: 'top 62%',
              end: 'bottom 62%',
              onToggle: self => {
                card.classList.toggle('is-active', self.isActive);
                if (self.isActive) swapWord((card as HTMLElement).dataset.word ?? '');
              }
            });
          });

          if (!motion) return;

          // ---- Hero: headline settles while the 3D site switches on behind it ----
          // after a black start, the headline waits for the breaker to close. This block re-runs when the
          // viewport crosses a breakpoint, so if the plant is already online it must not wait again.
          const wait = waitForOnline && !isOnline();
          const intro = gsap.timeline({ defaults: { ease: EASE }, paused: wait });
          const playIntro = () => intro.play();
          if (wait) window.addEventListener(ONLINE_EVENT, playIntro, { once: true });
          intro
            .from('.hero-label', { autoAlpha: 0, duration: 0.6 }, 0.2)
            .from('.hero-line', { y: 28, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 }, 0.35)
            .from('.hero-sub, .hero-actions', { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.9 }, 0.8)
            .from('.hs-cell', { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.12 }, 1.4);

          // "CNG powers ___.": a calm word roll, each word held a few seconds. It runs through the words once
          // and comes to rest on "progress" (WCAG 2.2.2: nothing moves by itself for long without a way to stop it).
          const roll = q('.roll-word')[0] as HTMLElement | undefined;
          const words = roll?.dataset.words?.split(',') ?? [];
          const colors = roll?.dataset.colors?.split(',') ?? [];
          if (roll && words.length > 1) {
            const loop = gsap.timeline({ delay: 1.6 });
            words.forEach((_, k) => {
              const next = words[(k + 1) % words.length];
              const nextColor = colors[(k + 1) % colors.length];
              loop
                .to(roll, { yPercent: -110, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, '+=2.4')
                .add(() => {
                  roll.textContent = next;
                  if (nextColor) roll.style.color = nextColor;
                })
                .fromTo(roll, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', immediateRender: false });
            });
            // no need to keep rolling once the hero is off screen
            ScrollTrigger.create({ trigger: '.hero3d', start: 'top bottom', end: 'bottom top', onToggle: s => (s.isActive ? loop.resume() : loop.pause()) });
          }

          // the hero film eases in slightly as you scroll away from it
          gsap.to('.hero-video', {
            scale: 1.06,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: { trigger: '.hero3d', start: 'top top', end: 'bottom top', scrub: true }
          });

          // ---- Anatomy of a plant: the camera moves in on each part, then pulls back to show them all ----
          const anatomyEl = q('.anatomy')[0] as HTMLElement | undefined;
          const layer = q('.anatomy-layer')[0] as HTMLElement | undefined;
          const pins = q('.anatomy .pin');
          const items = q('.ac-item');
          const acNum = q('.ac-num')[0] as HTMLElement | undefined;
          if (desktop && anatomyEl && layer) {
            anatomyEl.classList.add('is-pinned');
            const ZOOM = 1.9;
            // with the origin at the top-left, this translation puts point (x%, y%) in the centre of the frame
            const focus = (x: number, y: number) => ({
              scale: ZOOM,
              xPercent: gsap.utils.clamp(100 * (1 - ZOOM), 0, 100 * (0.5 - (ZOOM * x) / 100)),
              yPercent: gsap.utils.clamp(100 * (1 - ZOOM), 0, 100 * (0.5 - (ZOOM * y) / 100))
            });
            gsap.set(layer, { transformOrigin: '0 0' });
            gsap.set(pins, { autoAlpha: 0 });
            gsap.set(items, { autoAlpha: 0, y: 14 });
            // the caption never opens empty: part 01 is already showing when the section pins
            gsap.set(items[0], { autoAlpha: 1, y: 0 });
            const steps = pins.length;
            const at = new Array(steps).fill(0).map((_, i) => 0.4 + i);
            const tl = gsap.timeline({
              defaults: { ease: 'power2.inOut' },
              scrollTrigger: {
                trigger: anatomyEl,
                start: 'top top',
                // about two-thirds of a screen per part (was 4.5 screens in all, which felt slow)
                end: () => `+=${window.innerHeight * 3.6}`,
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
                invalidateOnRefresh: true
              },
              onUpdate: () => {
                // pins and labels keep their real size whatever the zoom
                layer.style.setProperty('--inv', String(1 / (gsap.getProperty(layer, 'scale') as number)));
                if (!acNum) return;
                const t = tl.time();
                const n = String(Math.max(1, at.filter(a => a <= t + 0.05).length)).padStart(2, '0');
                if (acNum.textContent !== n) acNum.textContent = n;
              }
            });
            pins.forEach((pin, i) => {
              const x = parseFloat((pin as HTMLElement).style.left);
              const y = parseFloat((pin as HTMLElement).style.top);
              tl.to(layer, { ...focus(x, y), duration: 0.6 }, at[i] - 0.4)
                .to(pin, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, at[i] - 0.05)
                .to(items[i], { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, at[i]);
              if (i > 0) tl.to(items[i - 1], { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power1.in' }, at[i] - 0.25);
            });
            // pull back: the whole plant, every part pinned
            tl.to(items[steps - 1], { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power1.in' }, at[steps - 1] + 0.6)
              .to(layer, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.7 }, at[steps - 1] + 0.6)
              .to('.anatomy-caption', { autoAlpha: 0, duration: 0.3 }, '<')
              .to({}, { duration: 0.4 });
          }

          // ---- "CNG powers …" band: rows slide in opposite directions with the scroll ----
          gsap.fromTo('.band-row-1', { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.fromTo('.band-row-2', { xPercent: -26 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });

          // ---- Sync dial: the needle drifts off twelve and settles back, in sync, at Contact ----
          const dial = document.querySelector<HTMLElement>('.sync-dial');
          if (desktop && dial) {
            const needle = dial.querySelector('.sync-needle');
            const hzEl = dial.querySelector<HTMLElement>('.sd-hz b');
            const stateEl = dial.querySelector<HTMLElement>('.sd-state');
            gsap.set(needle, { svgOrigin: '0 0', rotation: -140 });
            ScrollTrigger.create({
              start: 0,
              end: 'max',
              onUpdate: self => {
                const p = self.progress;
                // a slow sway that narrows as the page goes on, landing exactly on twelve at the end
                const off = (1 - p) * (1 - p);
                const angle = -140 * off + Math.sin(p * Math.PI * 6) * 26 * off;
                gsap.to(needle, { rotation: angle, svgOrigin: '0 0', duration: 0.6, ease: 'power2.out', overwrite: true });
                const locked = p > 0.985;
                // the readout climbs steadily with the page and only reads 50.0 once it is locked at Contact
                if (hzEl) hzEl.textContent = locked ? '50.0' : Math.min(49.9, 49.2 + 0.8 * p).toFixed(1);
                dial.classList.toggle('is-locked', locked);
                dial.classList.toggle('is-visible', self.scroll() > window.innerHeight * 0.6);
                if (stateEl) stateEl.textContent = locked ? 'In sync' : 'Synchronizing';
              }
            });
          }

          // ---- Generic reveals ----
          gsap.set('[data-reveal]', { autoAlpha: 0, y: 24 });
          ScrollTrigger.batch('[data-reveal]', {
            start: 'top 88%',
            once: true,
            onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: EASE })
          });

          gsap.from('.stat-rule', {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 0.9,
            ease: 'power2.inOut',
            stagger: 0.1,
            scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true }
          });

          // ---- How it works ----
          // Desktop: the section locks and the five stage renders build the site up as you scroll.
          // Phones: no locking (it fought the scroll); each stage is its own card that settles in as it arrives.
          const how = q('.how')[0] as HTMLElement;
          const chapterEls = q('.chapter');
          const shots = q('.how-shot');
          const stageNum = q('.stage-num')[0] as HTMLElement | undefined;

          if (!desktop) {
            gsap.set(chapterEls, { autoAlpha: 0, y: 24 });
            ScrollTrigger.batch(chapterEls, {
              start: 'top 88%',
              once: true,
              onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.8, ease: EASE })
            });
          }

          if (desktop) {
            how.classList.add('is-pinned');
            const marks = [0, 1, 2, 3, 4];
            const tl = gsap.timeline({
              defaults: { ease: 'power1.inOut' },
              // the section keeps its natural height and locks when it is centred in the screen,
              // so no empty band appears above or below it on tall screens
              scrollTrigger: {
                trigger: how,
                start: () => (how.offsetHeight >= window.innerHeight ? 'top top' : 'center center'),
                end: '+=3400',
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true
              },
              onUpdate: () => {
                if (!stageNum) return;
                const stage = String(Math.min(5, Math.floor(tl.progress() * 5) + 1)).padStart(2, '0');
                if (stageNum.textContent !== stage) stageNum.textContent = stage;
              }
            });

            // each stage fades in over the previous one, settling from a slight zoom
            gsap.set(shots, { autoAlpha: (i: number) => (i === 0 ? 1 : 0) });
            shots.forEach((shot, i) => {
              if (i === 0) {
                tl.fromTo(shot, { scale: 1.04 }, { scale: 1, duration: 0.8, ease: 'none' }, 0);
                return;
              }
              tl.fromTo(shot, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power1.out' }, marks[i] - 0.15);
            });
            tl.to({}, { duration: 0.6 }, marks[4]);

            gsap.set(chapterEls, { autoAlpha: (i: number) => (i === 0 ? 1 : 0), y: (i: number) => (i === 0 ? 0 : 16) });
            chapterEls.forEach((el, i) => {
              if (i === 0) return;
              tl.to(chapterEls[i - 1], { autoAlpha: 0, y: -16, duration: 0.2, ease: 'power1.in' }, marks[i] - 0.12).to(
                el,
                { autoAlpha: 1, y: 0, duration: 0.25, ease: EASE },
                marks[i] + 0.05
              );
            });
            tl.fromTo('.how-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
          }

          // ---- Why CNG: rules draw across ----
          gsap.from('.reason-rule', {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 1,
            ease: 'power2.inOut',
            stagger: 0.12,
            scrollTrigger: { trigger: '.reasons', start: 'top 85%', once: true }
          });

          // ---- Footprint: figure 03 is drawn from the hub outward ----
          gsap
            .timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: '.hub-art', start: 'top 75%', once: true } })
            .from('.hub-art .hub-core', { autoAlpha: 0, duration: 0.5 })
            .from('.hub-art .hub-spoke', { drawSVG: 0, duration: 0.7, stagger: 0.06, ease: 'power1.inOut' }, '-=0.1')
            .from('.hub-art .hub-node, .hub-art .hub-spoke-dashed', { autoAlpha: 0, duration: 0.4, stagger: 0.06 }, '-=0.4');

          // ---- Projects: cards uncover upward ----
          gsap.fromTo(
            '.project-card',
            { clipPath: 'inset(12% 0% 0% 0%)', autoAlpha: 0 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              autoAlpha: 1,
              duration: 0.9,
              ease: EASE,
              stagger: 0.1,
              scrollTrigger: { trigger: '.projects-grid', start: 'top 85%', once: true }
            }
          );

          // ---- Sync dial chapter names: created last, once every pin has its spacer ----
          if (desktop && dial) {
              q('[data-chapter]').forEach(sec => {
                ScrollTrigger.create({
                  // a pinned section is measured by its spacer, which spans its whole pinned scroll
                  trigger: sec.parentElement?.classList.contains('pin-spacer') ? sec.parentElement : sec,
                  start: 'top 50%',
                  end: 'bottom 50%',
                  onToggle: self => {
                    const chapterEl = document.querySelector<HTMLElement>('.sd-chapter');
                    if (self.isActive && chapterEl) chapterEl.textContent = (sec as HTMLElement).dataset.chapter ?? '';
                  }
                });
              });
          }

          return () => {
            window.removeEventListener(ONLINE_EVENT, playIntro);
            how.classList.remove('is-pinned');
            q('.anatomy')[0]?.classList.remove('is-pinned');
          };
        }
      );

      // Components create their own triggers first; put every trigger back in page order, then measure.
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope }
  );
}

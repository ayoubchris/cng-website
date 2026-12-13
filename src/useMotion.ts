import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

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
export function usePageMotion(scope: RefObject<HTMLElement | null>) {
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
          const menuOpen = header.querySelector('.mobile-menu.is-open');
          header.classList.toggle('is-hidden', !menuOpen && self.direction === 1 && y > 480);
        },
        // a refresh (resize, or a filter changing the page height) can report a stale scroll
        // mid-measure: read the real position again on the next frame
        onRefresh: () => requestAnimationFrame(() => header?.classList.toggle('is-scrolled', window.scrollY > 8))
      });

      // ---- Header: dark glass while a dark section (marked data-dark) is under it ----
      // Measured from the sections' live positions, so it stays right after a resize or a jump.
      const darks = Array.from(document.querySelectorAll<HTMLElement>('main [data-dark], footer[data-dark]'));
      if (header && darks.length) {
        const setDark = () => {
          const line = header.offsetHeight / 2;
          const over = darks.some(d => {
            const r = d.getBoundingClientRect();
            return r.top <= line && r.bottom > line;
          });
          // over the home hero the header stays clear until you scroll (its own transparent state)
          header.classList.toggle('on-dark', over);
        };
        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: setDark, onRefresh: () => requestAnimationFrame(setDark) });
        setDark();
      }

      // ---- Header: the link for the section in view stays underlined ----
      document.querySelectorAll<HTMLAnchorElement>('.main-nav a[href^="#"]').forEach(link => {
        const target = document.querySelector(link.getAttribute('href') ?? '');
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: self => {
            link.classList.toggle('is-current', self.isActive);
            if (self.isActive) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          }
        });
      });

      // ---- "CNG powers ___": the word follows the sector card in view ----
      const word = q('.powers-word')[0] as HTMLElement | undefined;
      const swapWord = (next: string, color?: string) => {
        if (!word || word.textContent === next) return;
        const paint = () => color && word.style.setProperty('--c', color);
        if (reduceNow) {
          word.textContent = next;
          paint();
          return;
        }
        gsap
          .timeline()
          .to(word, { autoAlpha: 0, y: -8, duration: 0.2, ease: 'power1.in', overwrite: true })
          .add(() => {
            word.textContent = next;
            paint();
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
                if (self.isActive) swapWord((card as HTMLElement).dataset.word ?? '', (card as HTMLElement).dataset.color);
              }
            });
          });

          if (!motion) return;

          const has = (sel: string) => q(sel).length > 0;

          // ---- Generic reveals ----
          gsap.set('[data-reveal]', { autoAlpha: 0, y: 24 });
          ScrollTrigger.batch('[data-reveal]', {
            start: 'top 88%',
            once: true,
            onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: EASE }),
            // a jump past a block (menu link, back button) still shows it when you scroll back up to it
            onEnterBack: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: EASE })
          });


          // ---- Inner pages: the title rises, the picture behind it settles ----
          if (has('.page-hero')) {
            gsap
              .timeline({ defaults: { ease: EASE } })
              .from('.page-hero-label', { autoAlpha: 0, duration: 0.6 }, 0.15)
              .from('.page-hero-img', { scale: 1.08, autoAlpha: 0, duration: 1.6, ease: 'power2.out' }, 0);
            if (has('.page-hero-img')) {
              gsap.to('.page-hero-img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: true } });
            }
          }

          // ---- Pictures marked data-clip open from the bottom edge as they arrive, once ----
          q('[data-clip]').forEach(box => {
            const img = (box as HTMLElement).querySelector('img');
            gsap
              .timeline({ scrollTrigger: { trigger: box, start: 'top 85%', once: true } })
              .fromTo(box, { clipPath: 'inset(18% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out' })
              .fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0);
          });

          // ---- Services page: the lifecycle line draws across ----
          if (has('.cycle-line')) {
            gsap.from('.cycle-line', { ...(desktop ? { scaleX: 0, transformOrigin: '0 50%' } : { scaleY: 0, transformOrigin: '50% 0' }), duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.cycle', start: 'top 80%', once: true } });
          }

          if (!has('.hero3d')) return;

          // ---- Hero: headline settles while the 3D site switches on behind it ----
          gsap
            .timeline({ defaults: { ease: EASE } })
            .from('.hero-label', { autoAlpha: 0, duration: 0.6 }, 0.2)
            .from('.hero-line', { y: 28, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 }, 0.35)
            .from('.hero-sub, .hero-actions', { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.9 }, 0.8)
            .from('.hs-cell', { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.12 }, 1.4);

          // "CNG powers ___.": a calm word roll, each word held a few seconds, looping back to "progress"
          const roll = q('.roll-word')[0] as HTMLElement | undefined;
          const words = roll?.dataset.words?.split(',') ?? [];
          const tints = roll?.dataset.colors?.split(',') ?? [];
          if (roll && words.length > 1) {
            const loop = gsap.timeline({ repeat: -1, delay: 1.6 });
            words.forEach((_, k) => {
              const next = words[(k + 1) % words.length];
              const tint = tints[(k + 1) % words.length];
              loop
                .to(roll, { yPercent: -110, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, '+=2.4')
                .add(() => {
                  roll.textContent = next;
                  if (tint) roll.style.color = tint;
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

          // the headline lifts away as the page takes over, so the film is the last thing you see of the hero
          gsap.to('.hero3d-copy', {
            y: -72,
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.hero3d', start: 'top top', end: '65% top', scrub: true }
          });

          // ---- How it works ----
          // Desktop: the section locks and the five stage renders build the site up as you scroll.
          // Phones: no locking (it fought the scroll); each stage is its own card that settles in as it arrives.
          const how = q('.how')[0] as HTMLElement | undefined;
          if (!how) return;
          const chapterEls = q('.chapter');
          const shots = q('.how-shot');
          const stageNum = q('.stage-num')[0] as HTMLElement | undefined;
          const steps = q('.how-steps li');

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
                const n = Math.min(5, Math.floor(tl.progress() * 5) + 1);
                const stage = String(n);
                if (stageNum.textContent === stage) return;
                stageNum.textContent = stage;
                steps.forEach((step, k) => step.classList.toggle('is-active', k === n - 1));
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
          if (has('.reason-rule')) gsap.from('.reason-rule', {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 1,
            ease: 'power2.inOut',
            stagger: 0.12,
            scrollTrigger: { trigger: '.reasons', start: 'top 85%', once: true }
          });

          // ---- Night band: the plant drifts slowly as the page passes ----
          if (has('.night-band')) gsap.fromTo('.night-band img', { yPercent: -4 }, {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: { trigger: '.night-band', start: 'top bottom', end: 'bottom top', scrub: true }
          });

          return () => how.classList.remove('is-pinned');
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

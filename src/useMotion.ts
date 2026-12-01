import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, ScrambleTextPlugin, useGSAP);

const HEADER_OFFSET = -72;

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

const NIGHT = { sky: '#0A2540', hills: '#13355A', ground: '#0F2F52', road: '#173A60', pads: '#1B4169', lines: '#6F8FB3' };

/** Every scroll and load animation on the page, scoped to the root element. */
export function usePageMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const header = document.querySelector<HTMLElement>('.site-header');

      // ---- Header: solid once past the hero, hides on the way down, returns on the way up ----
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
      ScrollTrigger.create({
        trigger: '.hero',
        start: 'top bottom', // already active at scroll 0, so returning to the top restores the dark header
        end: 'bottom top+=72',
        onToggle: self => header?.classList.toggle('on-hero', self.isActive)
      });
      header?.classList.add('on-hero');

      // ---- Sector word swap (text changes in every mode; it only animates when motion is allowed) ----
      const word = q('.powers-word')[0] as HTMLElement | undefined;
      const reduceNow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const swapWord = (next: string) => {
        if (!word || word.textContent === next) return;
        if (reduceNow) {
          word.textContent = next;
          return;
        }
        gsap
          .timeline()
          .to(word, { yPercent: -100, autoAlpha: 0, duration: 0.25, ease: 'power2.in', overwrite: true })
          .add(() => {
            word.textContent = next;
          })
          .fromTo(word, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
      };

      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          desktop: '(min-width: 960px)',
          mobile: '(max-width: 959px)'
        },
        ctx => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean; mobile: boolean };

          // Sector cards drive the "CNG powers ___" word (desktop layout keeps the phrase sticky).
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

          // ---- Hero: status scrambles in, headline rises, schematic wires itself ----
          gsap.set('.hero-title', { autoAlpha: 1 });
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
          intro
            .from('.hero-status', { autoAlpha: 0, duration: 0.4 }, 0)
            .to('.hero-status .status-text', { duration: 1.2, scrambleText: { text: '{original}', chars: 'upperAndLowerCase', speed: 0.6 } }, 0)
            .from('.hero-line', { yPercent: 60, autoAlpha: 0, duration: 1, ease: 'power4.out', stagger: 0.12 }, 0.1)
            .from('.hero-sub, .hero-actions', { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.8 }, 0.5)
            .from('.panel', { autoAlpha: 0, y: 30, scale: 0.98, duration: 0.9 }, 0.3)
            .from('.corner', { scale: 0, autoAlpha: 0, stagger: 0.06, duration: 0.4, ease: 'back.out(3)' }, 0.8)
            .from('.d-gen', { x: -24, autoAlpha: 0, stagger: 0.12, duration: 0.6 }, 0.9)
            .from('.d-wire', { drawSVG: 0, duration: 0.7, stagger: 0.08, ease: 'power2.inOut' }, 1.2)
            .from('.d-breaker', { scale: 0, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.4, ease: 'back.out(3)' }, 1.4)
            .from('.d-xfmr', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2)' }, 1.7)
            .from('.d-site', { x: 24, autoAlpha: 0, duration: 0.6 }, 1.9)
            .from('.d-hyb', { autoAlpha: 0, y: 12, duration: 0.6 }, 2.1)
            .from('.d-label', { autoAlpha: 0, duration: 0.4, stagger: 0.03 }, 2.1)
            .from('.panel-live', { autoAlpha: 0, duration: 0.3 }, 2.4)
            .add(() => {
              // Current flows from each genset, through the bus and transformer, out to the site.
              q('.d-pulse').forEach((pulse, i) => {
                gsap.set(pulse, { autoAlpha: 1 });
                gsap.to(pulse, {
                  motionPath: { path: `#d-route-${pulse.getAttribute('data-route')}` },
                  duration: 2.4,
                  ease: 'none',
                  repeat: -1,
                  delay: i * 0.4
                });
              });
            }, 2.4);

          // Rotating word: progress → mines → cities → industry → progress …
          const words = q('.rotator-word');
          // y: 0 is pinned explicitly so a re-parsed transform can't leave a stray pixel offset behind.
          gsap.set(words, { autoAlpha: 1, y: 0, yPercent: (i: number) => (i === 0 ? 0 : 110) });
          const roll = gsap.timeline({ repeat: -1, delay: 2.6 });
          words.forEach((w, i) => {
            const next = words[(i + 1) % words.length];
            roll
              .to(w, { y: 0, yPercent: -110, duration: 0.55, ease: 'power3.in' }, '+=1.9')
              .fromTo(next, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.7, ease: 'power3.out' }, '<0.2');
          });

          gsap.to('.d-led', { opacity: 0.35, duration: 0.8, repeat: -1, yoyo: true, stagger: 0.3, ease: 'sine.inOut' });

          // Hero drifts as you scroll away.
          gsap.to('.hero-copy', {
            y: -60,
            autoAlpha: 0.15,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'center 40%', end: 'bottom top', scrub: true }
          });
          gsap.to('.panel', {
            y: -30,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
          });

          // ---- Ticker: endless loop whose speed and direction follow the scroll ----
          const loop = gsap.to('.ticker-track', { xPercent: -50, ease: 'none', duration: 36, repeat: -1 });
          loop.totalTime(loop.duration() * 50);
          ScrollTrigger.create({
            trigger: '.ticker',
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: self => {
              const dir = self.direction;
              const boost = gsap.utils.clamp(1, 7, Math.abs(self.getVelocity()) / 250);
              gsap.to(loop, {
                timeScale: dir * boost,
                duration: 0.2,
                overwrite: true,
                onComplete: () => {
                  gsap.to(loop, { timeScale: dir, duration: 0.9, ease: 'power2.out' });
                }
              });
            }
          });

          // ---- Generic reveals ----
          gsap.set('[data-reveal]', { autoAlpha: 0, y: 36 });
          ScrollTrigger.batch('[data-reveal]', {
            start: 'top 88%',
            once: true,
            onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.09, duration: 0.9, ease: 'power3.out' })
          });

          gsap.from('.stat-rule', {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 1,
            ease: 'power3.inOut',
            stagger: 0.1,
            scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true }
          });

          // ---- Site story: one scrubbed timeline, pinned on desktop ----
          const story = q('.story')[0] as HTMLElement;
          const chaptersEls = q('.chapter');
          const ticks = q('.story-tick');
          if (desktop) story.classList.add('is-pinned');

          gsap.set('.s-unit', { x: -900 });
          gsap.set('.s-tank', { x: -400 });
          gsap.set('.s-cable, .s-line', { drawSVG: 0 });
          gsap.set('.s-xfmr, .s-pole, .s-panel', { scaleY: 0, transformOrigin: '50% 100%' });
          gsap.set('.s-batt', { y: 60, autoAlpha: 0 });
          gsap.set('.s-crew', { y: 12, autoAlpha: 0 });

          const tl = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: desktop
              ? { trigger: story, start: 'top top', end: '+=4200', pin: true, scrub: 0.8, anticipatePin: 1 }
              : { trigger: '.story-art', start: 'top 85%', end: 'bottom 25%', scrub: 0.8 }
          });

          // 01 Arrive
          tl.addLabel('arrive', 0)
            .to('.s-tank', { x: 0, duration: 0.6 }, 'arrive')
            .to('.s-unit', { x: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, 'arrive+=0.1')
            .to('.s-stakes', { autoAlpha: 0, duration: 0.3 }, 'arrive+=0.7');
          // 02 Connect
          tl.addLabel('connect', 1.2)
            .to('.s-cable', { drawSVG: '100%', duration: 0.5, stagger: 0.06 }, 'connect')
            .to('.s-xfmr', { scaleY: 1, duration: 0.4, ease: 'back.out(2)' }, 'connect+=0.3')
            .to('.s-pole', { scaleY: 1, duration: 0.4, stagger: 0.12 }, 'connect+=0.45')
            .to('.s-line', { drawSVG: '100%', duration: 0.6, ease: 'power1.inOut' }, 'connect+=0.7');
          // 03 Operate
          tl.addLabel('operate', 2.4)
            .to('.s-led', { fill: '#2FBF71', duration: 0.2, stagger: 0.1 }, 'operate')
            .to('.s-smoke', { opacity: 1, duration: 0.3 }, 'operate+=0.1')
            .to('.s-flow', { opacity: 1, duration: 0.4 }, 'operate+=0.3')
            .to('.s-crew', { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.15 }, 'operate+=0.2');
          // 04 Go hybrid
          tl.addLabel('hybrid', 3.6)
            .to('.s-panel', { scaleY: 1, duration: 0.35, stagger: 0.08, ease: 'back.out(1.6)' }, 'hybrid')
            .to('.s-batt', { y: 0, autoAlpha: 1, duration: 0.5 }, 'hybrid+=0.4');
          // 05 Lights on
          tl.addLabel('night', 4.8)
            .to('.s-sky', { fill: NIGHT.sky, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-hills', { fill: NIGHT.hills, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-ground', { fill: NIGHT.ground, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-road', { fill: NIGHT.road, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-pads', { fill: NIGHT.pads, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-poles', { fill: NIGHT.lines, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-line, .s-frame', { stroke: NIGHT.lines, duration: 0.8, ease: 'none' }, 'night')
            .to('.s-sun', { y: 260, autoAlpha: 0, duration: 0.8, ease: 'power1.in' }, 'night')
            .to('.s-moon', { opacity: 1, duration: 0.5 }, 'night+=0.4')
            .to('.s-stars', { opacity: 1, duration: 0.5 }, 'night+=0.5')
            .to('.s-win', { fill: '#F6C453', duration: 0.2, stagger: 0.06 }, 'night+=0.5')
            .to('.s-lamp', { opacity: 0.22, duration: 0.4 }, 'night+=0.6')
            .to({}, { duration: 0.6 });

          if (desktop) {
            const marks = [0, 1.2, 2.4, 3.6, 4.8];
            const total = tl.duration();
            gsap.set(chaptersEls, { autoAlpha: (i: number) => (i === 0 ? 1 : 0), y: (i: number) => (i === 0 ? 0 : 24) });
            chaptersEls.forEach((el, i) => {
              if (i > 0) {
                tl.to(chaptersEls[i - 1], { autoAlpha: 0, y: -24, duration: 0.25, ease: 'power2.in' }, marks[i] - 0.15)
                  .to(el, { autoAlpha: 1, y: 0, duration: 0.3 }, marks[i] + 0.05);
              }
              tl.to(ticks[i], { color: '#FFFFFF', duration: 0.1 }, marks[i]);
            });
            tl.fromTo('.story-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: total }, 0);
          } else {
            gsap.from(chaptersEls, {
              autoAlpha: 0,
              y: 24,
              stagger: 0.12,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: '.story-chapters', start: 'top 85%', once: true }
            });
          }

          // ---- Why CNG: rules draw across ----
          gsap.from('.reason-rule', {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 1.1,
            ease: 'power3.inOut',
            stagger: 0.15,
            scrollTrigger: { trigger: '.reasons', start: 'top 85%', once: true }
          });

          // ---- Footprint: spokes draw out from the hub, nodes pop in ----
          gsap
            .timeline({ scrollTrigger: { trigger: '.hub-art', start: 'top 75%', once: true } })
            .from('.hub-art .hub-core', { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2)' })
            .from('.hub-art .hub-spoke', { drawSVG: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out' }, '-=0.2')
            .from('.hub-art .hub-node', { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.5, ease: 'back.out(2.5)' }, '-=0.5')
            .from('.hub-art .hub-pulses', { autoAlpha: 0, duration: 0.4 });

          // ---- Projects: cards wipe up, art drifts ----
          gsap.fromTo(
            '.project-card',
            { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              duration: 1.1,
              ease: 'power4.out',
              stagger: 0.12,
              scrollTrigger: { trigger: '.projects-grid', start: 'top 85%', once: true }
            }
          );
          q('.project-art svg').forEach(el => {
            gsap.fromTo(el, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
          });

          return () => story.classList.remove('is-pinned');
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

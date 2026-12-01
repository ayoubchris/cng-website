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

          // ---- Hero: headline settles, then figure 01 is drawn ----
          gsap
            .timeline({ defaults: { ease: EASE } })
            .from('.hero .label', { autoAlpha: 0, duration: 0.5 }, 0)
            .from('.hero-line', { y: 28, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.1)
            .from('.hero-sub, .hero-actions', { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.8 }, 0.45)
            .from('.hero-figure', { autoAlpha: 0, duration: 0.6 }, 0.3)
            .from('.hero-figure .d-line', { drawSVG: 0, duration: 1.1, stagger: 0.025, ease: 'power1.inOut' }, 0.6)
            .from('.hero-figure .d-label, .hero-figure .d-fade', { autoAlpha: 0, duration: 0.5, stagger: 0.04 }, 1.4)
            .from('.hero-figure .d-callout', { autoAlpha: 0, duration: 0.5, stagger: 0.12 }, 1.7)
            .from('.legend li', { autoAlpha: 0, x: -8, duration: 0.5, stagger: 0.08 }, 1.8)
            .from('.tb-cell', { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.08 }, 0.9);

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

          // ---- How it works: figure 02 is drawn stage by stage (pinned and scrubbed on desktop) ----
          const how = q('.how')[0] as HTMLElement;
          const chapterEls = q('.chapter');
          const stageNum = q('.stage-num')[0] as HTMLElement | undefined;
          if (desktop) how.classList.add('is-pinned');

          const marks = [0, 1, 2, 3, 4];
          const tl = gsap.timeline({
            defaults: { ease: 'power1.inOut' },
            scrollTrigger: desktop
              ? { trigger: how, start: 'top top', end: '+=3400', pin: true, scrub: 0.6, anticipatePin: 1 }
              : { trigger: '.how-art', start: 'top 80%', end: 'bottom 30%', scrub: 0.6 },
            onUpdate: () => {
              if (!stageNum) return;
              const stage = String(Math.min(5, Math.floor(tl.progress() * 5) + 1)).padStart(2, '0');
              if (stageNum.textContent !== stage) stageNum.textContent = stage;
            }
          });

          tl.addLabel('survey', marks[0])
            .from('.st-survey .st-draw', { drawSVG: 0, duration: 0.6, stagger: 0.04 }, 'survey')
            .from('.st-survey text, .st-survey rect[fill^="url"], .st-pads', { autoAlpha: 0, duration: 0.3 }, 'survey+=0.3');
          tl.addLabel('deploy', marks[1])
            .from('.st-tank rect, .st-tank path, .st-unit rect, .st-unit path', { drawSVG: 0, duration: 0.5, stagger: 0.015 }, 'deploy')
            .to('.st-pads', { autoAlpha: 0.35, duration: 0.3 }, 'deploy+=0.4');
          tl.addLabel('connect', marks[2])
            .from('.st-connect .st-draw', { drawSVG: 0, duration: 0.4, stagger: 0.05 }, 'connect')
            .from('.st-xfmr rect, .st-xfmr path', { drawSVG: 0, duration: 0.4 }, 'connect+=0.2')
            .from('.st-poles .st-draw', { drawSVG: 0, duration: 0.3, stagger: 0.1 }, 'connect+=0.4')
            .from('.st-line', { drawSVG: 0, duration: 0.4 }, 'connect+=0.55');
          tl.addLabel('operate', marks[3])
            .from('.st-callout path', { drawSVG: 0, duration: 0.3, stagger: 0.1 }, 'operate')
            .from('.st-callout circle, .st-callout text', { autoAlpha: 0, duration: 0.3, stagger: 0.03 }, 'operate+=0.15');
          tl.addLabel('evolve', marks[4])
            .from('.st-panel path', { drawSVG: 0, duration: 0.5, stagger: 0.02 }, 'evolve')
            .from('.st-bess rect, .st-bess path:not(.st-tie)', { drawSVG: 0, duration: 0.4 }, 'evolve+=0.3')
            .from('.st-bess text, .st-tie', { autoAlpha: 0, duration: 0.2 }, 'evolve+=0.6')
            .to({}, { duration: 0.5 });

          if (desktop) {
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

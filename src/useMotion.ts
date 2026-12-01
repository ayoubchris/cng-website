import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lenis smooth scrolling, synced to GSAP's ticker so ScrollTrigger stays in step. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href^="#"]');
      const id = link?.getAttribute('href');
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -64, duration: 1.2 });
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

/** Every scroll and load animation on the page, scoped to the root element. */
export function usePageMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const header = document.querySelector<HTMLElement>('.site-header');

      // Header: gains a shadow once scrolled, hides on the way down, returns on the way up.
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

      if (reduced()) return;
      const mm = gsap.matchMedia();

      // ---- Hero: headline, copy, then the plant assembles itself ----
      const split = SplitText.create('.hero-title', { type: 'words', mask: 'words' });
      const art = '.hero-art';
      gsap.set('.hero-title', { autoAlpha: 1 });
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from(split.words, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.07 }, 0.1)
        .from('.hero-eyebrow', { y: 12, autoAlpha: 0, duration: 0.5 }, 0)
        .from('.hero-sub, .hero-actions', { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.8 }, 0.45)
        .from(`${art}`, { autoAlpha: 0, y: 30, duration: 0.8 }, 0.2)
        .from(`${art} .g-sun`, { scale: 0.3, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(2)' }, 0.5)
        .from(`${art} .g-solar > g`, { y: 18, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, 0.6)
        .from(`${art} .g-tank`, { x: -40, autoAlpha: 0, duration: 0.6 }, 0.75)
        .from(`${art} .g-unit`, { y: -70, autoAlpha: 0, stagger: 0.14, duration: 0.8, ease: 'bounce.out' }, 0.85)
        .from(`${art} .g-xfmr, ${art} .g-pole`, { y: 30, autoAlpha: 0, stagger: 0.12, duration: 0.6 }, 1.35)
        .from(`${art} .g-mine`, { y: 30, autoAlpha: 0, duration: 0.6 }, 1.5)
        .from(`${art} .g-line`, { drawSVG: 0, duration: 0.9, ease: 'power2.inOut' }, 1.75)
        .from(`${art} .g-flow`, { autoAlpha: 0, duration: 0.4 }, 2.5)
        .from('.hero-chip', { y: -12, autoAlpha: 0, scale: 0.9, duration: 0.6, ease: 'back.out(2)' }, 2.5);

      // Hero parallax as you scroll away.
      gsap.to(`${art} .g-sun`, {
        y: 70,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.hero-copy', {
        y: -40,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'center 40%', end: 'bottom top', scrub: true }
      });

      // ---- Generic reveals ----
      gsap.set('[data-reveal]', { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        once: true,
        onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.09, duration: 0.9, ease: 'power3.out' })
      });

      // Stat rules draw in.
      gsap.from('.stat-rule', {
        scaleX: 0,
        transformOrigin: '0 50%',
        duration: 1,
        ease: 'power3.inOut',
        stagger: 0.1,
        scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true }
      });

      // ---- On-site power: pinned walkthrough on wide screens ----
      mm.add('(min-width: 960px)', () => {
        const steps = gsap.utils.toArray<HTMLElement>('.onsite-step');
        gsap.set(steps, { autoAlpha: 0.22, y: 28 });
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '.onsite', start: 'top top', end: `+=${steps.length * 320}`, pin: true, scrub: 0.6 }
        });
        tl.fromTo('.onsite-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: steps.length }, 0);
        steps.forEach((step, i) => {
          tl.to(step, { autoAlpha: 1, y: 0, duration: 0.5 }, i);
          tl.to(step.querySelector('.onsite-icon'), { backgroundColor: '#0B63CE', color: '#FFFFFF', scale: 1.08, duration: 0.4 }, i + 0.15);
        });
        tl.to({}, { duration: 0.6 });
      });
      mm.add('(max-width: 959px)', () => {
        gsap.from('.onsite-step', {
          autoAlpha: 0,
          y: 30,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.onsite-steps', start: 'top 85%', once: true }
        });
      });

      // ---- How we work: rules draw across ----
      gsap.from('.work-rule', {
        scaleX: 0,
        transformOrigin: '0 50%',
        duration: 1.1,
        ease: 'power3.inOut',
        stagger: 0.15,
        scrollTrigger: { trigger: '.work-steps', start: 'top 85%', once: true }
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
        { clipPath: 'inset(100% 0% 0% 0% round 14px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          duration: 1.1,
          ease: 'power4.out',
          stagger: 0.12,
          scrollTrigger: { trigger: '.projects-grid', start: 'top 85%', once: true }
        }
      );
      gsap.utils.toArray<HTMLElement>('.project-art svg').forEach(el => {
        gsap.fromTo(
          el,
          { yPercent: 6 },
          { yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }
        );
      });

      return () => split.revert();
    },
    { scope }
  );
}

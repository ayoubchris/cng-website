import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Synchroscope } from './Synchroscope';

const SEEN_KEY = 'cng-black-start';

/** Whether the black start plays on this visit: once per browser session, never under reduced motion. */
export function shouldBlackStart() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return false;
  }
}

/** Fired on window when the plant is "online": the hero film and headline start then. */
export const ONLINE_EVENT = 'cng:online';

let online = false;
/** True once the black start has finished (or was skipped): late listeners must not wait for ONLINE_EVENT again. */
export const isOnline = () => online;

/**
 * Black start: the page opens like a generator being synchronized.
 * The needle spins, slows and locks at twelve, the readout climbs to 50.0 Hz,
 * the breaker closes and a line of light opens into the hero. Click or any key skips it.
 */
export function BlackStart({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(!active);

  useGSAP(
    () => {
      if (!active) return;
      const el = root.current!;
      const hz = el.querySelector<HTMLElement>('.bs-hz')!;
      const phase = el.querySelector<HTMLElement>('.bs-phase')!;
      const status = el.querySelector<HTMLElement>('.bs-status')!;
      const phone = window.matchMedia('(max-width: 759px)').matches;
      const spin = phone ? 1.3 : 2;
      const reading = { hz: 0 };

      document.documentElement.classList.add('is-starting');
      const finish = () => {
        try {
          sessionStorage.setItem(SEEN_KEY, '1');
        } catch {
          /* private mode: it just plays again next time */
        }
        document.documentElement.classList.remove('is-starting');
        online = true;
        window.dispatchEvent(new Event(ONLINE_EVENT));
        setDone(true);
      };

      const tl = gsap
        .timeline({ onComplete: finish })
        .from('.bs-panel', { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power2.out' })
        // the needle runs fast, slows and settles into the in-phase window at twelve
        .fromTo('.sync-needle', { rotation: -900, svgOrigin: '0 0' }, { rotation: 0, svgOrigin: '0 0', duration: spin, ease: 'power3.out' }, 0.15)
        .to(
          reading,
          {
            hz: 50,
            duration: spin,
            ease: 'power3.out',
            onUpdate: () => {
              hz.textContent = reading.hz.toFixed(1);
              phase.textContent = `${Math.round((1 - reading.hz / 50) * 180)}°`;
            }
          },
          0.15
        )
        .add(() => {
          status.textContent = 'In sync · breaker closed';
          el.classList.add('is-locked');
        })
        .to('.bs-panel', { autoAlpha: 0, duration: 0.35, ease: 'power1.in' }, '+=0.35')
        // a line of blue light opens into the page
        .fromTo('.bs-line', { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power2.inOut' }, '<0.1')
        // the curtain: the panel splits open from the line outward
        .to('.bs-top', { yPercent: -100, duration: 0.8, ease: 'power3.inOut' })
        .to('.bs-bottom', { yPercent: 100, duration: 0.8, ease: 'power3.inOut' }, '<')
        .to('.bs-line', { autoAlpha: 0, duration: 0.4 }, '<0.2');

      const skip = () => tl.progress(1);
      window.addEventListener('keydown', skip, { once: true });
      el.addEventListener('click', skip, { once: true });
      return () => {
        window.removeEventListener('keydown', skip);
        document.documentElement.classList.remove('is-starting');
      };
    },
    { scope: root }
  );

  if (done) return null;
  // phones and tablets have no keyboard to press and nothing to "click"
  const touchOnly = window.matchMedia('(hover: none)').matches;
  return (
    <div ref={root} className="black-start" aria-hidden="true">
      <div className="bs-top" />
      <div className="bs-bottom" />
      <div className="bs-line" />
      <div className="bs-panel">
        <div className="bs-kicker">Black start · Unit 01</div>
        <Synchroscope size={180} />
        <div className="bs-readouts">
          <div>
            <span>Frequency</span>
            <b><span className="bs-hz">0.0</span> Hz</b>
          </div>
          <div>
            <span>Phase</span>
            <b className="bs-phase">180°</b>
          </div>
        </div>
        <div className="bs-status">Synchronizing</div>
        <div className="bs-skip">{touchOnly ? 'Tap to skip' : 'Click or press any key to skip'}</div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { COLORS } from '../hero3d/state';
import { t } from '../i18n';
import { assetRoot, DAY_V } from '../site';
import { Pause, Play } from './Icons';

/**
 * "Built to evolve": one plant, one day.
 * A locked-camera film of the same plant from midnight to midnight, rendered once per setup (gensets, + solar, + storage)
 * with identical light, so the section can dissolve from one setup to the next at any hour. The day's power runs along
 * the foreground; dragging it moves the sun.
 *
 * The curves are a simple model (a mine-like load, a clear-sky sun), drawn for the idea, not from site data, and the
 * page says so. No figures are shown, only hours of the day. The film (3d/scene/build_scene.py, day_mix) uses the same
 * model, so the cables in the picture glow in step with the curve.
 */

type Source = 'diesel' | 'solar' | 'storage';
type Mix = Record<Source | 'charge', number[]>;

const STEP = 0.25; // hours between samples
const N = 24 / STEP;
const HOURS = Array.from({ length: N + 1 }, (_, i) => i * STEP);
const gauss = (h: number, mu: number, sd: number) => Math.exp(-((h - mu) ** 2) / (2 * sd * sd));
const LOAD = HOURS.map(h => 0.56 + 0.15 * gauss(h, 13, 3.6) + 0.07 * gauss(h, 19.5, 1.4));
const SUN = HOURS.map(h => (h > 6 && h < 18.5 ? Math.sin((Math.PI * (h - 6)) / 12.5) ** 1.4 : 0));

/** Handovers take a little while: ease the steps between batteries and gensets (the day wraps at midnight). */
const soften = (v: number[]) => {
  let a = v.slice(0, N);
  for (let pass = 0; pass < 3; pass++) a = a.map((x, i) => (a[(i + N - 1) % N] + 2 * x + a[(i + 1) % N]) / 4);
  return [...a, a[0]];
};

function mixFor(setup: number): Mix {
  const zero = HOURS.map(() => 0);
  if (setup === 0) return { solar: zero, storage: zero, diesel: [...LOAD], charge: zero };
  if (setup === 1) {
    // without storage a genset keeps spinning as reserve, so solar never carries the whole load
    const solar = soften(HOURS.map((_, i) => Math.min(LOAD[i] * 0.86, 0.86 * SUN[i])));
    return { solar, storage: zero, diesel: LOAD.map((l, i) => l - solar[i]), charge: zero };
  }
  // larger field plus batteries: midday surplus charges them, and they run the site after sunset
  const gen = SUN.map(s => 1.3 * s);
  const solar = HOURS.map((_, i) => Math.min(LOAD[i], gen[i]));
  const charge = HOURS.map((_, i) => gen[i] - solar[i]);
  let energy = charge.reduce((a, c) => a + c * STEP, 0) * 0.9;
  const storage = HOURS.map(() => 0);
  for (let k = 0; k < N && energy > 0; k++) {
    const i = (15 / STEP + k) % N; // from mid-afternoon onward, until the batteries are empty
    const deficit = LOAD[i] - solar[i];
    if (deficit <= 0) continue;
    storage[i] = Math.min(deficit, energy / STEP);
    energy -= storage[i] * STEP;
  }
  const soft = soften(storage).map((v, i) => Math.min(v, LOAD[i] - solar[i]));
  return { solar, storage: soft, diesel: LOAD.map((l, i) => Math.max(0, l - solar[i] - soft[i])), charge };
}

const MIXES = [0, 1, 2].map(mixFor);
const gensetShare = (m: Mix) => m.diesel.reduce((a, b) => a + b, 0) / LOAD.reduce((a, b) => a + b, 0);
const sample = (v: number[], h: number) => {
  const p = Math.min(N, Math.max(0, h / STEP));
  const i = Math.min(N - 1, Math.floor(p));
  return v[i] + (v[i + 1] - v[i]) * (p - i);
};

// ---- chart geometry: the day runs edge to edge, 0 to 1000 across, 0 to 100 up ----
const YMAX = 1.34;
const x = (i: number) => ((i / N) * 1000).toFixed(1);
const y = (v: number) => (100 - (v / YMAX) * 100).toFixed(2);
const line = (v: number[]) => v.map((a, i) => `${i ? 'L' : 'M'}${x(i)} ${y(a)}`).join('');
const band = (lo: number[], hi: number[]) => `${line(hi)}${lo.map((a, i) => `L${x(i)} ${y(a)}`).reverse().join('')}Z`;
const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i]);
const LAYERS = ['solar', 'storage', 'diesel', 'charge'] as const;
type Layer = (typeof LAYERS)[number];
const paths = (m: Mix): Record<Layer, string> => {
  const ss = add(m.solar, m.storage);
  return { solar: band(HOURS.map(() => 0), m.solar), storage: band(m.solar, ss), diesel: band(ss, add(ss, m.diesel)), charge: band(LOAD, add(LOAD, m.charge)) };
};
const lerpMix = (a: Mix, b: Mix, p: number) =>
  Object.fromEntries(LAYERS.map(k => [k, a[k].map((v, i) => v + (b[k][i] - v) * p)])) as Mix;

// ---- the day ----
const FILM_SECONDS = 12; // each film runs midnight to midnight in 12 s
const RATE = 1.2;
const DAWN = 4.5;
/** Where each setup's day comes to rest: the hour that shows what it adds. */
const REST = [19.5, 12.75, 19.5];
const SOURCES: Source[] = ['diesel', 'solar', 'storage'];
const setupHas = (s: Source, setup: number) => s === 'diesel' || (s === 'solar' ? setup >= 1 : setup >= 2);
const clock = (h: number) => {
  const m = Math.round((h % 24) * 6) * 10; // ten-minute steps
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Who carries the site at this hour, and what each part of the plant is doing. */
function readDay(setup: number, h: number) {
  const m = MIXES[setup];
  const load = sample(LOAD, h);
  const part = (s: Source) => sample(m[s], h) / load;
  const on = SOURCES.filter(s => part(s) > 0.04).sort((a, b) => part(b) - part(a));
  const c = t.evolve;
  const status = on.length > 1 ? c.shared[[...on.slice(0, 2)].sort().join('-') as keyof typeof c.shared] : c.carries[on[0]];
  const states: Record<Source, string> = {
    diesel: part('diesel') > 0.6 ? c.state.running : part('diesel') > 0.04 ? c.state.throttled : c.state.resting,
    solar: part('solar') > 0.04 ? c.state.producing : c.state.waiting,
    storage: sample(m.charge, h) > 0.02 ? c.state.charging : part('storage') > 0.04 ? c.state.discharging : c.state.standby
  };
  return { status, states, on, lead: on[0] };
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const asset = (setup: number, kind: string) => `${assetRoot}media/day/${kind.replace('#', String(setup))}?v=${DAY_V}`;

export function HybridDay() {
  const copy = t.evolve;
  const [start] = useState(() => (reduced() ? { setup: 2, hour: REST[2] } : { setup: 0, hour: DAWN })); // less motion: open on the finished plant
  const [setup, setSetup] = useState(start.setup);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(() => readDay(start.setup, start.hour));
  const [ready, setReady] = useState([false, false, false]); // film on screen instead of its still

  const root = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const areas = useRef<Record<string, SVGPathElement | null>>({});
  const shown = useRef<Mix>(MIXES[0]);
  const day = useRef({ setup: start.setup, hour: start.hour, end: REST[0], playing: false, tour: false });
  const ids = useRef<string>('');

  /** Put an hour on screen: playhead, clock, readouts. React only re-renders when a readout changes. */
  const show = useCallback((hour: number) => {
    const d = day.current;
    d.hour = hour;
    root.current?.style.setProperty('--h', (hour / 24).toFixed(5));
    root.current?.style.setProperty('--load', (sample(LOAD, hour) / YMAX).toFixed(4));
    const text = clock(hour);
    if (time.current && time.current.textContent !== text) time.current.textContent = text;
    const next = readDay(d.setup, hour);
    if (slider.current) {
      slider.current.value = String(hour);
      slider.current.setAttribute('aria-valuetext', `${text}, ${next.status}`);
    }
    const id = `${next.status}${Object.values(next.states).join()}`;
    if (id !== ids.current) {
      ids.current = id;
      setNow(next);
    }
  }, []);

  /** Move a film to the current hour; while one seek is running, the latest wish waits for it. */
  const seek = useCallback((v: HTMLVideoElement | null) => {
    if (!v || v.readyState < 1 || v.seeking) return;
    const want = Math.min(FILM_SECONDS - 0.05, (day.current.hour / 24) * FILM_SECONDS);
    if (Math.abs(v.currentTime - want) > 0.03) v.currentTime = want;
  }, []);

  const pause = useCallback(() => {
    day.current.playing = false;
    videos.current.forEach(v => v?.pause());
    setPlaying(false);
  }, []);

  const play = useCallback((from: number, to: number) => {
    const d = day.current;
    d.end = to;
    d.playing = true;
    show(from);
    const v = videos.current[d.setup];
    if (v) {
      seek(v);
      v.playbackRate = RATE;
      // refused (battery saver): the clock below carries on and steps the film by seeking
      v.play().catch(() => undefined);
    }
    setPlaying(true);
  }, [seek, show]);

  const choose = useCallback((next: number) => {
    const d = day.current;
    d.setup = next;
    ids.current = '';
    setSetup(next);
    videos.current.forEach((v, i) => { if (i !== next) v?.pause(); });
    if (reduced()) {
      show(REST[next]);
      seek(videos.current[next]);
    } else play(DAWN, REST[next]);
  }, [play, seek, show]);

  // the curve flows from one setup's day to the next
  useEffect(() => {
    const from = shown.current;
    const paint = (m: Mix) => {
      shown.current = m;
      const d = paths(m);
      LAYERS.forEach(k => { areas.current[`${k}0`]?.setAttribute('d', d[k]); areas.current[`${k}1`]?.setAttribute('d', d[k]); });
    };
    if (reduced()) { paint(MIXES[setup]); return; }
    const prog = { p: 0 };
    const tween = gsap.to(prog, { p: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: () => paint(lerpMix(from, MIXES[setup], prog.p)) });
    return () => { tween.kill(); };
  }, [setup]);

  // the clock: follows the film while it plays, or keeps time itself if the film is late or held back
  useEffect(() => {
    const tick = (_: number, ms: number) => {
      const d = day.current;
      if (!d.playing) return;
      const v = videos.current[d.setup];
      let hour = d.hour + (Math.min(ms, 80) / 1000) * RATE * (24 / FILM_SECONDS);
      if (v && v.readyState >= 2 && !v.seeking) {
        const film = (v.currentTime / FILM_SECONDS) * 24;
        if (!v.paused && Math.abs(film - d.hour) < 1.5) hour = film;
        else seek(v);
      }
      if (hour < d.end) { show(hour); return; }
      show(d.end);
      if (d.tour && d.setup < 2) choose(d.setup + 1);
      else {
        d.tour = false;
        pause();
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [choose, pause, seek, show]);

  // films load once the section is near, then the three days play through once; off screen, everything stops
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = reduced();
    show(day.current.hour);

    const abort = new AbortController();
    const urls: string[] = [];
    const size = window.matchMedia('(max-width: 900px)').matches ? 's' : 'l';
    const load = async () => {
      for (const i of still ? [2, 1, 0] : [0, 1, 2]) {
        const v = videos.current[i];
        if (!v) continue;
        const src = asset(i, `day-#-${size}.mp4`);
        try {
          // a whole small file in memory seeks instantly, which is what dragging the hour needs
          const res = await fetch(src, { signal: abort.signal });
          if (!res.ok) throw new Error(String(res.status));
          const url = URL.createObjectURL(await res.blob());
          urls.push(url);
          v.src = url;
        } catch {
          if (abort.signal.aborted) return;
          v.src = src;
        }
      }
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); void load(); } }, { rootMargin: '1200px 0px' });
    near.observe(el);

    let started = still;
    let resume = false;
    const view = new IntersectionObserver(([e]) => {
      const d = day.current;
      if (e.intersectionRatio >= 0.55 && !started) {
        started = true;
        d.tour = true;
        play(DAWN, REST[0]);
      } else if (!e.isIntersecting && d.playing) {
        resume = true;
        pause();
      } else if (e.intersectionRatio >= 0.3 && resume) {
        resume = false;
        play(d.hour, d.end);
      }
    }, { threshold: [0, 0.3, 0.55] });
    view.observe(el);
    return () => { abort.abort(); near.disconnect(); view.disconnect(); urls.forEach(u => URL.revokeObjectURL(u)); };
  }, [pause, play, show]);

  const onFilm = (i: number) => {
    const v = videos.current[i];
    if (!v) return;
    // iOS only plays inline when "muted" is there as an attribute
    v.muted = true;
    v.setAttribute('muted', '');
    seek(v);
    if (day.current.playing && day.current.setup === i) {
      v.playbackRate = RATE;
      v.play().catch(() => undefined);
    }
  };

  const onDrag = (value: number) => {
    day.current.tour = false;
    if (day.current.playing) pause();
    show(value);
    seek(videos.current[day.current.setup]);
  };

  const toggle = () => {
    const d = day.current;
    d.tour = false;
    if (d.playing) pause();
    else if (d.hour >= 23.9 || Math.abs(d.hour - REST[d.setup]) < 0.1) play(DAWN, REST[d.setup]);
    else play(d.hour, d.hour < REST[d.setup] ? REST[d.setup] : 24);
  };

  const first = paths(MIXES[0]);
  const chart = (n: 0 | 1) => (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      {LAYERS.map(k => (
        <path key={k} ref={el => { areas.current[`${k}${n}`] = el; }} className={`eday-area is-${k}`} d={first[k]} />
      ))}
    </svg>
  );

  return (
    <div className="eday" ref={root}>
      <div className="eday-stage" data-dark>
        <div className="eday-film" aria-hidden="true">
          {[0, 1, 2].map(i => (
            <div key={i} className={`eday-cut${i === setup ? ' is-on' : ''}${ready[i] ? ' is-ready' : ''}`}>
              <img
                src={asset(i, 'day-#-l.webp')}
                srcSet={`${asset(i, 'day-#-s.webp')} 960w, ${asset(i, 'day-#-l.webp')} 1920w`}
                sizes="(max-width: 900px) 110vw, 100vw"
                alt=""
                loading="lazy"
                decoding="async"
                width={1920}
                height={1080}
              />
              <video
                ref={el => { videos.current[i] = el; }}
                width={1920}
                height={1080}
                muted
                playsInline
                disablePictureInPicture
                preload="auto"
                onLoadedData={() => onFilm(i)}
                onSeeked={() => {
                  setReady(r => (r[i] ? r : r.map((v, k) => v || k === i)));
                  if (!day.current.playing && day.current.setup === i) seek(videos.current[i]);
                }}
              />
            </div>
          ))}
        </div>
        <div className="eday-shade" aria-hidden="true" />

        <div className="eday-top container">
          <div className="eday-now">
            <span className="eday-clock" ref={time} aria-hidden="true">{clock(start.hour)}</span>
            <span className="eday-status" key={now.status} aria-hidden="true">
              {now.on.slice(0, 2).map(s => <i key={s} style={{ '--c': COLORS[s] } as CSSProperties} />)}
              {now.status}
            </span>
          </div>
          <div className="eday-tools">
            <span className="eday-note">{copy.note}</span>
            <button type="button" className="eday-play" onClick={toggle} aria-label={playing ? copy.pause : copy.play}>
              {playing ? <Pause width={18} height={18} /> : <Play width={18} height={18} />}
            </button>
          </div>
        </div>

        {/* what each part of the plant is doing, pinned to the equipment (a plain row on phones) */}
        <ul className="eday-tags">
          {SOURCES.map(s => (
            <li
              key={s}
              className={`eday-tag at-${s}${setupHas(s, setup) ? ' is-in' : ''}${now.on.includes(s) ? ' is-on' : ''}`}
              style={{ '--c': COLORS[s] } as CSSProperties}
              aria-hidden={!setupHas(s, setup)}
            >
              <strong>{copy.legend[s]}</strong>
              <span>{now.states[s]}</span>
            </li>
          ))}
        </ul>

        <div className="eday-chart">
          <div className="eday-plot">
            <div className="eday-ahead">{chart(0)}</div>
            <div className="eday-past">{chart(1)}</div>
            <svg className="eday-load" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={line(LOAD)} /></svg>
            <span className="eday-load-label" style={{ bottom: `${(sample(LOAD, 1) / YMAX) * 100}%` }}>{copy.legend.load}</span>
            <span className={`eday-charge-label${setup === 2 ? ' is-in' : ''}`}>{copy.legend.charge}</span>
            <input
              ref={slider}
              className="eday-range"
              type="range"
              min={0}
              max={24}
              step="any"
              defaultValue={start.hour}
              aria-label={copy.hour}
              onChange={e => onDrag(Number(e.target.value))}
              onKeyDown={e => {
                const by = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 3, PageDown: -3 }[e.key];
                if (!by) return;
                e.preventDefault();
                onDrag(Math.min(24, Math.max(0, day.current.hour + by)));
              }}
            />
            <span className="eday-head" aria-hidden="true"><i /><b /></span>
          </div>
          <div className="eday-axis" aria-hidden="true">
            {[3, 6, 9, 12, 15, 18, 21].map(h => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{clock(h)}</span>)}
          </div>
        </div>
      </div>

      <div className="container">
        <ol className="eday-steps" aria-label={copy.tabsLabel}>
          {copy.steps.map((s, i) => (
            <li
              key={s.tab}
              className={`eday-step${i === setup ? ' is-on' : ''}${i < setup ? ' is-done' : ''}`}
              style={{ '--c': COLORS[SOURCES[i]], '--i': i + 1 } as CSSProperties}
            >
              <h3 className="eday-step-head">
                <button type="button" aria-pressed={i === setup} onClick={() => { day.current.tour = false; choose(i); }}>
                  <span className="eday-step-tab">{s.tab}</span>
                  <span className="eday-step-title">{s.title}</span>
                </button>
              </h3>
              <div className="eday-step-text">
                <p className="eday-step-title" aria-hidden="true">{s.title}</p>
                <p className="body">{s.body}</p>
                <div className="eday-share" aria-hidden="true">
                  <span>{copy.meter}</span>
                  <i style={{ '--s': gensetShare(MIXES[i]).toFixed(3) } as CSSProperties} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, Vignette } from '@react-three/postprocessing';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cam, energy, resetEnergy } from './state';
import { Atmosphere, LabelProjector, LABELS, Rig, Site } from './world';

gsap.registerPlugin(ScrollTrigger);

/**
 * 3D hero: a complete CNG site that switches itself on at dawn.
 * Gensets start (amber), the sun rises and solar joins (gold), batteries charge (teal),
 * power runs out along the lines to the mine and the town (blue), water flows (aqua).
 * Loaded lazily so the rest of the page never waits for three.js.
 */
export default function HeroScene({ trigger }: { trigger: RefObject<HTMLElement | null> }) {
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const mobile = useMemo(() => window.matchMedia('(max-width: 760px)').matches, []);
  const [visible, setVisible] = useState(true);
  const labelEls = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (reduce) {
      resetEnergy(true);
      return;
    }
    resetEnergy(false);
    const e = energy;
    const tl = gsap.timeline({ delay: 0.25, defaults: { ease: 'power2.out' } });
    tl.to(cam, { dolly: 1, duration: 9.5, ease: 'power2.inOut' }, 0)
      .to(e, { sun: 0.3, duration: 1.6, ease: 'sine.inOut' }, 0)
      .to(e, { diesel: 1, duration: 1.4 }, 0.8)
      .to(e, { grid: 1, duration: 1.6, ease: 'none' }, 1.7)
      .to(e, { mine: 1, duration: 0.8 }, 2.9)
      .to(e, { sun: 1, duration: 3.4, ease: 'sine.inOut' }, 2.2)
      .to(e, { solar: 1, duration: 1.8 }, 3.0)
      .to(e, { storage: 1, duration: 2.4 }, 3.8)
      .to(e, { town: 1, duration: 1.2 }, 4.4)
      .to(e, { water: 1, duration: 1.6, ease: 'none' }, 4.8)
      .to(e, { labels: 1, duration: 1.2 }, 5.6);

    const st = ScrollTrigger.create({
      trigger: trigger.current,
      start: 'top top',
      end: 'bottom top',
      onUpdate: s => {
        cam.scroll = s.progress;
      }
    });
    // stop rendering while the hero is off-screen
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (trigger.current) io.observe(trigger.current);
    return () => {
      tl.kill();
      st.kill();
      io.disconnect();
    };
  }, [reduce, trigger]);

  return (
    <>
    <Canvas
      className="hero3d-canvas"
      shadows
      frameloop={reduce ? 'demand' : visible ? 'always' : 'never'}
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.95 }}
      camera={{ fov: mobile ? 44 : 30, near: 1, far: 4000, position: [-72, 30, 86] }}
    >
      <Atmosphere />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.4} color="#ffcf9e" position={[70, 12, -55]} scale={[70, 18, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#a8c8ff" position={[0, 70, 0]} rotation-x={Math.PI / 2} scale={[120, 120, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[-70, 14, 50]} scale={[70, 20, 1]} target={[0, 0, 0]} />
      </Environment>
      <Site />
      <LabelProjector els={labelEls} />
      <Rig mobile={mobile} />
      <EffectComposer multisampling={0}>
        {mobile ? <></> : <N8AO halfRes aoRadius={4} intensity={2.2} distanceFalloff={1} quality="performance" />}
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} intensity={0.9} radius={0.72} />
        <Vignette offset={0.32} darkness={0.5} />
      </EffectComposer>
    </Canvas>
    <div className="scene-labels">
      {LABELS.map((l, i) => (
        <div key={l.text} className="scene-label" ref={el => { labelEls.current[i] = el; }} style={{ opacity: 0 }}>
          <span className="scene-chip">
            <i style={{ background: l.color, boxShadow: `0 0 10px ${l.color}` }} />
            {l.text}
          </span>
          <span className="scene-leader" />
        </div>
      ))}
    </div>
    </>
  );
}

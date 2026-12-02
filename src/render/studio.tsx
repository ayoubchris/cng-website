/**
 * Render studio (dev only, served at /render.html).
 * Renders one still of the 3D models per URL and, with &save=1, posts it to the dev server,
 * which writes public/renders/<shot>.webp. Usage: /render.html?shot=svc-power&save=1
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO } from '@react-three/postprocessing';
import { cam, COLORS, energy } from '../hero3d/state';
import { Battery, FuelTank, Genset, Person, SolarField, WaterPlant, type V3 } from '../hero3d/equipment';
import { Atmosphere, Flow, Site } from '../hero3d/world';

type Shot = {
  w: number;
  h: number;
  kind: 'product' | 'scene';
  pos: V3;
  target: V3;
  fov: number;
  energy: Partial<Record<'sun' | 'diesel' | 'solar' | 'storage' | 'grid' | 'mine' | 'town' | 'water', number>>;
  content: () => ReactNode;
};

const y0 = 0.32;
const ON = { sun: 1, diesel: 1, solar: 1, storage: 1, grid: 1, mine: 1, town: 1, water: 1 };
const STAGE_CAM = { pos: [-60, 46, 72] as V3, target: [13, 0, -10] as V3, fov: 30 };

const SHOTS: Record<string, Shot> = {
  'svc-power': {
    w: 1600, h: 1100, kind: 'product', pos: [-26, 15, 30], target: [1, 1.5, 0], fov: 26, energy: ON,
    content: () => (
      <>
        {[-4, 0, 4].map(x => <Genset key={x} position={[x, 0, 0]} />)}
        <FuelTank position={[3, 0, -11]} />
        {[-4, 0, 4].map(x => <Flow key={x} pts={[[x, y0, 6.4], [x, y0, 8.6]]} color={COLORS.diesel} k="diesel" pulses={false} tray />)}
        <Flow pts={[[-4, y0, 8.6], [9, y0, 8.6]]} color={COLORS.diesel} k="diesel" spacing={4} tray />
      </>
    )
  },
  'svc-om': {
    w: 1600, h: 1100, kind: 'product', pos: [-17, 8.5, 18], target: [0.5, 1.7, 0], fov: 26, energy: ON,
    content: () => (
      <>
        <Genset position={[0, 0, 0]} />
        <Person position={[-2.1, 0.2, -0.6]} yaw={-Math.PI / 2} />
        <Person position={[-2.6, 0.2, 0.7]} yaw={-1.1} />
        <Person position={[-1.6, 0.2, 4.6]} yaw={-2.3} />
      </>
    )
  },
  'svc-hybrid': {
    w: 1600, h: 1100, kind: 'product', pos: [-21, 14, 26], target: [1.5, 1.2, -5], fov: 26, energy: ON,
    content: () => (
      <>
        <SolarField origin={[-8, 0, -13]} rows={3} cols={3} />
        <Battery position={[9, 0, -2]} index={0} />
        <Battery position={[12.5, 0, -2]} index={1} />
        <Flow pts={[[1.2, y0, -2.6], [1.2, y0, 2], [10.75, y0, 2], [10.75, y0, 1.1]]} color={COLORS.solar} k="solar" spacing={5} tray />
      </>
    )
  },
  'svc-water': {
    w: 1600, h: 1100, kind: 'product', pos: [-17, 11, 19], target: [0.5, 2, -2.5], fov: 28, energy: ON,
    content: () => (
      <>
        <WaterPlant position={[0, 0, 0]} />
        <Flow pts={[[0, y0, -5.2], [0, y0, -1.6]]} color={COLORS.water} k="water" pulses={false} />
        <Flow pts={[[6.3, y0, 0.4], [12, y0, 0.4]]} color={COLORS.water} k="water" spacing={2.5} tray />
      </>
    )
  },
  'stage-1': { w: 1800, h: 1125, kind: 'scene', ...STAGE_CAM, energy: { sun: 1 }, content: () => <Site stage={1} /> },
  'stage-2': { w: 1800, h: 1125, kind: 'scene', ...STAGE_CAM, energy: { sun: 1 }, content: () => <Site stage={2} /> },
  'stage-3': { w: 1800, h: 1125, kind: 'scene', ...STAGE_CAM, energy: { sun: 1, grid: 1 }, content: () => <Site stage={3} /> },
  'stage-4': { w: 1800, h: 1125, kind: 'scene', ...STAGE_CAM, energy: { sun: 1, diesel: 1, grid: 1, mine: 1, town: 1 }, content: () => <Site stage={4} /> },
  'stage-5': { w: 1800, h: 1125, kind: 'scene', ...STAGE_CAM, energy: ON, content: () => <Site stage={5} /> }
};

function Capture({ name, save }: { name: string; save: boolean }) {
  const { gl, camera } = useThree();
  const shot = SHOTS[name];
  useEffect(() => {
    camera.position.set(...shot.pos);
    camera.lookAt(...shot.target);
  }, [camera, shot]);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current !== 8) return;
    if (!save) {
      document.title = `ready ${name}`;
      return;
    }
    gl.domElement.toBlob(
      blob => {
        if (!blob) return;
        fetch(`/__save-render?name=${name}`, { method: 'POST', body: blob })
          .then(r => r.text())
          .then(t => {
            document.title = t;
          });
      },
      'image/webp',
      shot.kind === 'scene' ? 0.8 : 0.9
    );
  });
  return null;
}

function ProductLights() {
  return (
    <>
      <hemisphereLight color="#e3ecff" groundColor="#cdbba8" intensity={1.3} />
      <directionalLight
        position={[-30, 45, 28]}
        intensity={2.6}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <directionalLight position={[30, 14, -10]} intensity={1.1} color="#ffd2a3" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <shadowMaterial opacity={0.16} />
      </mesh>
      <ContactShadows position={[0, 0.01, 0]} scale={70} blur={2.4} far={8} opacity={0.5} resolution={1024} />
    </>
  );
}

function Studio() {
  const params = new URLSearchParams(location.search);
  const name = params.get('shot') ?? '';
  const save = params.get('save') === '1';
  const shot = SHOTS[name];
  useMemo(() => {
    if (!shot) return;
    Object.assign(energy, { sun: 0, diesel: 0, solar: 0, storage: 0, grid: 0, mine: 0, town: 0, water: 0 }, shot.energy, { labels: 0, frozen: true });
    cam.dolly = 1;
  }, [shot]);

  if (!shot) {
    return (
      <ul style={{ font: '14px system-ui', padding: 24, background: '#fff' }}>
        {Object.keys(SHOTS).map(s => (
          <li key={s}>
            <a href={`?shot=${s}`}>{s}</a> · <a href={`?shot=${s}&save=1`}>save</a>
          </li>
        ))}
      </ul>
    );
  }
  const product = shot.kind === 'product';
  return (
    <div style={{ width: shot.w, height: shot.h }}>
      <Canvas
        shadows
        dpr={1}
        gl={{ alpha: product, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.95 }}
        camera={{ fov: shot.fov, near: 1, far: 4000, position: shot.pos }}
      >
        {product ? <ProductLights /> : <Atmosphere />}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.4} color="#ffcf9e" position={[70, 12, -55]} scale={[70, 18, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.1} color="#a8c8ff" position={[0, 70, 0]} rotation-x={Math.PI / 2} scale={[120, 120, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[-70, 14, 50]} scale={[70, 20, 1]} target={[0, 0, 0]} />
        </Environment>
        {shot.content()}
        <Capture name={name} save={save} />
        {!product && (
          <EffectComposer multisampling={4}>
            <N8AO aoRadius={4} intensity={2.2} distanceFalloff={1} quality="medium" />
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} intensity={0.7} radius={0.7} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Studio />);

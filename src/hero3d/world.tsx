import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import type { Line2 } from 'three-stdlib';
import { cam, COLORS, energy, type EnergyKey } from './state';
import { speckle, windowsColor, windowsGlow } from './textures';
import { B, Battery, Cyl, Fence, FloodMast, FuelTank, FuelTruck, Genset, geo, mat, Person, SolarField, Switchgear, Transformer, WaterPlant, type V3 } from './equipment';

// ---------- layout (metres; x right, z toward the camera) ----------
const GENSETS: V3[] = [-18, -14, -10, -6, -2, 2].map(x => [x, 0, 0]);
const SWITCHGEAR: V3 = [10, 0, 2];
const TRANSFORMER: V3 = [15, 0, -5];
const BATTERIES: V3[] = [22, 25.5, 29].map(x => [x, 0, 6]);
const SOLAR_ORIGIN: V3 = [19, 0, -27];
const WATER: V3 = [58, 0, -36];
const MINE: V3 = [250, 0, -215];
const TOWN: V3 = [118, 0, -275];
/** Crew positions [x, z, facing]: at a genset door, the batteries, the switchgear, the solar field, the truck. */
const CREW: [number, number, number][] = [
  [-19.9, -0.4, -Math.PI / 2],
  [-19.6, 1.3, -1.2],
  [24, 10.6, 0.3],
  [8.1, 2.6, -Math.PI / 2],
  [21, -6.2, 2.6],
  [-21.6, -14.2, 1.2]
];

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

// ---------- overhead lines ----------
type PoleLine = { poles: { p: THREE.Vector3; yaw: number }[]; wires: V3[][] };
function makeLine(a: V3, b: V3, count: number): PoleLine {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
  const dir = Bv.clone().sub(A).normalize();
  const perp = new THREE.Vector3(-dir.z, 0, dir.x);
  const yaw = Math.atan2(dir.x, dir.z);
  const poles = Array.from({ length: count }, (_, i) => ({ p: A.clone().lerp(Bv, i / (count - 1)), yaw }));
  const top = 9.4;
  const wires = [-1.1, 0, 1.1].map(off => {
    const pts: V3[] = [];
    for (let i = 0; i < poles.length - 1; i++) {
      const p0 = poles[i].p.clone().addScaledVector(perp, off);
      const p1 = poles[i + 1].p.clone().addScaledVector(perp, off);
      const sag = p0.distanceTo(p1) * 0.03;
      for (let s = 0; s < 10; s++) {
        const t = s / 10;
        const q = p0.clone().lerp(p1, t);
        pts.push([q.x, top - sag * 4 * t * (1 - t), q.z]);
      }
    }
    const last = poles[poles.length - 1].p.clone().addScaledVector(perp, off);
    pts.push([last.x, top, last.z]);
    return pts;
  });
  return { poles, wires };
}
const LINE_MINE = makeLine([14, 0, -16], [MINE[0] - 22, 0, MINE[2] + 16], 13);
const LINE_TOWN = makeLine([6, 0, -16], [TOWN[0] - 6, 0, TOWN[2] + 30], 13);

function Poles({ line }: { line: PoleLine }) {
  return (
    <group>
      {line.poles.map(({ p, yaw }, i) => (
        <group key={i} position={p} rotation={[0, yaw, 0]}>
          <Cyl p={[0, 4.8, 0]} radius={0.16} h={9.6} m={mat.grey} low />
          <B p={[0, 9.3, 0]} s={[2.8, 0.16, 0.16]} m={mat.grey} />
          {[-1.1, 0, 1.1].map(x => (
            <Cyl key={x} p={[x, 9.45, 0]} radius={0.07} h={0.3} m={mat.dark} low cast={false} />
          ))}
        </group>
      ))}
      {line.wires.map((w, i) => (
        <Line key={i} points={w} color="#1f252c" lineWidth={1} />
      ))}
    </group>
  );
}

// ---------- energy flows: light that travels along cables ----------
type FlowProps = { pts: V3[]; color: string; k: EnergyKey; speed?: number; spacing?: number; size?: number; width?: number; pulses?: boolean; tray?: boolean };
const trayMat = new THREE.MeshStandardMaterial({ color: '#5d646b', roughness: 0.7, metalness: 0.4 });

/** Cable tray under a ground-level cable run. */
function Tray({ pts }: { pts: V3[] }) {
  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1];
        const len = Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.45;
        const along = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]);
        return <B key={i} p={[(a[0] + b[0]) / 2, 0.24, (a[2] + b[2]) / 2]} s={along ? [len, 0.12, 0.45] : [0.45, 0.12, len]} m={trayMat} cast={false} />;
      })}
    </group>
  );
}

export function Flow({ pts, color, k, speed = 3.2, spacing = 9, size = 0.15, width = 1.5, pulses: showPulses = true, tray = false }: FlowProps) {
  const curve = useMemo(() => {
    const c = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) c.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    return c;
  }, [pts]);
  const len = useMemo(() => curve.getLength(), [curve]);
  const linePts = useMemo(() => curve.getSpacedPoints(Math.max(8, Math.ceil(len / 1.5))), [curve, len]);
  const count = Math.max(2, Math.floor(len / spacing));
  const pulses = useRef<THREE.InstancedMesh>(null);
  const line = useRef<Line2>(null);
  const pulseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3), toneMapped: false }), [color]);
  const lineColor = useMemo(() => new THREE.Color(color).multiplyScalar(1.35), [color]);
  const d = useMemo(() => new THREE.Object3D(), []);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const a = energy[k];
    const l = line.current;
    if (l) (l.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.ceil((linePts.length - 1) * a);
    const m = pulses.current;
    if (!m) return;
    const t0 = energy.frozen ? 0.37 : (clock.elapsedTime * speed) / len;
    for (let i = 0; i < count; i++) {
      const t = (t0 + i / count) % 1;
      curve.getPointAt(t, v);
      d.position.copy(v);
      // pulses only exist on the part of the cable that energy has reached
      d.scale.setScalar(t <= a ? size : 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {tray && <Tray pts={pts} />}
      <Line ref={line} points={linePts} color={lineColor} lineWidth={width} toneMapped={false} transparent opacity={0.7} />
      {showPulses && <instancedMesh ref={pulses} args={[geo.sphere, pulseMat, count]} frustumCulled={false} />}
    </group>
  );
}

const y0 = 0.32; // cables run just above the pad
function Flows({ stage }: { stage: number }) {
  const flows = useMemo(() => {
    const out: FlowProps[] = [];
    // each genset feeds a short glowing lead; one bus carries the pulses to the switchgear
    GENSETS.forEach(([x]) => out.push({ pts: [[x, y0, 6.4], [x, y0, 8.6]], color: COLORS.diesel, k: 'diesel', pulses: false, tray: true }));
    out.push({ pts: [[-18, y0, 8.6], [10.6, y0, 8.6], [10.6, y0, 5.1]], color: COLORS.diesel, k: 'diesel', tray: true });
    out.push({ pts: [[30, y0, -4], [30, y0, 1], [25.5, y0, 1], [25.5, y0, 2.9]], color: COLORS.solar, k: 'solar', tray: true });
    out.push({ pts: [[19, y0, -4], [19, y0, -2], [10.6, y0, -2], [10.6, y0, -1.1]], color: COLORS.solar, k: 'solar', tray: true });
    out.push({ pts: [[22, y0, 9.1], [22, y0, 11], [9.4, y0, 11], [9.4, y0, 5.1]], color: COLORS.storage, k: 'storage', tray: true });
    out.push({ pts: [[9.4, y0, -1.1], [9.4, y0, -3.5], [13.6, y0, -3.5], [13.6, y0, -5]], color: COLORS.grid, k: 'grid', pulses: false, tray: true });
    out.push({ pts: [[15, 3.2, -5.6], [14, 9.4, -16]], color: COLORS.grid, k: 'grid', pulses: false });
    out.push({ pts: [[13.6, 3.2, -5.6], [6, 9.4, -16]], color: COLORS.grid, k: 'grid', pulses: false });
    out.push({ pts: LINE_MINE.wires[1], color: COLORS.grid, k: 'grid', speed: 9, width: 1.2, size: 0.26, spacing: 30 });
    out.push({ pts: LINE_TOWN.wires[1], color: COLORS.grid, k: 'grid', speed: 9, width: 1.2, size: 0.26, spacing: 30 });
    out.push({ pts: [[58, y0, -42.6], [58, y0, -52], [TOWN[0] + 10, y0, TOWN[2] + 34]], color: COLORS.water, k: 'water', speed: 6, size: 0.2, spacing: 22 });
    return out.filter(f => stage >= 5 || (f.k !== 'solar' && f.k !== 'storage' && f.k !== 'water'));
  }, [stage]);
  return (
    <group>
      {flows.map((f, i) => (
        <Flow key={i} {...f} />
      ))}
    </group>
  );
}

// ---------- surroundings ----------
function Ground() {
  const [earth, gravel] = useMemo(() => {
    const e = speckle().clone();
    e.repeat.set(900, 900);
    e.needsUpdate = true;
    const g = speckle().clone();
    g.repeat.set(14, 10);
    g.needsUpdate = true;
    return [e, g];
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2400, 64]} />
        <meshStandardMaterial color="#b28d70" map={earth} roughness={1} />
      </mesh>
      <mesh position={[12, 0.1, -9]} receiveShadow>
        <boxGeometry args={[98, 0.2, 66]} />
        <meshStandardMaterial color="#cfc8bd" map={gravel} roughness={0.95} />
      </mesh>
    </group>
  );
}

/** Low hills on the horizon, softened by the haze. */
function Hills() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const hills = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2 + r() * 0.2;
      const rad = 620 + r() * 380;
      const h = 28 + r() * 55;
      return { x: 19 + Math.cos(a) * rad, z: -13 + Math.sin(a) * rad, w: 140 + r() * 160, h, d: 80 + r() * 90, ry: r() * Math.PI };
    });
  }, []);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    hills.forEach((h, i) => {
      d.position.set(h.x, -h.h * 0.3, h.z);
      d.rotation.set(0, h.ry, 0);
      d.scale.set(h.w, h.h, h.d);
      d.updateMatrix();
      ref.current!.setMatrixAt(i, d.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [hills]);
  return (
    <instancedMesh ref={ref} args={[geo.sphere, undefined, hills.length]}>
      <meshStandardMaterial color="#a2806a" roughness={1} />
    </instancedMesh>
  );
}

/** Savanna trees: short trunk, a wide canopy of three soft lobes, varied greens. */
function Trees() {
  const canopy = useRef<THREE.InstancedMesh>(null);
  const trunk = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const r = rng(11);
    const out: { x: number; z: number; s: number; rot: number; tint: number }[] = [];
    while (out.length < 48) {
      const x = -220 + r() * 560, z = -340 + r() * 400;
      if (x > -50 && x < 85 && z > -65 && z < 45) continue; // keep the site clear
      if (x < -30 && z > 0) continue; // keep the foreground under the text clear
      out.push({ x, z, s: 0.8 + r() * 0.7, rot: r() * Math.PI, tint: r() });
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const greens = [new THREE.Color('#4d5d34'), new THREE.Color('#3f4f2b'), new THREE.Color('#5b6a3b')];
    const lobes = [[0, 0, 0, 1], [1.5, -0.25, 0.6, 0.75], [-1.3, -0.3, -0.5, 0.7]];
    spots.forEach(({ x, z, s, rot, tint }, i) => {
      const cos = Math.cos(rot), sin = Math.sin(rot);
      lobes.forEach(([lx, ly, lz, ls], j) => {
        const k = i * 3 + j;
        d.position.set(x + (lx * cos - lz * sin) * s, (4.4 + ly) * s, z + (lx * sin + lz * cos) * s);
        d.rotation.set(0, 0, 0);
        d.scale.set(2.4 * s * ls, 0.95 * s * ls, 2.4 * s * ls);
        d.updateMatrix();
        canopy.current!.setMatrixAt(k, d.matrix);
        canopy.current!.setColorAt(k, greens[Math.floor(tint * 3) % 3]);
      });
      d.position.set(x, 2.1 * s, z);
      d.scale.set(0.22 * s, 4.2 * s, 0.22 * s);
      d.updateMatrix();
      trunk.current!.setMatrixAt(i, d.matrix);
    });
    canopy.current!.instanceMatrix.needsUpdate = true;
    if (canopy.current!.instanceColor) canopy.current!.instanceColor.needsUpdate = true;
    trunk.current!.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <group>
      <instancedMesh ref={canopy} args={[geo.sphere, undefined, spots.length * 3]} castShadow>
        <meshStandardMaterial roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[geo.cylLow, undefined, spots.length]} castShadow>
        <meshStandardMaterial color="#4a3a2c" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

function useWindowMat(k: 'mine' | 'town') {
  const m = useMemo(
    () => new THREE.MeshStandardMaterial({ map: windowsColor(), emissiveMap: windowsGlow(), emissive: '#ffc983', emissiveIntensity: 0, roughness: 0.8 }),
    []
  );
  useFrame(() => {
    m.emissiveIntensity = 0.02 + 2.6 * energy[k];
  });
  return m;
}

function Town() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m = useWindowMat('town');
  const blocks = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 70 }, () => ({ x: (r() - 0.5) * 90, z: (r() - 0.5) * 50, w: 5 + r() * 7, d: 5 + r() * 7, h: 3 + r() * r() * 14 }));
  }, []);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    blocks.forEach((b, i) => {
      d.position.set(TOWN[0] + b.x, b.h / 2, TOWN[2] + b.z);
      d.scale.set(b.w, b.h, b.d);
      d.updateMatrix();
      ref.current!.setMatrixAt(i, d.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [blocks]);
  return <instancedMesh ref={ref} args={[geo.box, m, blocks.length]} castShadow receiveShadow />;
}

function Mine() {
  const m = useWindowMat('mine');
  const wheel = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (wheel.current && !energy.frozen) wheel.current.rotation.z -= dt * 1.4 * energy.mine;
  });
  const [x, , z] = MINE;
  return (
    <group position={[x, 0, z]} scale={1.5}>
      {/* headframe */}
      <B p={[-2, 11, 0]} s={[0.6, 22, 0.6]} m={mat.grey} />
      <B p={[2, 11, 0]} s={[0.6, 22, 0.6]} m={mat.grey} />
      <B p={[-5, 9, 0]} s={[0.5, 21, 0.5]} r={[0, 0, -0.42]} m={mat.grey} />
      <B p={[0, 22.3, 0]} s={[6, 0.8, 2.4]} m={mat.grey} />
      <mesh ref={wheel} position={[0, 24.2, 0]} castShadow>
        <torusGeometry args={[2, 0.22, 8, 32]} />
        <meshStandardMaterial color="#a3acb5" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* plant buildings */}
      <mesh position={[16, 7, 6]} scale={[22, 14, 14]} geometry={geo.box} material={m} castShadow receiveShadow />
      <mesh position={[-14, 5, 10]} scale={[14, 10, 10]} geometry={geo.box} material={m} castShadow receiveShadow />
      <B p={[4, 9, 2]} s={[3, 1.6, 26]} r={[0.5, 0, 0]} m={mat.grey} />
      <mesh position={[36, 6, -8]} castShadow>
        <coneGeometry args={[16, 12, 24]} />
        <meshStandardMaterial color="#4b4038" roughness={1} />
      </mesh>
    </group>
  );
}

/** Survey stage: stakes, a dashed outline of the future pads and two surveyors with a tripod. */
function SurveyMarks() {
  const outlines = useMemo(() => {
    const rect = (x0: number, z0: number, x1: number, z1: number): V3[] => [[x0, 0.25, z0], [x1, 0.25, z0], [x1, 0.25, z1], [x0, 0.25, z1], [x0, 0.25, z0]];
    return [rect(-20, -6.5, 4, 6.5), rect(7.5, -8, 18, 5.5), rect(17, -29, 55, 0), rect(-17, -19.5, -5, -10)];
  }, []);
  const stakes = useMemo(() => outlines.flatMap(o => o.slice(0, 4)), [outlines]);
  const stakeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6 }), []);
  return (
    <group>
      {outlines.map((o, i) => (
        <Line key={i} points={o} color="#0b63ce" lineWidth={2} dashed dashSize={1.2} gapSize={0.8} />
      ))}
      {stakes.map(([x, , z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl p={[0, 0.6, 0]} radius={0.05} h={1.2} m={mat.white} low />
          <Cyl p={[0, 1.15, 0]} radius={0.06} h={0.18} m={stakeMat} low cast={false} />
        </group>
      ))}
      {/* tripod and surveyors */}
      <group position={[-2, 0.2, 9]}>
        {[0, 2.1, 4.2].map(a => (
          <B key={a} p={[Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3]} s={[0.04, 1.45, 0.04]} r={[Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22]} m={mat.dark} />
        ))}
        <B p={[0, 1.45, 0]} s={[0.25, 0.2, 0.3]} m={mat.warn} />
      </group>
      <Person position={[-2.8, 0.2, 9.6]} yaw={1.2} />
      <Person position={[12, 0.2, -6]} yaw={-2} />
    </group>
  );
}

/**
 * The full site. `stage` builds it up for the "How it works" renders:
 * 1 survey · 2 deploy · 3 connect · 4 operate · 5 evolve (default: everything).
 */
export function Site({ stage = 5 }: { stage?: number }) {
  return (
    <group>
      {stage === 1 && <SurveyMarks />}
      {stage >= 2 && (
        <>
          {GENSETS.map((p, i) => (
            <Genset key={i} position={p} />
          ))}
          <FuelTank position={[-11, 0, -12.5]} />
          <FuelTank position={[-11, 0, -17]} />
          <FuelTruck position={[-27, 0, -15]} />
          <Fence min={[-36, -41]} max={[60, 23]} />
          <FloodMast position={[-34, 0, 21]} yaw={-2.4} />
          <FloodMast position={[58, 0, 21]} yaw={2.4} />
          <FloodMast position={[-34, 0, -39]} yaw={-0.8} />
          <FloodMast position={[58, 0, -39]} yaw={0.8} />
          {CREW.map(([x, z, yaw], i) => (
            <Person key={i} position={[x, 0.2, z]} yaw={yaw} />
          ))}
        </>
      )}
      {stage >= 3 && (
        <>
          <Switchgear position={SWITCHGEAR} />
          <Transformer position={TRANSFORMER} />
          <Poles line={LINE_MINE} />
          <Poles line={LINE_TOWN} />
        </>
      )}
      {stage >= 5 && (
        <>
          {BATTERIES.map((p, i) => (
            <Battery key={i} position={p} index={i} />
          ))}
          <SolarField origin={SOLAR_ORIGIN} rows={5} cols={8} />
          <WaterPlant position={WATER} />
        </>
      )}
      <Mine />
      <Town />
      <Trees />
      <Hills />
      <Ground />
      {stage >= 3 && <Flows stage={stage} />}
    </group>
  );
}

// ---------- floating callouts ----------
export const LABELS: { text: string; p: V3; color: string }[] = [
  { text: 'Generator sets', p: [-8, 6.2, 2], color: COLORS.diesel },
  { text: 'Solar field', p: [35, 5, -16], color: COLORS.solar },
  { text: 'Battery storage', p: [25.5, 5.4, 6], color: COLORS.storage },
  { text: 'Switchgear + transformer', p: [12.5, 6.4, -1.5], color: COLORS.grid },
  { text: 'Water treatment', p: [58, 7.8, -40], color: COLORS.water }
];

/**
 * Positions the DOM callouts (rendered next to the canvas) over their 3D anchors each frame.
 * Plain DOM instead of drei <Html>, so no extra React roots are created.
 */
export function LabelProjector({ els }: { els: RefObject<(HTMLDivElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    els.current?.forEach((el, i) => {
      if (!el) return;
      const a = THREE.MathUtils.clamp(energy.labels * 1.6 - i * 0.15, 0, 1);
      v.set(...LABELS[i].p).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height + (1 - a) * 8;
      el.style.opacity = v.z < 1 ? String(a) : '0';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  });
  return null;
}

// ---------- sky, sun and fog ----------
const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const skyFrag = /* glsl */ `
uniform vec3 top;
uniform vec3 mid;
uniform vec3 horizon;
uniform vec3 sunColor;
uniform vec3 sunDir;
uniform float sunAmt;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.045, h));
  col = mix(col, top, smoothstep(0.04, 0.4, h));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  col += sunColor * (pow(s, 8.0) * 0.4 + pow(s, 60.0) * 0.9) * sunAmt;
  col += sunColor * smoothstep(0.9993, 0.9997, s) * 6.0 * sunAmt;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const C = (hex: string) => new THREE.Color(hex);
// pre-dawn → clear golden morning
const PAL = {
  top: [C('#040d1f'), C('#2f74c8')],
  mid: [C('#12223f'), C('#a3c8ee')],
  horizon: [C('#1a2c4c'), C('#ffd9b0')],
  fog: [C('#18283f'), C('#dccab8')],
  sunLight: [C('#ff8a4a'), C('#fff0db')],
  hemiSky: [C('#3a5584'), C('#cfe1ff')]
};

export function Atmosphere() {
  const { scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const uniforms = useMemo(
    () => ({
      top: { value: new THREE.Color() },
      horizon: { value: new THREE.Color() },
      mid: { value: new THREE.Color() },
      sunColor: { value: C('#ffd9a0') },
      sunDir: { value: new THREE.Vector3(0.75, 0.02, -0.66) },
      sunAmt: { value: 0 }
    }),
    []
  );
  const fog = useMemo(() => new THREE.Fog('#18283f', 160, 1300), []);
  useLayoutEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useFrame(() => {
    const s = energy.sun;
    uniforms.top.value.lerpColors(PAL.top[0], PAL.top[1], s);
    uniforms.horizon.value.lerpColors(PAL.horizon[0], PAL.horizon[1], s);
    uniforms.mid.value.lerpColors(PAL.mid[0], PAL.mid[1], s);
    uniforms.sunDir.value.set(THREE.MathUtils.lerp(0.78, 0.99, s), THREE.MathUtils.lerp(-0.06, 0.15, s), THREE.MathUtils.lerp(-0.62, -0.05, s)).normalize();
    uniforms.sunAmt.value = THREE.MathUtils.smoothstep(s, 0.05, 0.6) * (1 - 0.35 * s);
    fog.color.lerpColors(PAL.fog[0], PAL.fog[1], s);
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.lerp(0.1, 2.9, s);
      sun.current.color.lerpColors(PAL.sunLight[0], PAL.sunLight[1], s);
    }
    if (rim.current) {
      rim.current.intensity = 1.8 * s;
      rim.current.color.set('#ffc489');
    }
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(0.4, 1.55, s);
      hemi.current.color.lerpColors(PAL.hemiSky[0], PAL.hemiSky[1], s);
    }
    scene.environmentIntensity = THREE.MathUtils.lerp(0.15, 0.9, s);
  });

  return (
    <>
      <mesh scale={1800} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1, 48, 24]} />
        <shaderMaterial vertexShader={skyVert} fragmentShader={skyFrag} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <hemisphereLight ref={hemi} groundColor="#5a3f2e" intensity={0.35} />
      {/* key light from the front-left (product-render lighting); the visible sun adds a warm rim */}
      <directionalLight ref={rim} position={[150, 26, -12]} intensity={0} />
      <directionalLight
        ref={sun}
        position={[-45, 80, 55]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-near={10}
        shadow-camera-far={300}
      >
        <object3D attach="target" position={[10, 0, -8]} />
      </directionalLight>
    </>
  );
}

// ---------- camera ----------
export function Rig({ mobile }: { mobile: boolean }) {
  const { camera, size } = useThree();
  // The intro sweeps around the plant: it starts high and off to the side, then arcs in to the resting view.
  const arc = useMemo(() => {
    const target = mobile ? new THREE.Vector3(10, 2, -12) : new THREE.Vector3(19, 2, -13);
    const end = mobile ? new THREE.Vector3(-60, 30, 92) : new THREE.Vector3(-52, 18, 58);
    const off = end.clone().sub(target);
    const r1 = Math.hypot(off.x, off.z);
    const az1 = Math.atan2(off.z, off.x);
    return { target, r0: r1 * 1.5, r1, az0: az1 + 0.95, az1, h0: off.y * 2.6, h1: off.y };
  }, [mobile]);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  // shift the frame so the plant sits to the right of the headline on desktop
  useLayoutEffect(() => {
    const pc = camera as THREE.PerspectiveCamera;
    if (mobile) pc.setViewOffset(size.width, size.height, size.width * 0.06, -size.height * 0.17, size.width, size.height);
    else pc.setViewOffset(size.width, size.height, -size.width * 0.19, 0, size.width, size.height);
    pc.updateProjectionMatrix();
  }, [camera, size, mobile]);

  useFrame(({ clock }) => {
    const t = energy.frozen ? 0 : clock.elapsedTime;
    const d = cam.dolly;
    const az = THREE.MathUtils.lerp(arc.az0, arc.az1, d) + Math.sin(t * 0.05) * 0.012;
    const r = THREE.MathUtils.lerp(arc.r0, arc.r1, d);
    pos.set(arc.target.x + Math.cos(az) * r, arc.target.y + THREE.MathUtils.lerp(arc.h0, arc.h1, d), arc.target.z + Math.sin(az) * r);
    pos.y += Math.sin(t * 0.045) * 0.4 + cam.scroll * 14;
    look.copy(arc.target);
    look.y -= cam.scroll * 4;
    camera.position.copy(pos);
    camera.lookAt(look);
  });
  return null;
}

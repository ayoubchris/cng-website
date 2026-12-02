import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS, energy } from './state';
import { cells, corrugation, louvre } from './textures';

export type V3 = [number, number, number];

// ---------- shared geometry and materials ----------
export const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 32),
  cylLow: new THREE.CylinderGeometry(1, 1, 1, 12),
  sphere: new THREE.SphereGeometry(1, 16, 12),
  plane: new THREE.PlaneGeometry(1, 1)
};

export const mat = {
  white: new THREE.MeshStandardMaterial({ color: '#e8ecf0', roughness: 0.55, metalness: 0.1 }),
  door: new THREE.MeshStandardMaterial({ color: '#d9dfe5', roughness: 0.5, metalness: 0.15 }),
  steel: new THREE.MeshStandardMaterial({ color: '#a3acb5', roughness: 0.3, metalness: 0.85 }),
  dark: new THREE.MeshStandardMaterial({ color: '#262c33', roughness: 0.7, metalness: 0.3 }),
  navy: new THREE.MeshStandardMaterial({ color: '#0a2540', roughness: 0.5, metalness: 0.3 }),
  blue: new THREE.MeshStandardMaterial({ color: '#0b63ce', roughness: 0.4, metalness: 0.2 }),
  grey: new THREE.MeshStandardMaterial({ color: '#7f8891', roughness: 0.55, metalness: 0.55 }),
  pipe: new THREE.MeshStandardMaterial({ color: '#2f7fd6', roughness: 0.35, metalness: 0.4 }),
  louvre: new THREE.MeshStandardMaterial({ map: louvre(), roughness: 0.6, metalness: 0.4 }),
  plinth: new THREE.MeshStandardMaterial({ color: '#bdb7ad', roughness: 0.95 }),
  warn: new THREE.MeshStandardMaterial({ color: '#f2c230', roughness: 0.5 })
};

const corrCache = new Map<number, THREE.MeshStandardMaterial>();
/** Corrugated white steel, ribs repeated to match the wall length. */
function corrMat(lengthM: number) {
  const key = Math.max(1, Math.round(lengthM / 0.42));
  let m = corrCache.get(key);
  if (!m) {
    const t = corrugation().clone();
    t.repeat.set(key, 1);
    t.needsUpdate = true;
    m = new THREE.MeshStandardMaterial({ color: '#e8ecf0', roughness: 0.5, metalness: 0.12, bumpMap: t, bumpScale: 0.8 });
    corrCache.set(key, m);
  }
  return m;
}

// ---------- primitives ----------
type BP = { p: V3; s: V3; m: THREE.Material | THREE.Material[]; r?: V3; cast?: boolean };
export const B = ({ p, s, m, r, cast = true }: BP) => (
  <mesh position={p} scale={s} rotation={r} geometry={geo.box} material={m} castShadow={cast} receiveShadow />
);
type CP = { p: V3; radius: number; h: number; m: THREE.Material; r?: V3; low?: boolean; cast?: boolean };
export const Cyl = ({ p, radius, h, m, r, low, cast = true }: CP) => (
  <mesh position={p} scale={[radius, h, radius]} rotation={r} geometry={low ? geo.cylLow : geo.cyl} material={m} castShadow={cast} receiveShadow />
);
/** A flat panel on a wall. `face` is the outward direction. */
const Panel = ({ p, w, h, m, face }: { p: V3; w: number; h: number; m: THREE.Material; face: '+x' | '-x' | '+z' | '-z' }) => {
  const ry = { '+x': Math.PI / 2, '-x': -Math.PI / 2, '+z': 0, '-z': Math.PI }[face];
  return <mesh position={p} rotation={[0, ry, 0]} scale={[w, h, 1]} geometry={geo.plane} material={m} receiveShadow />;
};

/** ISO container shell, length along z, sitting on a navy skid. Returns the roof height. */
function Shell({ L, W = 2.44, H = 2.59, base = 0.34 }: { L: number; W?: number; H?: number; base?: number }) {
  const mats = useMemo(() => {
    const side = corrMat(L);
    const end = corrMat(W);
    return [side, side, mat.white, mat.white, end, end];
  }, [L, W]);
  return (
    <group>
      <B p={[0, 0.06, -L / 3]} s={[W + 0.5, 0.12, 0.35]} m={mat.dark} />
      <B p={[0, 0.06, L / 3]} s={[W + 0.5, 0.12, 0.35]} m={mat.dark} />
      <B p={[0, 0.12 + (base - 0.12) / 2, 0]} s={[W + 0.06, base - 0.12, L + 0.06]} m={mat.navy} />
      <B p={[0, base + H / 2, 0]} s={[W, H, L]} m={mats} />
      <B p={[0, base + H + 0.04, 0]} s={[W + 0.05, 0.08, L + 0.05]} m={mat.white} />
      {/* blue brand stripe, both sides */}
      <B p={[W / 2 + 0.012, base + H - 0.3, 0]} s={[0.02, 0.14, L * 0.94]} m={mat.blue} cast={false} />
      <B p={[-W / 2 - 0.012, base + H - 0.3, 0]} s={[0.02, 0.14, L * 0.94]} m={mat.blue} cast={false} />
    </group>
  );
}

// ---------- generator set (40 ft) ----------
export function Genset({ position }: { position: V3 }) {
  const L = 12.19, W = 2.44, H = 2.59, base = 0.34;
  const top = base + H;
  const fans = useRef<THREE.Group>(null);
  const lamp = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a2a1a', emissive: COLORS.diesel, emissiveIntensity: 0, toneMapped: false }),
    []
  );
  useFrame((_, dt) => {
    lamp.emissiveIntensity = 0.15 + 4 * energy.diesel;
    if (fans.current && !energy.frozen) {
      for (const f of fans.current.children) f.rotation.y += dt * 10 * energy.diesel;
    }
  });
  const side = (s: 1 | -1) => {
    const x = s * (W / 2 + 0.012);
    const face = s > 0 ? '+x' : '-x';
    return (
      <group key={s}>
        <Panel p={[x, base + 1.4, -3.6]} w={2.6} h={1.7} m={mat.louvre} face={face} />
        <Panel p={[x, base + 1.4, 3.4]} w={2.6} h={1.7} m={mat.louvre} face={face} />
        <Panel p={[x, base + 1.15, -0.2]} w={1.0} h={2.05} m={mat.door} face={face} />
        <B p={[x + s * 0.02, base + 1.15, 0.15]} s={[0.04, 0.05, 0.18]} m={mat.dark} cast={false} />
      </group>
    );
  };
  return (
    <group position={position}>
      <Shell L={L} W={W} H={H} base={base} />
      {side(1)}
      {side(-1)}
      {/* radiator end */}
      <Panel p={[0, base + H * 0.48, L / 2 + 0.012]} w={W * 0.84} h={H * 0.78} m={mat.louvre} face="+z" />
      <mesh position={[W / 2 - 0.25, base + H - 0.25, L / 2 + 0.03]} scale={0.09} geometry={geo.sphere} material={lamp} />
      {/* roof: radiator fans */}
      <group ref={fans}>
        {[L / 2 - 1.35, L / 2 - 3.25].map(z => (
          <group key={z} position={[0, top + 0.34, z]}>
            {[0, 1, 2].map(i => (
              <B key={i} p={[0, 0, 0]} s={[1.42, 0.03, 0.2]} r={[0, (i * Math.PI) / 3, 0]} m={mat.steel} cast={false} />
            ))}
            <Cyl p={[0, 0.02, 0]} radius={0.16} h={0.08} m={mat.dark} cast={false} />
          </group>
        ))}
      </group>
      {[L / 2 - 1.35, L / 2 - 3.25].map(z => (
        <group key={z}>
          <Cyl p={[0, top + 0.16, z]} radius={0.86} h={0.3} m={mat.grey} />
          <Cyl p={[0, top + 0.312, z]} radius={0.76} h={0.01} m={mat.dark} cast={false} />
        </group>
      ))}
      {/* roof: exhaust silencer and stack */}
      <B p={[0.55, top + 0.25, -L / 2 + 2.2]} s={[0.2, 0.5, 0.2]} m={mat.grey} />
      <B p={[0.55, top + 0.25, -L / 2 + 3.6]} s={[0.2, 0.5, 0.2]} m={mat.grey} />
      <Cyl p={[0.55, top + 0.75, -L / 2 + 2.9]} radius={0.4} h={2.6} r={[Math.PI / 2, 0, 0]} m={mat.steel} />
      <Cyl p={[0.55, top + 1.35, -L / 2 + 1.75]} radius={0.17} h={1.3} m={mat.steel} />
      <Cyl p={[0.55, top + 2.04, -L / 2 + 1.75]} radius={0.2} h={0.08} m={mat.dark} />
    </group>
  );
}

// ---------- battery storage (20 ft) ----------
export function Battery({ position, index }: { position: V3; index: number }) {
  const L = 6.06, W = 2.44, H = 2.59, base = 0.34;
  const bars = useRef<THREE.Group>(null);
  const glow = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0b2a28', emissive: COLORS.storage, emissiveIntensity: 3, toneMapped: false }),
    []
  );
  useFrame(() => {
    const fill = THREE.MathUtils.clamp(energy.storage * 1.25 - index * 0.12, 0, 1);
    bars.current?.children.forEach((b, i) => {
      const f = THREE.MathUtils.clamp(fill * 1.1 - i * 0.05, 0.001, 1);
      b.scale.y = 1.2 * f;
      b.position.y = base + 0.55 + (1.2 * f) / 2;
    });
  });
  return (
    <group position={position}>
      <Shell L={L} W={W} H={H} base={base} />
      {[-1, 1].map(s => (
        <group key={s}>
          <Panel p={[s * (W / 2 + 0.012), base + 1.25, -1.4]} w={1.9} h={2.1} m={mat.louvre} face={s > 0 ? '+x' : '-x'} />
          <Panel p={[s * (W / 2 + 0.012), base + 1.25, 1.4]} w={1.9} h={2.1} m={mat.louvre} face={s > 0 ? '+x' : '-x'} />
        </group>
      ))}
      {/* charge display on the front end */}
      <Panel p={[0, base + 1.2, L / 2 + 0.012]} w={1.5} h={1.6} m={mat.dark} face="+z" />
      <group ref={bars}>
        {[-0.45, 0, 0.45].map(x => (
          <mesh key={x} position={[x, base + 1, L / 2 + 0.03]} scale={[0.26, 1, 0.02]} geometry={geo.box} material={glow} />
        ))}
      </group>
      <B p={[0, base + H + 0.35, -1.6]} s={[1.3, 0.6, 1.1]} m={mat.grey} />
    </group>
  );
}

// ---------- switchgear (20 ft) ----------
export function Switchgear({ position }: { position: V3 }) {
  const L = 6.06, W = 2.44, H = 2.59, base = 0.34;
  return (
    <group position={position}>
      <Shell L={L} W={W} H={H} base={base} />
      {[-1.7, -0.55, 0.6, 1.75].map(z => (
        <Panel key={z} p={[-(W / 2 + 0.012), base + 1.15, z]} w={0.95} h={2.0} m={mat.door} face="-x" />
      ))}
      <Panel p={[-(W / 2 + 0.014), base + 2.3, 2.3]} w={0.3} h={0.3} m={mat.warn} face="-x" />
      <B p={[0, base + H + 0.3, 1.5]} s={[1.0, 0.5, 0.9]} m={mat.grey} />
    </group>
  );
}

// ---------- step-up transformer ----------
export function Transformer({ position }: { position: V3 }) {
  const fins = useMemo(() => Array.from({ length: 9 }, (_, i) => -1.0 + i * 0.25), []);
  return (
    <group position={position}>
      <B p={[0, 0.15, 0]} s={[4.2, 0.3, 3.4]} m={mat.plinth} />
      <B p={[0, 1.45, 0]} s={[2.4, 2.3, 1.7]} m={mat.grey} />
      {fins.map(z => (
        <group key={z}>
          <B p={[1.55, 1.4, z]} s={[0.7, 1.8, 0.05]} m={mat.grey} />
          <B p={[-1.55, 1.4, z]} s={[0.7, 1.8, 0.05]} m={mat.grey} />
        </group>
      ))}
      <Cyl p={[0, 3.0, -0.4]} radius={0.32} h={1.6} r={[0, 0, Math.PI / 2]} m={mat.grey} />
      {[-0.7, 0, 0.7].map(x => (
        <group key={x}>
          <Cyl p={[x, 3.0, 0.35]} radius={0.09} h={1.0} m={mat.dark} low />
          {[0, 1, 2, 3].map(k => (
            <Cyl key={k} p={[x, 2.65 + k * 0.22, 0.35]} radius={0.17} h={0.05} m={mat.dark} low cast={false} />
          ))}
        </group>
      ))}
    </group>
  );
}

// ---------- horizontal fuel tank ----------
export function FuelTank({ position }: { position: V3 }) {
  return (
    <group position={position}>
      {[-2.8, 0, 2.8].map(x => (
        <B key={x} p={[x, 0.5, 0]} s={[0.4, 1.0, 2.6]} m={mat.dark} />
      ))}
      <Cyl p={[0, 2.0, 0]} radius={1.45} h={8.4} r={[0, 0, Math.PI / 2]} m={mat.white} />
      <Cyl p={[0, 2.0, 0]} radius={1.47} h={0.18} r={[0, 0, Math.PI / 2]} m={mat.blue} cast={false} />
      <B p={[1.8, 3.55, 0]} s={[0.6, 0.2, 0.6]} m={mat.grey} />
    </group>
  );
}

// ---------- water treatment: RO container + two tanks ----------
export function WaterPlant({ position }: { position: V3 }) {
  const ring = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0d2a33', emissive: COLORS.water, emissiveIntensity: 0, toneMapped: false }),
    []
  );
  useFrame(() => {
    ring.emissiveIntensity = 0.1 + 3.2 * energy.water;
  });
  return (
    <group position={position}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <Shell L={12.19} />
        {[-3.5, 0, 3.5].map(z => (
          <Panel key={z} p={[1.234, 1.5, z]} w={2.2} h={1.6} m={mat.louvre} face="+x" />
        ))}
      </group>
      {[-3, 3].map(x => (
        <group key={x} position={[x, 0, -5.2]}>
          <Cyl p={[0, 0.15, 0]} radius={1.6} h={0.3} m={mat.plinth} />
          <Cyl p={[0, 2.6, 0]} radius={1.3} h={4.6} m={mat.white} />
          <mesh position={[0, 3.6, 0]} scale={[1.32, 0.22, 1.32]} geometry={geo.cyl} material={ring} />
          <mesh position={[0, 4.95, 0]} scale={[1.3, 0.35, 1.3]} geometry={geo.sphere} material={mat.white} castShadow />
        </group>
      ))}
      <Cyl p={[0, 1.1, -3.2]} radius={0.14} h={6} r={[0, 0, Math.PI / 2]} m={mat.pipe} />
      <Cyl p={[-3, 1.1, -2.3]} radius={0.14} h={1.8} r={[Math.PI / 2, 0, 0]} m={mat.pipe} />
      <Cyl p={[3, 1.1, -2.3]} radius={0.14} h={1.8} r={[Math.PI / 2, 0, 0]} m={mat.pipe} />
    </group>
  );
}

// ---------- solar field (instanced) ----------
export function SolarField({ origin, rows, cols }: { origin: V3; rows: number; cols: number }) {
  const n = rows * cols;
  const panels = useRef<THREE.InstancedMesh>(null);
  const legs = useRef<THREE.InstancedMesh>(null);
  const panelGeo = useMemo(() => new THREE.BoxGeometry(4.2, 0.07, 2.3), []);
  const panelMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: cells(), roughness: 0.62, metalness: 0.2, envMapIntensity: 0.5, emissive: new THREE.Color(COLORS.solar), emissiveIntensity: 0 }),
    []
  );
  const dim = useMemo(() => new THREE.Color('#38445e'), []);
  const lit = useMemo(() => new THREE.Color('#ffffff'), []);
  const c = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    let li = 0;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const i = r * cols + k;
        const x = origin[0] + k * 4.6, z = origin[2] + r * 5.2;
        d.position.set(x, 1.35, z);
        d.rotation.set(0.42, 0, 0);
        d.scale.set(1, 1, 1);
        d.updateMatrix();
        panels.current!.setMatrixAt(i, d.matrix);
        panels.current!.setColorAt(i, dim);
        for (const [dz, h] of [[-0.75, 1.0], [0.75, 1.75]] as const) {
          d.position.set(x, h / 2, z + dz);
          d.rotation.set(0, 0, 0);
          d.scale.set(0.09, h, 0.09);
          d.updateMatrix();
          legs.current!.setMatrixAt(li++, d.matrix);
        }
      }
    }
    panels.current!.instanceMatrix.needsUpdate = true;
    legs.current!.instanceMatrix.needsUpdate = true;
  }, [origin, rows, cols]);

  useFrame(() => {
    const m = panels.current;
    if (!m) return;
    // a wave of light sweeps across the field as the sun comes up
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const a = THREE.MathUtils.clamp(energy.solar * 1.8 - (k / cols) * 0.8, 0, 1);
        c.copy(dim).lerp(lit, a);
        m.setColorAt(r * cols + k, c);
      }
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    panelMat.emissiveIntensity = 0.06 * energy.solar;
  });

  return (
    <group>
      <instancedMesh ref={panels} args={[panelGeo, panelMat, n]} castShadow receiveShadow />
      <instancedMesh ref={legs} args={[geo.box, mat.steel, n * 2]} castShadow />
    </group>
  );
}

// ---------- floodlight mast: bright before dawn, dims as the sun comes up ----------
export function FloodMast({ position, yaw = 0 }: { position: V3; yaw?: number }) {
  const lamp = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#fff1cf', emissiveIntensity: 0, toneMapped: false }),
    []
  );
  useFrame(() => {
    lamp.emissiveIntensity = 0.4 + 3.2 * Math.min(energy.diesel, 1 - energy.sun * 0.85);
  });
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <B p={[0, 0.2, 0]} s={[1.2, 0.4, 1.2]} m={mat.plinth} />
      <Cyl p={[0, 6, 0]} radius={0.14} h={12} m={mat.grey} low />
      <B p={[0, 12.1, 0]} s={[2.4, 0.12, 0.12]} m={mat.grey} />
      {[-0.8, 0, 0.8].map(x => (
        <group key={x} position={[x, 12.4, 0.15]} rotation={[0.5, 0, 0]}>
          <B p={[0, 0, 0]} s={[0.6, 0.45, 0.22]} m={mat.dark} />
          <mesh position={[0, 0, 0.115]} scale={[0.5, 0.36, 1]} geometry={geo.plane} material={lamp} />
        </group>
      ))}
    </group>
  );
}

// ---------- perimeter fence (posts, rails, light mesh) ----------
const fenceMesh = new THREE.MeshStandardMaterial({ color: '#9aa3ad', transparent: true, opacity: 0.16, roughness: 0.8, side: THREE.DoubleSide, depthWrite: false });
export function Fence({ min, max }: { min: [number, number]; max: [number, number] }) {
  const posts = useRef<THREE.InstancedMesh>(null);
  const sides = useMemo(() => {
    const [x0, z0] = min, [x1, z1] = max;
    return [
      { a: [x0, z0], b: [x1, z0] },
      { a: [x1, z0], b: [x1, z1] },
      { a: [x1, z1], b: [x0, z1] },
      { a: [x0, z1], b: [x0, z0] }
    ] as { a: [number, number]; b: [number, number] }[];
  }, [min, max]);
  const postPts = useMemo(() => {
    const out: [number, number][] = [];
    sides.forEach(({ a, b }) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.round(len / 4);
      for (let i = 0; i < n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    });
    return out;
  }, [sides]);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    postPts.forEach(([x, z], i) => {
      d.position.set(x, 1.1, z);
      d.scale.set(0.05, 2.2, 0.05);
      d.updateMatrix();
      posts.current!.setMatrixAt(i, d.matrix);
    });
    posts.current!.instanceMatrix.needsUpdate = true;
  }, [postPts]);
  return (
    <group>
      <instancedMesh ref={posts} args={[geo.cylLow, mat.grey, postPts.length]} />
      {sides.map(({ a, b }, i) => {
        const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        return (
          <group key={i} position={[cx, 0, cz]} rotation={[0, ry, 0]}>
            <B p={[0, 2.15, 0]} s={[len, 0.05, 0.05]} m={mat.grey} cast={false} />
            <B p={[0, 0.1, 0]} s={[len, 0.05, 0.05]} m={mat.grey} cast={false} />
            <mesh position={[0, 1.1, 0]} scale={[len, 2.1, 1]} geometry={geo.plane} material={fenceMesh} />
          </group>
        );
      })}
    </group>
  );
}

// ---------- fuel tanker truck (parked) ----------
const glass = new THREE.MeshStandardMaterial({ color: '#1c2a3a', roughness: 0.15, metalness: 0.6 });
export function FuelTruck({ position, yaw = 0 }: { position: V3; yaw?: number }) {
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <B p={[0, 0.85, 0]} s={[10.5, 0.35, 1.6]} m={mat.dark} />
      {/* cab */}
      <B p={[4.3, 1.9, 0]} s={[2.0, 2.2, 2.4]} m={mat.white} />
      <mesh position={[5.31, 2.35, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2.0, 0.9, 1]} geometry={geo.plane} material={glass} />
      <B p={[3.25, 2.0, 0]} s={[0.12, 2.0, 2.3]} m={mat.navy} />
      {/* tank */}
      <Cyl p={[-1.2, 2.25, 0]} radius={1.15} h={7.2} r={[0, 0, Math.PI / 2]} m={mat.white} />
      <Cyl p={[-1.2, 2.25, 0]} radius={1.17} h={0.25} r={[0, 0, Math.PI / 2]} m={mat.blue} cast={false} />
      {/* wheels */}
      {[4.2, -1.6, -3.0, -4.4].map(x =>
        [-1, 1].map(s => <Cyl key={`${x}${s}`} p={[x, 0.52, s * 1.05]} radius={0.52} h={0.4} r={[Math.PI / 2, 0, 0]} m={mat.dark} low />)
      )}
    </group>
  );
}

// ---------- crew member (hard hat, high-visibility vest) ----------
const vest = new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6 });
const skin = new THREE.MeshStandardMaterial({ color: '#6b4630', roughness: 0.8 });
const limb = new THREE.CapsuleGeometry(1, 1, 4, 10);
const Capsule = ({ p, r, len, m, rot }: { p: V3; r: number; len: number; m: THREE.Material; rot?: V3 }) => (
  <mesh position={p} rotation={rot} scale={[r, len / 2, r]} geometry={limb} material={m} castShadow />
);
export function Person({ position, yaw = 0 }: { position: V3; yaw?: number }) {
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <Capsule p={[-0.1, 0.46, 0]} r={0.075} len={0.62} m={mat.navy} />
      <Capsule p={[0.1, 0.46, 0]} r={0.075} len={0.62} m={mat.navy} />
      <Capsule p={[0, 1.16, 0]} r={0.19} len={0.36} m={vest} />
      <Capsule p={[-0.25, 1.12, 0.02]} r={0.06} len={0.46} m={vest} rot={[0.15, 0, 0.12]} />
      <Capsule p={[0.25, 1.12, 0.02]} r={0.06} len={0.46} m={vest} rot={[0.15, 0, -0.12]} />
      <mesh position={[0, 1.6, 0]} scale={0.12} geometry={geo.sphere} material={skin} castShadow />
      <mesh position={[0, 1.67, 0]} scale={[0.14, 0.09, 0.15]} geometry={geo.sphere} material={mat.white} castShadow />
      <mesh position={[0, 1.65, 0]} scale={[0.17, 0.015, 0.18]} geometry={geo.cyl} material={mat.white} />
    </group>
  );
}

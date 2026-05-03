import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ── Seeded PRNG ── */
function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ═══════════════ BUTTERFLIES — instanced for max perf ═══════════════ */
const BUTTERFLY_COUNT = 140;

const Butterflies = () => {
  const wingLRef = useRef<THREE.InstancedMesh>(null);
  const wingRRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const rng = mulberry32(9988);
    const colors = [
      new THREE.Color("#ff69b4"), new THREE.Color("#ffd700"), new THREE.Color("#87ceeb"),
      new THREE.Color("#ff6347"), new THREE.Color("#dda0dd"), new THREE.Color("#ffa07a"),
      new THREE.Color("#98fb98"), new THREE.Color("#f0e68c"), new THREE.Color("#ff85c0"),
      new THREE.Color("#b0e0e6"), new THREE.Color("#ffb6c1"), new THREE.Color("#e6e6fa"),
    ];
    return Array.from({ length: BUTTERFLY_COUNT }, () => ({
      baseX: (rng() - 0.5) * 50,
      baseY: 0.5 + rng() * 4,
      baseZ: -rng() * 420,
      color: colors[Math.floor(rng() * colors.length)],
      phase: rng() * Math.PI * 2,
      speed: 0.4 + rng() * 1.0,
      radius: 2 + rng() * 5,
    }));
  }, []);

  // Set per-instance colors ONCE (they never change)
  useEffect(() => {
    if (!wingLRef.current || !wingRRef.current) return;
    for (let i = 0; i < BUTTERFLY_COUNT; i++) {
      wingLRef.current.setColorAt(i, data[i].color);
      wingRRef.current.setColorAt(i, data[i].color);
    }
    if (wingLRef.current.instanceColor) wingLRef.current.instanceColor.needsUpdate = true;
    if (wingRRef.current.instanceColor) wingRRef.current.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame((_, delta) => {
    if (!wingLRef.current || !wingRRef.current || !bodyRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    for (let i = 0; i < BUTTERFLY_COUNT; i++) {
      const d = data[i];
      const px = d.baseX + Math.sin(t * d.speed + d.phase) * d.radius;
      const py = d.baseY + Math.sin(t * 0.8 + d.phase) * 0.6;
      const pz = d.baseZ + Math.cos(t * d.speed * 0.7 + d.phase) * d.radius;
      const ry = t * d.speed;
      const wing = Math.sin(t * 12 + d.phase) * 0.7;
      const cosRy = Math.cos(ry);
      const sinRy = Math.sin(ry);

      // Body
      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);

      // Left wing
      dummy.position.set(px - cosRy * 0.06, py, pz + sinRy * 0.06);
      dummy.rotation.set(0, ry, wing);
      dummy.updateMatrix();
      wingLRef.current.setMatrixAt(i, dummy.matrix);

      // Right wing
      dummy.position.set(px + cosRy * 0.06, py, pz - sinRy * 0.06);
      dummy.rotation.set(0, ry, -wing);
      dummy.updateMatrix();
      wingRRef.current.setMatrixAt(i, dummy.matrix);
    }
    wingLRef.current.instanceMatrix.needsUpdate = true;
    wingRRef.current.instanceMatrix.needsUpdate = true;
    bodyRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={wingLRef} args={[undefined, undefined, BUTTERFLY_COUNT]} frustumCulled={false}>
        <planeGeometry args={[0.2, 0.14]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.85} />
      </instancedMesh>
      <instancedMesh ref={wingRRef} args={[undefined, undefined, BUTTERFLY_COUNT]} frustumCulled={false}>
        <planeGeometry args={[0.2, 0.14]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.85} />
      </instancedMesh>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, BUTTERFLY_COUNT]} frustumCulled={false}>
        <capsuleGeometry args={[0.012, 0.07, 2, 3]} />
        <meshBasicMaterial color="#333" />
      </instancedMesh>
    </group>
  );
};

/* ═══════════════ FIREFLIES — fully instanced ═══════════════ */
const FIREFLY_COUNT = 70;

const Fireflies = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const rng = mulberry32(7766);
    return Array.from({ length: FIREFLY_COUNT }, () => ({
      baseX: (rng() - 0.5) * 30,
      baseY: 0.3 + rng() * 2.5,
      baseZ: -rng() * 420,
      phase: rng() * Math.PI * 2,
      speed: 0.3 + rng() * 0.8,
      radius: 0.5 + rng() * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    for (let i = 0; i < FIREFLY_COUNT; i++) {
      const d = data[i];
      dummy.position.set(
        d.baseX + Math.sin(t * d.speed + d.phase) * d.radius,
        d.baseY + Math.sin(t * 1.2 + d.phase) * 0.4,
        d.baseZ + Math.cos(t * d.speed * 0.5 + d.phase) * d.radius,
      );
      const s = 0.03 + Math.sin(t * 3 + d.phase) * 0.015;
      dummy.scale.setScalar(s / 0.03);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, FIREFLY_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[0.03, 4, 3]} />
      <meshBasicMaterial color="#fff8a0" transparent opacity={0.95} toneMapped={false} />
    </instancedMesh>
  );
};

/* ═══════════════ RABBITS — instanced ═══════════════ */
const RABBIT_COUNT = 14;

const Rabbits = () => {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const positions = useMemo(() => {
    const rng = mulberry32(5555);
    return Array.from({ length: RABBIT_COUNT }, () => {
      const side = rng() > 0.5 ? 1 : -1;
      return { x: side * (2.5 + rng() * 8), z: -rng() * 400, phase: rng() * 10 };
    });
  }, []);

  useFrame((_, delta) => {
    if (!bodyRef.current || !headRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    for (let i = 0; i < RABBIT_COUNT; i++) {
      const p = positions[i];
      const hop = Math.abs(Math.sin(t * 1.2 + p.phase)) * 0.08;
      dummy.position.set(p.x, 0.18 + hop, p.z);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, 0.38 + hop, p.z + 0.08);
      dummy.scale.set(0.67, 0.67, 0.67);
      dummy.updateMatrix();
      headRef.current.setMatrixAt(i, dummy.matrix);
    }
    bodyRef.current.instanceMatrix.needsUpdate = true;
    headRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, RABBIT_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.18, 6, 5]} />
        <meshLambertMaterial color="#e8ddd0" />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, RABBIT_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.18, 6, 5]} />
        <meshLambertMaterial color="#efe5d8" />
      </instancedMesh>
    </group>
  );
};

/* ═══════════════ DEER — instanced ═══════════════ */
const DEER_COUNT = 7;

const DeerGroup = () => {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const positions: [number, number, number][] = useMemo(() => [
    [-12, 0.7, -50], [14, 0.7, -100], [-10, 0.7, -160],
    [11, 0.7, -220], [-13, 0.7, -280], [10, 0.7, -340], [-11, 0.7, -390],
  ], []);

  useFrame((_, delta) => {
    if (!bodyRef.current || !headRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    for (let i = 0; i < DEER_COUNT; i++) {
      const p = positions[i];
      dummy.position.set(p[0], p[1], p[2]);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, t * 0.1 + i * 2, 0);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p[0], p[1] + 0.3, p[2] + 0.45);
      dummy.rotation.x = -0.3 + Math.sin(t * 0.8 + i) * 0.1;
      dummy.scale.set(0.6, 0.6, 0.6);
      dummy.updateMatrix();
      headRef.current.setMatrixAt(i, dummy.matrix);
    }
    bodyRef.current.instanceMatrix.needsUpdate = true;
    headRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, DEER_COUNT]} frustumCulled={false}>
        <capsuleGeometry args={[0.25, 0.6, 3, 6]} />
        <meshLambertMaterial color="#b5895a" />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, DEER_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.25, 5, 5]} />
        <meshLambertMaterial color="#c49a6c" />
      </instancedMesh>
    </group>
  );
};

/* ═══════════════ EXPORT ═══════════════ */
const Animals = () => (
  <group>
    <Butterflies />
    <Fireflies />
    <Rabbits />
    <DeerGroup />
  </group>
);

export default Animals;

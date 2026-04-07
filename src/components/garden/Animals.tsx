import { useRef, useMemo } from "react";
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

/* ═══════════════ BUTTERFLIES — instanced for perf ═══════════════ */
const BUTTERFLY_COUNT = 80;

const Butterflies = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(9988), []);
  const timeRef = useRef(0);

  const data = useMemo(() => {
    const colors = ["#ff69b4", "#ffd700", "#87ceeb", "#ff6347", "#dda0dd", "#ffa07a", "#98fb98", "#f0e68c", "#ff85c0", "#b0e0e6"];
    return Array.from({ length: BUTTERFLY_COUNT }, () => ({
      baseX: (rng() - 0.5) * 40,
      baseY: 0.4 + rng() * 3.5,
      baseZ: -rng() * 420,
      color: colors[Math.floor(rng() * colors.length)],
      phase: rng() * Math.PI * 2,
      speed: 0.4 + rng() * 1.2,
      radius: 1.5 + rng() * 4,
    }));
  }, [rng]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    ref.current.children.forEach((group, i) => {
      const d = data[i];
      group.position.x = d.baseX + Math.sin(t * d.speed + d.phase) * d.radius;
      group.position.y = d.baseY + Math.sin(t * 0.8 + d.phase) * 0.6;
      group.position.z = d.baseZ + Math.cos(t * d.speed * 0.7 + d.phase) * d.radius;
      group.rotation.y = t * d.speed;
      const wing = Math.sin(t * 12 + d.phase) * 0.6;
      if (group.children[0]) group.children[0].rotation.y = wing;
      if (group.children[1]) group.children[1].rotation.y = -wing;
    });
  });

  return (
    <group ref={ref}>
      {data.map((d, i) => (
        <group key={i}>
          <mesh position={[-0.06, 0, 0]}>
            <planeGeometry args={[0.18, 0.12]} />
            <meshPhongMaterial color={d.color} emissive={d.color} emissiveIntensity={0.3} side={THREE.DoubleSide} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.06, 0, 0]}>
            <planeGeometry args={[0.18, 0.12]} />
            <meshPhongMaterial color={d.color} emissive={d.color} emissiveIntensity={0.3} side={THREE.DoubleSide} transparent opacity={0.85} />
          </mesh>
          <mesh>
            <capsuleGeometry args={[0.012, 0.07, 2, 3]} />
            <meshLambertMaterial color="#333" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ═══════════════ FIREFLIES ═══════════════ */
const FIREFLY_COUNT = 50;

const Fireflies = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(7766), []);
  const timeRef = useRef(0);

  const data = useMemo(() => {
    return Array.from({ length: FIREFLY_COUNT }, () => ({
      baseX: (rng() - 0.5) * 30,
      baseY: 0.3 + rng() * 2.5,
      baseZ: -rng() * 420,
      phase: rng() * Math.PI * 2,
      speed: 0.3 + rng() * 0.8,
      radius: 0.5 + rng() * 2,
    }));
  }, [rng]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    ref.current.children.forEach((group, i) => {
      const d = data[i];
      group.position.x = d.baseX + Math.sin(t * d.speed + d.phase) * d.radius;
      group.position.y = d.baseY + Math.sin(t * 1.2 + d.phase) * 0.4;
      group.position.z = d.baseZ + Math.cos(t * d.speed * 0.5 + d.phase) * d.radius;
      // Pulsing glow
      const scale = 0.03 + Math.sin(t * 3 + d.phase) * 0.015;
      group.scale.setScalar(scale / 0.03);
    });
  });

  return (
    <group ref={ref}>
      {data.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.03, 4, 4]} />
          <meshBasicMaterial color="#fffacd" transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/* ═══════════════ RABBITS ═══════════════ */
const RABBIT_COUNT = 14;

const Rabbit = ({ position }: { position: [number, number, number] }) => {
  const ref = useRef<THREE.Group>(null);
  const timeRef = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    ref.current.position.y = position[1] + Math.abs(Math.sin(timeRef.current * 1.2)) * 0.08;
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.18, 8, 6]} />
        <meshPhongMaterial color="#e8ddd0" shininess={20} />
      </mesh>
      <mesh position={[0, 0.38, 0.08]}>
        <sphereGeometry args={[0.12, 8, 6]} />
        <meshPhongMaterial color="#efe5d8" shininess={20} />
      </mesh>
      <mesh position={[-0.04, 0.55, 0.06]} rotation={[0.2, 0, -0.15]}>
        <capsuleGeometry args={[0.025, 0.12, 2, 4]} />
        <meshPhongMaterial color="#efe5d8" />
      </mesh>
      <mesh position={[0.04, 0.55, 0.06]} rotation={[0.2, 0, 0.15]}>
        <capsuleGeometry args={[0.025, 0.12, 2, 4]} />
        <meshPhongMaterial color="#efe5d8" />
      </mesh>
      <mesh position={[0, 0.2, -0.18]}>
        <sphereGeometry args={[0.06, 6, 4]} />
        <meshPhongMaterial color="#fff" />
      </mesh>
      <mesh position={[0, 0.36, 0.19]}>
        <sphereGeometry args={[0.02, 4, 4]} />
        <meshLambertMaterial color="#ffb0b0" />
      </mesh>
    </group>
  );
};

const Rabbits = () => {
  const rng = useMemo(() => mulberry32(5555), []);
  const positions = useMemo<[number, number, number][]>(() => {
    return Array.from({ length: RABBIT_COUNT }, () => {
      const side = rng() > 0.5 ? 1 : -1;
      return [side * (2.5 + rng() * 8), 0, -rng() * 400] as [number, number, number];
    });
  }, [rng]);

  return (
    <group>
      {positions.map((p, i) => <Rabbit key={i} position={p} />)}
    </group>
  );
};

/* ═══════════════ DEER ═══════════════ */
const Deer = ({ position }: { position: [number, number, number] }) => {
  const ref = useRef<THREE.Group>(null);
  const timeRef = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const head = ref.current.children[1];
    if (head) head.rotation.x = -0.3 + Math.sin(timeRef.current * 0.8) * 0.1;
  });

  return (
    <group ref={ref} position={position} rotation={[0, Math.random() * Math.PI * 2, 0]}>
      <mesh position={[0, 0.7, 0]}>
        <capsuleGeometry args={[0.25, 0.6, 4, 8]} />
        <meshPhongMaterial color="#b5895a" shininess={15} />
      </mesh>
      <group position={[0, 1.0, 0.45]}>
        <mesh>
          <sphereGeometry args={[0.15, 6, 6]} />
          <meshPhongMaterial color="#c49a6c" shininess={15} />
        </mesh>
        <mesh position={[-0.06, 0.18, 0]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.015, 0.01, 0.2, 3]} />
          <meshLambertMaterial color="#8b7355" />
        </mesh>
        <mesh position={[0.06, 0.18, 0]} rotation={[0, 0, 0.4]}>
          <cylinderGeometry args={[0.015, 0.01, 0.2, 3]} />
          <meshLambertMaterial color="#8b7355" />
        </mesh>
      </group>
      {[[-0.12, 0.25, 0.2], [0.12, 0.25, 0.2], [-0.12, 0.25, -0.2], [0.12, 0.25, -0.2]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.04, 0.03, 0.5, 4]} />
          <meshPhongMaterial color="#9a7a52" />
        </mesh>
      ))}
      <mesh position={[0, 0.8, -0.35]}>
        <sphereGeometry args={[0.05, 4, 4]} />
        <meshLambertMaterial color="#fff8e0" />
      </mesh>
    </group>
  );
};

const DeerGroup = () => {
  const positions: [number, number, number][] = [
    [-12, 0, -50], [14, 0, -100], [-10, 0, -160],
    [11, 0, -220], [-13, 0, -280], [10, 0, -340], [-11, 0, -390],
  ];
  return (
    <group>
      {positions.map((p, i) => <Deer key={i} position={p} />)}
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

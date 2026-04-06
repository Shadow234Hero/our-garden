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

/* ═══════════════ CLOUDS ═══════════════ */
const CLOUD_COUNT = 28;

const CloudLayer = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(7777), []);

  const clouds = useMemo(() => {
    return Array.from({ length: CLOUD_COUNT }, () => {
      const x = (rng() - 0.5) * 300;
      const y = 45 + rng() * 35;
      const z = -rng() * 420;
      const scale = 3 + rng() * 6;
      const speed = 0.3 + rng() * 0.5;
      // Each cloud = cluster of 3-5 puffs
      const puffs = Array.from({ length: 3 + Math.floor(rng() * 3) }, () => ({
        ox: (rng() - 0.5) * scale * 0.8,
        oy: (rng() - 0.5) * scale * 0.2,
        oz: (rng() - 0.5) * scale * 0.5,
        s: scale * (0.5 + rng() * 0.6),
      }));
      return { x, y, z, speed, puffs };
    });
  }, [rng]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.children.forEach((group, i) => {
      group.position.x += clouds[i].speed * delta;
      if (group.position.x > 180) group.position.x = -180;
    });
  });

  return (
    <group ref={ref}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]}>
          {c.puffs.map((p, j) => (
            <mesh key={j} position={[p.ox, p.oy, p.oz]}>
              <sphereGeometry args={[p.s, 8, 6]} />
              <meshLambertMaterial color="#ffffff" transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/* ═══════════════ BIRDS ═══════════════ */
const BIRD_COUNT = 18;

const Birds = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(3456), []);

  const birds = useMemo(() => {
    return Array.from({ length: BIRD_COUNT }, () => ({
      x: (rng() - 0.5) * 120,
      y: 20 + rng() * 30,
      z: -rng() * 400,
      speed: 2 + rng() * 3,
      wingPhase: rng() * Math.PI * 2,
      circleR: 10 + rng() * 20,
      circleSpeed: 0.15 + rng() * 0.2,
    }));
  }, [rng]);

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;

    ref.current.children.forEach((group, i) => {
      const b = birds[i];
      // Circular soaring pattern
      group.position.x = b.x + Math.cos(t * b.circleSpeed) * b.circleR;
      group.position.z = b.z + Math.sin(t * b.circleSpeed) * b.circleR;
      group.position.y = b.y + Math.sin(t * 0.5 + b.wingPhase) * 2;
      // Face direction of movement
      group.rotation.y = -t * b.circleSpeed + Math.PI / 2;

      // Wing flap — children 0 = left wing, 1 = right wing
      const wingAngle = Math.sin(t * 6 + b.wingPhase) * 0.4;
      if (group.children[0]) group.children[0].rotation.z = wingAngle;
      if (group.children[1]) group.children[1].rotation.z = -wingAngle;
    });
  });

  return (
    <group ref={ref}>
      {birds.map((_, i) => (
        <group key={i}>
          {/* Left wing */}
          <mesh position={[-0.15, 0, 0]} rotation={[0, 0, 0]}>
            <planeGeometry args={[0.4, 0.12]} />
            <meshLambertMaterial color="#1a1a2e" side={THREE.DoubleSide} />
          </mesh>
          {/* Right wing */}
          <mesh position={[0.15, 0, 0]} rotation={[0, 0, 0]}>
            <planeGeometry args={[0.4, 0.12]} />
            <meshLambertMaterial color="#1a1a2e" side={THREE.DoubleSide} />
          </mesh>
          {/* Body */}
          <mesh>
            <sphereGeometry args={[0.06, 4, 3]} />
            <meshLambertMaterial color="#222" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ═══════════════ SUN GLOW ═══════════════ */
const SunGlow = () => {
  return (
    <group position={[150, 80, -100]}>
      <mesh>
        <sphereGeometry args={[8, 16, 16]} />
        <meshBasicMaterial color="#fff8e0" transparent opacity={0.9} />
      </mesh>
      {/* Glow halo */}
      <mesh>
        <sphereGeometry args={[14, 16, 16]} />
        <meshBasicMaterial color="#ffedba" transparent opacity={0.15} />
      </mesh>
      <pointLight intensity={0.5} color="#fff0c0" distance={300} />
    </group>
  );
};

/* ═══════════════ EXPORT ═══════════════ */
const SkyElements = () => (
  <group>
    <CloudLayer />
    <Birds />
    <SunGlow />
  </group>
);

export default SkyElements;

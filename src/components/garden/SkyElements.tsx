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

/* ═══════════════ VOLUMETRIC CLOUDS ═══════════════ */
const CLOUD_COUNT = 35;

const CloudLayer = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(7777), []);

  const clouds = useMemo(() => {
    return Array.from({ length: CLOUD_COUNT }, () => {
      const x = (rng() - 0.5) * 350;
      const y = 40 + rng() * 40;
      const z = -rng() * 420;
      const scale = 4 + rng() * 8;
      const speed = 0.2 + rng() * 0.4;
      // Each cloud = cluster of 5-8 puffs for volumetric look
      const puffCount = 5 + Math.floor(rng() * 4);
      const puffs = Array.from({ length: puffCount }, () => ({
        ox: (rng() - 0.5) * scale * 1.2,
        oy: (rng() - 0.3) * scale * 0.3,
        oz: (rng() - 0.5) * scale * 0.6,
        s: scale * (0.4 + rng() * 0.5),
      }));
      return { x, y, z, speed, puffs };
    });
  }, [rng]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.children.forEach((group, i) => {
      group.position.x += clouds[i].speed * delta;
      if (group.position.x > 200) group.position.x = -200;
    });
  });

  return (
    <group ref={ref}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]}>
          {c.puffs.map((p, j) => (
            <mesh key={j} position={[p.ox, p.oy, p.oz]}>
              <sphereGeometry args={[p.s, 12, 8]} />
              <meshLambertMaterial color="#ffffff" transparent opacity={0.55} />
            </mesh>
          ))}
          {/* Bottom shadow layer for depth */}
          <mesh position={[0, -c.puffs[0].s * 0.3, 0]}>
            <sphereGeometry args={[c.puffs[0].s * 1.1, 10, 6]} />
            <meshLambertMaterial color="#d0d8e0" transparent opacity={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ═══════════════ BIRDS ═══════════════ */
const BIRD_COUNT = 22;

const Birds = () => {
  const ref = useRef<THREE.Group>(null);
  const rng = useMemo(() => mulberry32(3456), []);

  const birds = useMemo(() => {
    return Array.from({ length: BIRD_COUNT }, () => ({
      x: (rng() - 0.5) * 140,
      y: 18 + rng() * 35,
      z: -rng() * 420,
      speed: 2 + rng() * 3,
      wingPhase: rng() * Math.PI * 2,
      circleR: 10 + rng() * 25,
      circleSpeed: 0.12 + rng() * 0.18,
    }));
  }, [rng]);

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    ref.current.children.forEach((group, i) => {
      const b = birds[i];
      group.position.x = b.x + Math.cos(t * b.circleSpeed) * b.circleR;
      group.position.z = b.z + Math.sin(t * b.circleSpeed) * b.circleR;
      group.position.y = b.y + Math.sin(t * 0.5 + b.wingPhase) * 2;
      group.rotation.y = -t * b.circleSpeed + Math.PI / 2;
      const wingAngle = Math.sin(t * 6 + b.wingPhase) * 0.4;
      if (group.children[0]) group.children[0].rotation.z = wingAngle;
      if (group.children[1]) group.children[1].rotation.z = -wingAngle;
    });
  });

  return (
    <group ref={ref}>
      {birds.map((_, i) => (
        <group key={i}>
          <mesh position={[-0.15, 0, 0]}>
            <planeGeometry args={[0.4, 0.12]} />
            <meshLambertMaterial color="#1a1a2e" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.15, 0, 0]}>
            <planeGeometry args={[0.4, 0.12]} />
            <meshLambertMaterial color="#1a1a2e" side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.06, 4, 3]} />
            <meshLambertMaterial color="#222" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ═══════════════ SUN — Large, warm, with rays ═══════════════ */
const SunGlow = () => {
  const raysRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!raysRef.current) return;
    timeRef.current += delta;
    raysRef.current.rotation.z = timeRef.current * 0.02;
  });

  return (
    <group position={[120, 75, -150]}>
      {/* Core sun */}
      <mesh>
        <sphereGeometry args={[10, 20, 20]} />
        <meshBasicMaterial color="#fff8dc" />
      </mesh>
      {/* Inner glow */}
      <mesh>
        <sphereGeometry args={[14, 16, 16]} />
        <meshBasicMaterial color="#fff3b0" transparent opacity={0.4} />
      </mesh>
      {/* Outer glow halo */}
      <mesh>
        <sphereGeometry args={[22, 16, 16]} />
        <meshBasicMaterial color="#ffedba" transparent opacity={0.12} />
      </mesh>
      {/* Large atmospheric glow */}
      <mesh>
        <sphereGeometry args={[35, 12, 12]} />
        <meshBasicMaterial color="#ffe4a0" transparent opacity={0.06} />
      </mesh>
      {/* Rotating sun rays */}
      <group ref={raysRef}>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * 18, Math.sin(angle) * 18, 0]} rotation={[0, 0, angle]}>
              <planeGeometry args={[1.5, 12]} />
              <meshBasicMaterial color="#fff8c0" transparent opacity={0.08} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      </group>
      <pointLight intensity={0.8} color="#fff0c0" distance={400} />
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

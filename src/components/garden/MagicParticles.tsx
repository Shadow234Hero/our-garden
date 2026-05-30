import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Floating golden dust motes / pollen / sparkles
 * that drift through the air like a heavenly paradise.
 * Fully instanced for 60fps.
 */

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MOTE_COUNT = 320;

const MagicParticles = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const rng = mulberry32(31415);
    return Array.from({ length: MOTE_COUNT }, () => ({
      x: (rng() - 0.5) * 60,
      y: 0.3 + rng() * 8,
      z: -rng() * 430,
      phase: rng() * Math.PI * 2,
      driftSpeed: 0.1 + rng() * 0.3,
      floatSpeed: 0.4 + rng() * 0.8,
      floatAmp: 0.3 + rng() * 1.0,
      driftAmp: 0.5 + rng() * 2.0,
      baseScale: 0.02 + rng() * 0.04,
      pulseSpeed: 1.5 + rng() * 2.0,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const t = timeRef.current;

    for (let i = 0; i < MOTE_COUNT; i++) {
      const p = particles[i];
      const x = p.x + Math.sin(t * p.driftSpeed + p.phase) * p.driftAmp;
      const y = p.y + Math.sin(t * p.floatSpeed + p.phase) * p.floatAmp;
      const z = p.z + Math.cos(t * p.driftSpeed * 0.7 + p.phase) * p.driftAmp * 0.5;
      // Pulsing glow size
      const s = p.baseScale * (0.7 + Math.sin(t * p.pulseSpeed + p.phase) * 0.3);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(s / 0.03);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, MOTE_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[0.03, 4, 3]} />
      <meshBasicMaterial color="#fff8d0" transparent opacity={0.7} />
    </instancedMesh>
  );
};

export default MagicParticles;

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleHeartProps {
  scrollProgress: number;
}

const PARTICLE_COUNT = 250;

const ParticleHeart = ({ scrollProgress }: ParticleHeartProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const { initialPositions, targetPositions, colors } = useMemo(() => {
    const init = new Float32Array(PARTICLE_COUNT * 3);
    const target = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Scattered around the finale zone (z ~ -340 to -370)
      init[i * 3] = (Math.random() - 0.5) * 20;
      init[i * 3 + 1] = Math.random() * 10 + 2;
      init[i * 3 + 2] = -340 + (Math.random() - 0.5) * 15;

      // Heart shape
      const t = (i / PARTICLE_COUNT) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

      target[i * 3] = hx * 0.22;
      target[i * 3 + 1] = hy * 0.22 + 6;
      target[i * 3 + 2] = -355;

      const p = Math.random();
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.3 + p * 0.4;
      colors[i * 3 + 2] = 0.4 + p * 0.35;
    }

    return { initialPositions: init, targetPositions: target, colors };
  }, []);

  const posBuffer = useMemo(() => initialPositions.slice(), [initialPositions]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;
    const formProgress = Math.max(0, Math.min(1, (scrollProgress - 0.88) / 0.12));
    const arr = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      arr[idx] = THREE.MathUtils.lerp(
        initialPositions[idx] + Math.sin(timeRef.current + i) * 0.2,
        targetPositions[idx],
        formProgress
      );
      arr[idx + 1] = THREE.MathUtils.lerp(
        initialPositions[idx + 1] + Math.cos(timeRef.current * 0.7 + i) * 0.15,
        targetPositions[idx + 1],
        formProgress
      );
      arr[idx + 2] = THREE.MathUtils.lerp(
        initialPositions[idx + 2],
        targetPositions[idx + 2],
        formProgress
      );
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posBuffer, 3]} count={PARTICLE_COUNT} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={PARTICLE_COUNT} />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        vertexColors
        transparent
        opacity={scrollProgress > 0.82 ? 1 : 0.15}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleHeart;

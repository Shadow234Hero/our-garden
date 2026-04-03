import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleHeartProps {
  scrollProgress: number;
}

const PARTICLE_COUNT = 200;

const ParticleHeart = ({ scrollProgress }: ParticleHeartProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const { initialPositions, targetPositions, colors } = useMemo(() => {
    const initialPositions = new Float32Array(PARTICLE_COUNT * 3);
    const targetPositions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      initialPositions[i * 3] = (Math.random() - 0.5) * 15;
      initialPositions[i * 3 + 1] = Math.random() * 8 + 2;
      initialPositions[i * 3 + 2] = -110 + (Math.random() - 0.5) * 8;

      const t = (i / PARTICLE_COUNT) * Math.PI * 2;
      const heartX = 16 * Math.pow(Math.sin(t), 3);
      const heartY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

      targetPositions[i * 3] = heartX * 0.2;
      targetPositions[i * 3 + 1] = heartY * 0.2 + 5;
      targetPositions[i * 3 + 2] = -110;

      const p = Math.random();
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.3 + p * 0.4;
      colors[i * 3 + 2] = 0.4 + p * 0.4;
    }

    return { initialPositions, targetPositions, colors };
  }, []);

  const posBuffer = useMemo(() => initialPositions.slice(), [initialPositions]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;
    const formProgress = Math.max(0, (scrollProgress - 0.85) / 0.15);
    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      posArray[idx] = THREE.MathUtils.lerp(initialPositions[idx] + Math.sin(timeRef.current + i) * 0.3, targetPositions[idx], formProgress);
      posArray[idx + 1] = THREE.MathUtils.lerp(initialPositions[idx + 1] + Math.cos(timeRef.current * 0.7 + i) * 0.2, targetPositions[idx + 1], formProgress);
      posArray[idx + 2] = THREE.MathUtils.lerp(initialPositions[idx + 2], targetPositions[idx + 2], formProgress);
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
        size={0.25}
        vertexColors
        transparent
        opacity={scrollProgress > 0.8 ? 1 : 0.2}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleHeart;

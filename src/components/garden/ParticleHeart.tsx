import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleHeartProps {
  scrollProgress: number;
}

const PARTICLE_COUNT = 300;

const ParticleHeart = ({ scrollProgress }: ParticleHeartProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const { positions, targetPositions, colors } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const targetPositions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Random starting positions (scattered)
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 10 + 2;
      positions[i * 3 + 2] = -110 + (Math.random() - 0.5) * 10;

      // Heart shape target
      const t = (i / PARTICLE_COUNT) * Math.PI * 2;
      const heartX = 16 * Math.pow(Math.sin(t), 3);
      const heartY =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      targetPositions[i * 3] = heartX * 0.25;
      targetPositions[i * 3 + 1] = heartY * 0.25 + 5;
      targetPositions[i * 3 + 2] = -110;

      // Pink/red colors
      const pinkness = Math.random();
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.4 + pinkness * 0.3;
      colors[i * 3 + 2] = 0.5 + pinkness * 0.3;
    }

    return { positions, targetPositions, colors };
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;

    const geo = pointsRef.current.geometry;
    const posArray = geo.attributes.position.array as Float32Array;
    const formProgress = Math.max(0, (scrollProgress - 0.85) / 0.15);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      posArray[idx] = THREE.MathUtils.lerp(
        positions[idx] + Math.sin(timeRef.current + i) * 0.5,
        targetPositions[idx],
        formProgress
      );
      posArray[idx + 1] = THREE.MathUtils.lerp(
        positions[idx + 1] + Math.cos(timeRef.current * 0.7 + i) * 0.3,
        targetPositions[idx + 1],
        formProgress
      );
      posArray[idx + 2] = THREE.MathUtils.lerp(
        positions[idx + 2],
        targetPositions[idx + 2],
        formProgress
      );
    }
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.slice(), 3]}
          count={PARTICLE_COUNT}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
          count={PARTICLE_COUNT}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.2}
        vertexColors
        transparent
        opacity={scrollProgress > 0.8 ? 1 : 0.3}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleHeart;

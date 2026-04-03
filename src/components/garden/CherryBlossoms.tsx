import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PETAL_COUNT = 80;

interface CherryBlossomsProps {
  scrollProgress: number;
}

const CherryBlossoms = ({ scrollProgress }: CherryBlossomsProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);

  const petals = useMemo(() => {
    return Array.from({ length: PETAL_COUNT }, () => ({
      x: (Math.random() - 0.5) * 50,
      y: 4 + Math.random() * 12,
      z: -Math.random() * 130,
      speedY: 0.2 + Math.random() * 0.4,
      speedX: (Math.random() - 0.5) * 0.3,
      rotSpeed: (Math.random() - 0.5) * 1.5,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petals[i];
      const t = timeRef.current;
      const y = ((p.y - t * p.speedY) % 16 + 16) % 16;
      const x = p.x + Math.sin(t * 0.4 + p.phase) * 1.5;

      dummy.position.set(x, y, p.z);
      dummy.rotation.set(t * p.rotSpeed, t * 0.4, t * 0.2);
      dummy.scale.setScalar(0.06);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PETAL_COUNT]}>
      <planeGeometry args={[1, 0.7]} />
      <meshStandardMaterial
        color="#ffc0cb"
        emissive="#ff69b4"
        emissiveIntensity={0.3}
        side={THREE.DoubleSide}
        transparent
        opacity={0.85}
      />
    </instancedMesh>
  );
};

export default CherryBlossoms;

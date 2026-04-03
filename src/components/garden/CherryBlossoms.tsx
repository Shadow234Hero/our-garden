import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PETAL_COUNT = 150;

interface CherryBlossomsProps {
  scrollProgress: number;
}

const CherryBlossoms = ({ scrollProgress }: CherryBlossomsProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);

  const petals = useMemo(() => {
    return Array.from({ length: PETAL_COUNT }, () => ({
      x: (Math.random() - 0.5) * 60,
      y: 5 + Math.random() * 15,
      z: -Math.random() * 120,
      speedY: 0.3 + Math.random() * 0.5,
      speedX: (Math.random() - 0.5) * 0.5,
      rotSpeed: (Math.random() - 0.5) * 2,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petals[i];
      const t = timeRef.current;
      const y = ((p.y - t * p.speedY) % 20 + 20) % 20;
      const x = p.x + Math.sin(t * 0.5 + p.phase) * 2;

      dummy.position.set(x, y, p.z + scrollProgress * -120 * 0.1);
      dummy.rotation.set(t * p.rotSpeed, t * 0.5, t * 0.3);
      dummy.scale.setScalar(0.08);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PETAL_COUNT]}>
      <planeGeometry args={[1, 0.7]} />
      <meshStandardMaterial
        color="#ffb6c1"
        emissive="#ff69b4"
        emissiveIntensity={0.2}
        side={THREE.DoubleSide}
        transparent
        opacity={0.8}
      />
    </instancedMesh>
  );
};

export default CherryBlossoms;

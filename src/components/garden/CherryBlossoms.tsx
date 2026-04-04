import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PETAL_COUNT = 120;

interface CherryBlossomsProps {
  scrollProgress: number;
  totalLength: number;
}

const CherryBlossoms = ({ scrollProgress, totalLength }: CherryBlossomsProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);

  const petals = useMemo(() => {
    return Array.from({ length: PETAL_COUNT }, () => ({
      x: (Math.random() - 0.5) * 60,
      y: 5 + Math.random() * 15,
      z: -Math.random() * totalLength,
      speedY: 0.15 + Math.random() * 0.35,
      drift: (Math.random() - 0.5) * 0.4,
      rotSpeed: (Math.random() - 0.5) * 1.2,
      phase: Math.random() * Math.PI * 2,
      size: 0.04 + Math.random() * 0.04,
    }));
  }, [totalLength]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petals[i];
      const y = ((p.y - t * p.speedY) % 20 + 20) % 20;
      const x = p.x + Math.sin(t * 0.3 + p.phase) * 2;

      dummy.position.set(x, y, p.z);
      dummy.rotation.set(t * p.rotSpeed * 0.5, t * 0.3, t * 0.15 + p.phase);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PETAL_COUNT]} frustumCulled={false}>
      <planeGeometry args={[1, 0.6]} />
      <meshBasicMaterial
        color="#ffb7c5"
        side={THREE.DoubleSide}
        transparent
        opacity={0.8}
      />
    </instancedMesh>
  );
};

export default CherryBlossoms;

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GRASS_COUNT = 6000;

const GrassField = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const timeRef = useRef(0);

  const grassData = useMemo(() => {
    return Array.from({ length: GRASS_COUNT }, () => ({
      x: (Math.random() - 0.5) * 100,
      z: -Math.random() * 120,
      scale: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    for (let i = 0; i < GRASS_COUNT; i++) {
      const g = grassData[i];
      dummy.position.set(g.x, g.scale * 0.3, g.z);
      dummy.scale.set(0.05, g.scale, 0.05);
      dummy.rotation.set(0, 0, Math.sin(timeRef.current * 1.5 + g.phase) * 0.15);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, GRASS_COUNT]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#3a7d32" roughness={0.8} />
    </instancedMesh>
  );
};

export default GrassField;

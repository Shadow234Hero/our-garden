import { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";

const DAISY_COUNT = 600;
const ROSE_COUNT = 250;
const SUNFLOWER_COUNT = 120;
const LILY_COUNT = 180;

interface FlowerClusterProps {
  count: number;
  petalColor: string;
  centerColor: string;
  emissiveColor: string;
  petalSize: number;
  spread: number;
  heightRange: [number, number];
  zRange: [number, number];
}

const FlowerCluster = ({ count, petalColor, centerColor, emissiveColor, petalSize, spread, heightRange, zRange }: FlowerClusterProps) => {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const petalM: THREE.Matrix4[] = [];
    const centerM: THREE.Matrix4[] = [];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * spread;
      const z = zRange[0] + Math.random() * (zRange[1] - zRange[0]);
      const h = heightRange[0] + Math.random() * (heightRange[1] - heightRange[0]);

      dummy.position.set(x, h * 0.25, z);
      dummy.scale.set(0.02, h * 0.5, 0.02);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      dummy.position.set(x, h * 0.55, z);
      dummy.scale.setScalar(petalSize * 0.35);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      centerM.push(dummy.matrix.clone());

      for (let p = 0; p < 5; p++) {
        const angle = (p / 5) * Math.PI * 2;
        dummy.position.set(
          x + Math.cos(angle) * petalSize * 0.5,
          h * 0.52,
          z + Math.sin(angle) * petalSize * 0.5
        );
        dummy.scale.setScalar(petalSize * 0.45);
        dummy.rotation.set(0.3, angle, 0);
        dummy.updateMatrix();
        petalM.push(dummy.matrix.clone());
      }
    }
    return { stemM, petalM, centerM };
  }, [count, spread, heightRange, zRange, petalSize]);

  useEffect(() => {
    if (stemRef.current) {
      data.stemM.forEach((m, i) => stemRef.current!.setMatrixAt(i, m));
      stemRef.current.instanceMatrix.needsUpdate = true;
    }
    if (petalRef.current) {
      data.petalM.forEach((m, i) => petalRef.current!.setMatrixAt(i, m));
      petalRef.current.instanceMatrix.needsUpdate = true;
    }
    if (centerRef.current) {
      data.centerM.forEach((m, i) => centerRef.current!.setMatrixAt(i, m));
      centerRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  return (
    <group>
      <instancedMesh ref={stemRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <cylinderGeometry args={[0.8, 1, 1, 4]} />
        <meshStandardMaterial color="#3a7a2e" roughness={0.8} />
      </instancedMesh>

      <instancedMesh ref={petalRef} args={[undefined, undefined, count * 5]} frustumCulled={false}>
        <sphereGeometry args={[1, 5, 5]} />
        <meshStandardMaterial
          color={petalColor}
          emissive={emissiveColor}
          emissiveIntensity={0.12}
          roughness={0.5}
        />
      </instancedMesh>

      <instancedMesh ref={centerRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 5, 5]} />
        <meshStandardMaterial color={centerColor} emissive={centerColor} emissiveIntensity={0.25} />
      </instancedMesh>
    </group>
  );
};

const Flowers = () => {
  return (
    <group>
      <FlowerCluster
        count={DAISY_COUNT}
        petalColor="#ffffff"
        centerColor="#ffd700"
        emissiveColor="#ffe4b5"
        petalSize={0.12}
        spread={90}
        heightRange={[0.3, 0.6]}
        zRange={[-130, 5]}
      />
      <FlowerCluster
        count={ROSE_COUNT}
        petalColor="#ff6b81"
        centerColor="#ff1a4b"
        emissiveColor="#ff69b4"
        petalSize={0.15}
        spread={80}
        heightRange={[0.4, 0.8]}
        zRange={[-120, 0]}
      />
      <FlowerCluster
        count={SUNFLOWER_COUNT}
        petalColor="#ffd700"
        centerColor="#8B4513"
        emissiveColor="#ffb347"
        petalSize={0.2}
        spread={70}
        heightRange={[0.7, 1.2]}
        zRange={[-100, -5]}
      />
      <FlowerCluster
        count={LILY_COUNT}
        petalColor="#dda0dd"
        centerColor="#ff69b4"
        emissiveColor="#da70d6"
        petalSize={0.14}
        spread={85}
        heightRange={[0.35, 0.7]}
        zRange={[-115, 0]}
      />
    </group>
  );
};

export default Flowers;

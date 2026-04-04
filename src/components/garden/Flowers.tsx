import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FlowerClusterProps {
  count: number;
  petalColor: string;
  centerColor: string;
  emissiveColor: string;
  petalSize: number;
  petalCount: number;
  spread: number;
  heightRange: [number, number];
  totalLength: number;
}

const FlowerCluster = ({
  count, petalColor, centerColor, emissiveColor,
  petalSize, petalCount, spread, heightRange, totalLength,
}: FlowerClusterProps) => {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  const data = useMemo(() => {
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const petalM: THREE.Matrix4[] = [];
    const centerM: THREE.Matrix4[] = [];

    for (let i = 0; i < count; i++) {
      // Keep flowers away from center path (-3 to 3)
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (2 + Math.random() * (spread / 2));
      const z = -Math.random() * totalLength;
      const h = heightRange[0] + Math.random() * (heightRange[1] - heightRange[0]);

      // Stem - thin cylinder
      dummy.position.set(x, h * 0.3, z);
      dummy.scale.set(0.02, h * 0.6, 0.02);
      dummy.rotation.set(0, 0, (Math.random() - 0.5) * 0.1);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      // Center
      dummy.position.set(x, h * 0.62, z);
      dummy.scale.setScalar(petalSize * 0.35);
      dummy.rotation.set(-0.2, 0, 0);
      dummy.updateMatrix();
      centerM.push(dummy.matrix.clone());

      // Petals - arranged in a circle, tilted outward for organic look
      for (let p = 0; p < petalCount; p++) {
        const angle = (p / petalCount) * Math.PI * 2 + Math.random() * 0.2;
        const tilt = 0.4 + Math.random() * 0.3;
        dummy.position.set(
          x + Math.cos(angle) * petalSize * 0.45,
          h * 0.6,
          z + Math.sin(angle) * petalSize * 0.45
        );
        dummy.scale.set(petalSize * 0.4, petalSize * 0.15, petalSize * 0.55);
        dummy.rotation.set(tilt, angle, 0);
        dummy.updateMatrix();
        petalM.push(dummy.matrix.clone());
      }
    }
    return { stemM, petalM, centerM };
  }, [count, spread, heightRange, totalLength, petalSize, petalCount]);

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
      {/* Stems */}
      <instancedMesh ref={stemRef} args={[undefined, undefined, count]} frustumCulled>
        <cylinderGeometry args={[0.5, 0.8, 1, 4]} />
        <meshLambertMaterial color="#3a7a2e" />
      </instancedMesh>

      {/* Petals - use ellipsoid for organic shape */}
      <instancedMesh ref={petalRef} args={[undefined, undefined, count * petalCount]} frustumCulled>
        <sphereGeometry args={[1, 6, 4]} />
        <meshLambertMaterial
          color={petalColor}
          emissive={emissiveColor}
          emissiveIntensity={0.08}
        />
      </instancedMesh>

      {/* Centers */}
      <instancedMesh ref={centerRef} args={[undefined, undefined, count]} frustumCulled>
        <sphereGeometry args={[1, 6, 4]} />
        <meshLambertMaterial color={centerColor} emissive={centerColor} emissiveIntensity={0.15} />
      </instancedMesh>
    </group>
  );
};

interface FlowersProps {
  totalLength: number;
}

const Flowers = ({ totalLength }: FlowersProps) => {
  return (
    <group>
      {/* Daisies - most common, scattered everywhere */}
      <FlowerCluster
        count={500}
        petalColor="#fff8f0"
        centerColor="#ffd700"
        emissiveColor="#ffe4b5"
        petalSize={0.12}
        petalCount={6}
        spread={80}
        heightRange={[0.3, 0.55]}
        totalLength={totalLength}
      />
      {/* Roses - medium density */}
      <FlowerCluster
        count={300}
        petalColor="#ff6b81"
        centerColor="#ff1a4b"
        emissiveColor="#ff69b4"
        petalSize={0.14}
        petalCount={8}
        spread={70}
        heightRange={[0.4, 0.75]}
        totalLength={totalLength}
      />
      {/* Sunflowers - tall, fewer */}
      <FlowerCluster
        count={100}
        petalColor="#ffd700"
        centerColor="#5a3a1a"
        emissiveColor="#ffb347"
        petalSize={0.22}
        petalCount={10}
        spread={60}
        heightRange={[0.8, 1.4]}
        totalLength={totalLength}
      />
      {/* Lilies - delicate */}
      <FlowerCluster
        count={200}
        petalColor="#e8d0f0"
        centerColor="#da70d6"
        emissiveColor="#dda0dd"
        petalSize={0.16}
        petalCount={5}
        spread={75}
        heightRange={[0.35, 0.65]}
        totalLength={totalLength}
      />
    </group>
  );
};

export default Flowers;

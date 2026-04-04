import { useRef, useMemo, useEffect } from "react";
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
  nearPath?: boolean; // place some flowers very close to the path
}

const FlowerCluster = ({
  count, petalColor, centerColor, emissiveColor,
  petalSize, petalCount, spread, heightRange, totalLength, nearPath = false,
}: FlowerClusterProps) => {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const petalM: THREE.Matrix4[] = [];
    const centerM: THREE.Matrix4[] = [];

    for (let i = 0; i < count; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      // Place flowers close to path so camera can see them!
      const minDist = nearPath ? 1.8 : 2.5;
      const x = side * (minDist + Math.random() * spread);
      const z = -Math.random() * totalLength;
      const h = heightRange[0] + Math.random() * (heightRange[1] - heightRange[0]);

      // Stem
      dummy.position.set(x, h * 0.35, z);
      dummy.scale.set(0.025, h * 0.7, 0.025);
      dummy.rotation.set(0, 0, (Math.random() - 0.5) * 0.1);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      // Center
      dummy.position.set(x, h * 0.72, z);
      dummy.scale.setScalar(petalSize * 0.4);
      dummy.rotation.set(-0.2, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      centerM.push(dummy.matrix.clone());

      // Petals
      for (let p = 0; p < petalCount; p++) {
        const angle = (p / petalCount) * Math.PI * 2 + Math.random() * 0.15;
        const tilt = 0.35 + Math.random() * 0.3;
        dummy.position.set(
          x + Math.cos(angle) * petalSize * 0.5,
          h * 0.7,
          z + Math.sin(angle) * petalSize * 0.5
        );
        dummy.scale.set(petalSize * 0.45, petalSize * 0.18, petalSize * 0.6);
        dummy.rotation.set(tilt, angle, 0);
        dummy.updateMatrix();
        petalM.push(dummy.matrix.clone());
      }
    }
    return { stemM, petalM, centerM };
  }, [count, spread, heightRange, totalLength, petalSize, petalCount, nearPath]);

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
        <cylinderGeometry args={[0.5, 0.8, 1, 4]} />
        <meshLambertMaterial color="#3a7a2e" />
      </instancedMesh>

      <instancedMesh ref={petalRef} args={[undefined, undefined, count * petalCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshLambertMaterial
          color={petalColor}
          emissive={emissiveColor}
          emissiveIntensity={0.1}
        />
      </instancedMesh>

      <instancedMesh ref={centerRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshLambertMaterial color={centerColor} emissive={centerColor} emissiveIntensity={0.2} />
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
      {/* Daisies — LOTS, right along the path so you see them */}
      <FlowerCluster
        count={800}
        petalColor="#fffef5"
        centerColor="#ffd700"
        emissiveColor="#ffe4b5"
        petalSize={0.18}
        petalCount={8}
        spread={8}
        heightRange={[0.25, 0.5]}
        totalLength={totalLength}
        nearPath
      />
      {/* More daisies further out */}
      <FlowerCluster
        count={400}
        petalColor="#fff8f0"
        centerColor="#ffcc00"
        emissiveColor="#ffe4b5"
        petalSize={0.15}
        petalCount={7}
        spread={18}
        heightRange={[0.3, 0.55]}
        totalLength={totalLength}
      />
      {/* Roses — near path */}
      <FlowerCluster
        count={350}
        petalColor="#ff6b81"
        centerColor="#ff1a4b"
        emissiveColor="#ff69b4"
        petalSize={0.2}
        petalCount={10}
        spread={10}
        heightRange={[0.35, 0.7]}
        totalLength={totalLength}
        nearPath
      />
      {/* Sunflowers — tall, visible */}
      <FlowerCluster
        count={120}
        petalColor="#ffd700"
        centerColor="#5a3a1a"
        emissiveColor="#ffb347"
        petalSize={0.3}
        petalCount={12}
        spread={12}
        heightRange={[0.8, 1.5]}
        totalLength={totalLength}
      />
      {/* Lilies */}
      <FlowerCluster
        count={250}
        petalColor="#e8d0f0"
        centerColor="#da70d6"
        emissiveColor="#dda0dd"
        petalSize={0.2}
        petalCount={5}
        spread={12}
        heightRange={[0.3, 0.6]}
        totalLength={totalLength}
        nearPath
      />
    </group>
  );
};

export default Flowers;

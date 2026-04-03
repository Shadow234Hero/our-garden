import { useMemo } from "react";
import * as THREE from "three";

// Dense flower field with daisies, roses, sunflowers, lilies - all instanced for performance
const DAISY_COUNT = 800;
const ROSE_COUNT = 300;
const SUNFLOWER_COUNT = 150;
const LILY_COUNT = 200;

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
  const { stemMatrices, petalMatrices, centerMatrices } = useMemo(() => {
    const stemMatrices: THREE.Matrix4[] = [];
    const petalMatrices: THREE.Matrix4[] = [];
    const centerMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * spread;
      const z = zRange[0] + Math.random() * (zRange[1] - zRange[0]);
      const h = heightRange[0] + Math.random() * (heightRange[1] - heightRange[0]);

      // Stem
      dummy.position.set(x, h * 0.25, z);
      dummy.scale.set(0.02, h * 0.5, 0.02);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      stemMatrices.push(dummy.matrix.clone());

      // Center
      dummy.position.set(x, h * 0.55, z);
      dummy.scale.setScalar(petalSize * 0.35);
      dummy.updateMatrix();
      centerMatrices.push(dummy.matrix.clone());

      // Petals (5 per flower, stored flat)
      for (let p = 0; p < 5; p++) {
        const angle = (p / 5) * Math.PI * 2;
        const px = x + Math.cos(angle) * petalSize * 0.5;
        const pz = z + Math.sin(angle) * petalSize * 0.5;
        dummy.position.set(px, h * 0.52, pz);
        dummy.scale.setScalar(petalSize * 0.45);
        dummy.rotation.set(0.3, angle, 0);
        dummy.updateMatrix();
        petalMatrices.push(dummy.matrix.clone());
      }
    }

    return { stemMatrices, petalMatrices, centerMatrices };
  }, [count, spread, heightRange, zRange, petalSize]);

  return (
    <group>
      {/* Stems */}
      <instancedMesh args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.8, 1, 1, 4]} />
        <meshStandardMaterial color="#3a7a2e" roughness={0.8} />
        {stemMatrices.map((m, i) => (
          <primitive key={i} object={m} attach={`instanceMatrix-${i}`} />
        ))}
        <InstancingHelper matrices={stemMatrices} />
      </instancedMesh>

      {/* Petals */}
      <instancedMesh args={[undefined, undefined, count * 5]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial
          color={petalColor}
          emissive={emissiveColor}
          emissiveIntensity={0.15}
          roughness={0.5}
        />
        <InstancingHelper matrices={petalMatrices} />
      </instancedMesh>

      {/* Centers */}
      <instancedMesh args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color={centerColor} emissive={centerColor} emissiveIntensity={0.3} />
        <InstancingHelper matrices={centerMatrices} />
      </instancedMesh>
    </group>
  );
};

// Helper to set instance matrices without per-frame updates
const InstancingHelper = ({ matrices }: { matrices: THREE.Matrix4[] }) => {
  return (
    <group ref={(group) => {
      if (!group) return;
      const mesh = group.parent as unknown as THREE.InstancedMesh;
      if (mesh && mesh.isInstancedMesh) {
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.instanceMatrix.needsUpdate = true;
      }
    }} />
  );
};

const Flowers = () => {
  return (
    <group>
      {/* Daisies - white petals, yellow center, dense */}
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

      {/* Roses - pink/red, slightly larger */}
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

      {/* Sunflowers - yellow, tall */}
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

      {/* Lilies - lavender/purple */}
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

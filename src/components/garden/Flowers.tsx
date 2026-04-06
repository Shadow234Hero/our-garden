import { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";

/* ── Seeded PRNG ── */
function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Curved petal shape (teardrop) */
const createPetalGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.25, 0.15, 0.3, 0.55, 0, 1);
  shape.bezierCurveTo(-0.3, 0.55, -0.25, 0.15, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 1,
    curveSegments: 5,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
};

/** Leaf geometry */
const createLeafGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.12, 0.08, 0.15, 0.3, 0, 0.5);
  shape.bezierCurveTo(-0.15, 0.3, -0.12, 0.08, 0, 0);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: false,
    curveSegments: 4,
  });
};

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
  nearPath?: boolean;
  seed: number;
}

const FlowerCluster = ({
  count, petalColor, centerColor, emissiveColor,
  petalSize, petalCount, spread, heightRange, totalLength, nearPath = false, seed,
}: FlowerClusterProps) => {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);

  const petalGeo = useMemo(() => createPetalGeometry(), []);
  const leafGeo = useMemo(() => createLeafGeometry(), []);

  const data = useMemo(() => {
    const rng = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const petalM: THREE.Matrix4[] = [];
    const centerM: THREE.Matrix4[] = [];
    const leafM: THREE.Matrix4[] = [];

    for (let i = 0; i < count; i++) {
      const side = rng() > 0.5 ? 1 : -1;
      const minDist = nearPath ? 1.5 : 3;
      const x = side * (minDist + rng() * spread);
      const z = -rng() * totalLength;
      const h = heightRange[0] + rng() * (heightRange[1] - heightRange[0]);
      const flowerRot = rng() * Math.PI * 2;

      // Stem
      dummy.position.set(x, h * 0.35, z);
      dummy.scale.set(0.02, h * 0.7, 0.02);
      dummy.rotation.set(0, 0, (rng() - 0.5) * 0.08);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      // Leaf on stem
      const leafSide = rng() > 0.5 ? 1 : -1;
      dummy.position.set(x + leafSide * 0.06, h * 0.3, z);
      dummy.scale.set(0.15, 0.15, 0.15);
      dummy.rotation.set(0.2, flowerRot, leafSide * 0.8);
      dummy.updateMatrix();
      leafM.push(dummy.matrix.clone());

      // Center
      dummy.position.set(x, h * 0.72, z);
      dummy.scale.setScalar(petalSize * 0.35);
      dummy.rotation.set(-0.15, flowerRot, 0);
      dummy.updateMatrix();
      centerM.push(dummy.matrix.clone());

      // Petals
      for (let p = 0; p < petalCount; p++) {
        const angle = (p / petalCount) * Math.PI * 2 + (rng() - 0.5) * 0.15;
        const tiltAngle = 0.3 + rng() * 0.4;
        const dist = petalSize * 0.35;

        dummy.position.set(
          x + Math.cos(angle) * dist,
          h * 0.70 + Math.sin(tiltAngle) * 0.02,
          z + Math.sin(angle) * dist,
        );
        dummy.scale.set(petalSize * 0.7, petalSize * 0.7, petalSize * 0.8);
        dummy.rotation.set(tiltAngle, angle, 0);
        dummy.updateMatrix();
        petalM.push(dummy.matrix.clone());
      }
    }
    return { stemM, petalM, centerM, leafM };
  }, [count, spread, heightRange, totalLength, petalSize, petalCount, nearPath, seed]);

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
    if (leafRef.current) {
      data.leafM.forEach((m, i) => leafRef.current!.setMatrixAt(i, m));
      leafRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  return (
    <group>
      <instancedMesh ref={stemRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <cylinderGeometry args={[0.3, 0.5, 1, 5]} />
        <meshPhongMaterial color="#2d6b1e" shininess={10} />
      </instancedMesh>

      <instancedMesh ref={leafRef} args={[leafGeo, undefined, count]} frustumCulled={false}>
        <meshPhongMaterial color="#3a8a28" shininess={15} side={THREE.DoubleSide} />
      </instancedMesh>

      <instancedMesh ref={petalRef} args={[petalGeo, undefined, count * petalCount]} frustumCulled={false}>
        <meshPhongMaterial
          color={petalColor}
          emissive={emissiveColor}
          emissiveIntensity={0.08}
          shininess={40}
          side={THREE.DoubleSide}
          transparent
          opacity={0.95}
        />
      </instancedMesh>

      <instancedMesh ref={centerRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshPhongMaterial
          color={centerColor}
          emissive={centerColor}
          emissiveIntensity={0.15}
          shininess={60}
        />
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
      {/* Daisies — primary, dense near path */}
      <FlowerCluster count={700} petalColor="#fffef0" centerColor="#ffd700" emissiveColor="#fff5c0" petalSize={0.18} petalCount={12} spread={8} heightRange={[0.25, 0.5]} totalLength={totalLength} nearPath seed={100} />
      <FlowerCluster count={300} petalColor="#fff8f0" centerColor="#ffcc00" emissiveColor="#fff0b0" petalSize={0.14} petalCount={10} spread={18} heightRange={[0.3, 0.55]} totalLength={totalLength} seed={200} />
      {/* Roses */}
      <FlowerCluster count={250} petalColor="#e8475f" centerColor="#c41040" emissiveColor="#ff6080" petalSize={0.18} petalCount={14} spread={10} heightRange={[0.35, 0.65]} totalLength={totalLength} nearPath seed={300} />
      <FlowerCluster count={150} petalColor="#f5a0b8" centerColor="#e06090" emissiveColor="#ffc0d0" petalSize={0.16} petalCount={12} spread={12} heightRange={[0.3, 0.6]} totalLength={totalLength} seed={400} />
      {/* Sunflowers */}
      <FlowerCluster count={80} petalColor="#ffc520" centerColor="#4a2e0a" emissiveColor="#ffb020" petalSize={0.32} petalCount={16} spread={14} heightRange={[0.9, 1.6]} totalLength={totalLength} seed={500} />
      {/* Lilies */}
      <FlowerCluster count={180} petalColor="#e8d0f5" centerColor="#c070d0" emissiveColor="#dda0e0" petalSize={0.2} petalCount={6} spread={12} heightRange={[0.35, 0.65]} totalLength={totalLength} nearPath seed={600} />
    </group>
  );
};

export default Flowers;

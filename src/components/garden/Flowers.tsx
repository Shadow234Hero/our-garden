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

// Pond exclusion zone: center (8, -258), radius ~8
const POND_X = 8;
const POND_Z = -258;
const POND_R2 = 64; // 8^2
const PATH_HALF_W = 1.8;

/** Check if position is in forbidden zone */
const isExcluded = (x: number, z: number) => {
  // On path
  if (Math.abs(x) < PATH_HALF_W) return true;
  // In pond
  const dx = x - POND_X, dz = z - POND_Z;
  if (dx * dx + dz * dz < POND_R2) return true;
  return false;
};

/** Curved petal shape (teardrop) — for roses */
const createPetalGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.3, 0.18, 0.35, 0.6, 0, 1.1);
  shape.bezierCurveTo(-0.35, 0.6, -0.3, 0.18, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05, bevelEnabled: true, bevelThickness: 0.02,
    bevelSize: 0.025, bevelSegments: 1, curveSegments: 5,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
};

/** Round petal for daisies */
const createRoundPetalGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.22, 0.12, 0.28, 0.65, 0, 1.0);
  shape.bezierCurveTo(-0.28, 0.65, -0.22, 0.12, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04, bevelEnabled: true, bevelThickness: 0.015,
    bevelSize: 0.02, bevelSegments: 1, curveSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
};

/** Leaf geometry */
const createLeafGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.15, 0.1, 0.2, 0.35, 0, 0.6);
  shape.bezierCurveTo(-0.2, 0.35, -0.15, 0.1, 0, 0);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.025, bevelEnabled: false, curveSegments: 3,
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
  useRoundPetal?: boolean;
}

const FlowerCluster = ({
  count, petalColor, centerColor, emissiveColor,
  petalSize, petalCount, spread, heightRange, totalLength, nearPath = false, seed, useRoundPetal = false,
}: FlowerClusterProps) => {
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);

  const petalGeo = useMemo(() => useRoundPetal ? createRoundPetalGeometry() : createPetalGeometry(), [useRoundPetal]);
  const leafGeo = useMemo(() => createLeafGeometry(), []);

  const data = useMemo(() => {
    const rng = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const petalM: THREE.Matrix4[] = [];
    const centerM: THREE.Matrix4[] = [];
    const leafM: THREE.Matrix4[] = [];
    let placed = 0;

    // Try placing flowers, skip excluded zones
    for (let attempts = 0; attempts < count * 3 && placed < count; attempts++) {
      const side = rng() > 0.5 ? 1 : -1;
      const minDist = nearPath ? 2.0 : 3.0;
      const x = side * (minDist + rng() * spread);
      const z = -rng() * totalLength;

      // Skip if on path or pond
      if (isExcluded(x, z)) continue;

      placed++;
      const h = heightRange[0] + rng() * (heightRange[1] - heightRange[0]);
      const flowerRot = rng() * Math.PI * 2;

      // Stem
      dummy.position.set(x, h * 0.4, z);
      dummy.scale.set(0.04, h * 0.8, 0.04);
      dummy.rotation.set(0, 0, (rng() - 0.5) * 0.06);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      // Leaf
      const leafSide = rng() > 0.5 ? 1 : -1;
      dummy.position.set(x + leafSide * 0.1, h * 0.35, z);
      dummy.scale.set(0.25, 0.25, 0.25);
      dummy.rotation.set(0.2, flowerRot, leafSide * 0.7);
      dummy.updateMatrix();
      leafM.push(dummy.matrix.clone());

      // Center
      dummy.position.set(x, h * 0.82, z);
      dummy.scale.setScalar(petalSize * 0.4);
      dummy.rotation.set(-0.1, flowerRot, 0);
      dummy.updateMatrix();
      centerM.push(dummy.matrix.clone());

      // Petals
      for (let p = 0; p < petalCount; p++) {
        const angle = (p / petalCount) * Math.PI * 2 + (rng() - 0.5) * 0.12;
        const tiltAngle = 0.25 + rng() * 0.35;
        const dist = petalSize * 0.4;
        dummy.position.set(
          x + Math.cos(angle) * dist,
          h * 0.80 + Math.sin(tiltAngle) * 0.03,
          z + Math.sin(angle) * dist,
        );
        dummy.scale.set(petalSize * 0.9, petalSize * 0.9, petalSize);
        dummy.rotation.set(tiltAngle, angle, 0);
        dummy.updateMatrix();
        petalM.push(dummy.matrix.clone());
      }
    }
    return { stemM, petalM, centerM, leafM, placed };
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

  const p = data.placed;

  return (
    <group>
      <instancedMesh ref={stemRef} args={[undefined, undefined, p]} frustumCulled={false}>
        <cylinderGeometry args={[0.4, 0.6, 1, 4]} />
        <meshLambertMaterial color="#2d6b1e" />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[leafGeo, undefined, p]} frustumCulled={false}>
        <meshLambertMaterial color="#3a8a28" side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={petalRef} args={[petalGeo, undefined, p * petalCount]} frustumCulled={false}>
        <meshPhongMaterial
          color={petalColor} emissive={emissiveColor} emissiveIntensity={0.06}
          shininess={30} side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={centerRef} args={[undefined, undefined, p]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshPhongMaterial color={centerColor} emissive={centerColor} emissiveIntensity={0.1} shininess={40} />
      </instancedMesh>
    </group>
  );
};

interface FlowersProps { totalLength: number; }

const Flowers = ({ totalLength }: FlowersProps) => {
  return (
    <group>
      {/* ══ DAISIES ══ */}
      <FlowerCluster count={800} petalColor="#fffef0" centerColor="#ffd700" emissiveColor="#fff5c0" petalSize={0.35} petalCount={14} spread={5} heightRange={[0.4, 0.8]} totalLength={totalLength} nearPath seed={100} useRoundPetal />
      <FlowerCluster count={500} petalColor="#fff8f0" centerColor="#ffcc00" emissiveColor="#fff0b0" petalSize={0.28} petalCount={12} spread={14} heightRange={[0.5, 0.9]} totalLength={totalLength} seed={200} useRoundPetal />
      <FlowerCluster count={400} petalColor="#fefce8" centerColor="#eab308" emissiveColor="#fef08a" petalSize={0.24} petalCount={10} spread={20} heightRange={[0.35, 0.75]} totalLength={totalLength} seed={210} useRoundPetal />

      {/* ══ ROSES ══ */}
      <FlowerCluster count={300} petalColor="#e8475f" centerColor="#c41040" emissiveColor="#ff6080" petalSize={0.32} petalCount={16} spread={9} heightRange={[0.5, 1.0]} totalLength={totalLength} nearPath seed={300} />
      <FlowerCluster count={200} petalColor="#f5a0b8" centerColor="#e06090" emissiveColor="#ffc0d0" petalSize={0.28} petalCount={14} spread={13} heightRange={[0.45, 0.9]} totalLength={totalLength} seed={400} />
      <FlowerCluster count={120} petalColor="#9f1239" centerColor="#881337" emissiveColor="#be123c" petalSize={0.26} petalCount={12} spread={11} heightRange={[0.55, 0.85]} totalLength={totalLength} seed={410} />

      {/* ══ SUNFLOWERS ══ */}
      <FlowerCluster count={100} petalColor="#ffc520" centerColor="#4a2e0a" emissiveColor="#ffb020" petalSize={0.55} petalCount={18} spread={14} heightRange={[1.2, 2.2]} totalLength={totalLength} seed={500} />

      {/* ══ LILIES ══ */}
      <FlowerCluster count={200} petalColor="#e8d0f5" centerColor="#c070d0" emissiveColor="#dda0e0" petalSize={0.34} petalCount={6} spread={11} heightRange={[0.5, 1.0]} totalLength={totalLength} nearPath seed={600} />
      <FlowerCluster count={120} petalColor="#fce7f3" centerColor="#ec4899" emissiveColor="#f9a8d4" petalSize={0.28} petalCount={6} spread={16} heightRange={[0.45, 0.85]} totalLength={totalLength} seed={610} />

      {/* ══ WILDFLOWERS ══ */}
      <FlowerCluster count={250} petalColor="#7c3aed" centerColor="#6d28d9" emissiveColor="#a78bfa" petalSize={0.2} petalCount={5} spread={18} heightRange={[0.3, 0.65]} totalLength={totalLength} seed={700} />
      <FlowerCluster count={180} petalColor="#3b82f6" centerColor="#1d4ed8" emissiveColor="#93c5fd" petalSize={0.18} petalCount={5} spread={16} heightRange={[0.28, 0.6]} totalLength={totalLength} seed={710} />
    </group>
  );
};

export default Flowers;

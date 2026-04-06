import { useMemo, useRef, useEffect } from "react";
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

const TREE_COUNT = 120;

/* Create a leaf cluster geometry — organic elongated shape */
const createLeafClusterGeo = () => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.6, 0.2, 0.7, 0.7, 0, 1.0);
  shape.bezierCurveTo(-0.7, 0.7, -0.6, 0.2, 0, 0);

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.2,
    bevelSegments: 2,
    curveSegments: 6,
  });
};

const Trees = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopy1Ref = useRef<THREE.InstancedMesh>(null);
  const canopy2Ref = useRef<THREE.InstancedMesh>(null);
  const canopy3Ref = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);

  const leafGeo = useMemo(() => createLeafClusterGeo(), []);

  const LEAF_PER_TREE = 5;
  const totalLeaves = TREE_COUNT * LEAF_PER_TREE;

  const data = useMemo(() => {
    const rng = mulberry32(1234);
    const dummy = new THREE.Object3D();
    const trunks: THREE.Matrix4[] = [];
    const c1: THREE.Matrix4[] = [];
    const c2: THREE.Matrix4[] = [];
    const c3: THREE.Matrix4[] = [];
    const leaves: THREE.Matrix4[] = [];

    for (let i = 0; i < TREE_COUNT; i++) {
      const side = rng() > 0.5 ? 1 : -1;
      const x = side * (9 + rng() * 18);
      const z = -rng() * 430;
      const scale = 0.8 + rng() * 1.1;
      const trunkH = 3.0 * scale;

      // Trunk — tapered cylinder with slight lean
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.3 * scale, trunkH, 0.3 * scale);
      dummy.rotation.set(0, rng() * Math.PI, (rng() - 0.5) * 0.05);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      // Main canopy — large soft sphere
      dummy.position.set(x, trunkH + 1.5 * scale, z);
      dummy.scale.set(2.8 * scale, 2.2 * scale, 2.8 * scale);
      dummy.rotation.set(0, rng() * Math.PI, 0);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      // Upper canopy
      const ox = (rng() - 0.5) * 0.8 * scale;
      const oz = (rng() - 0.5) * 0.8 * scale;
      dummy.position.set(x + ox, trunkH + 3.0 * scale, z + oz);
      dummy.scale.set(2.0 * scale, 1.6 * scale, 2.0 * scale);
      dummy.updateMatrix();
      c2.push(dummy.matrix.clone());

      // Small accent cluster
      dummy.position.set(x - ox * 0.5, trunkH + 2.0 * scale, z - oz * 0.5);
      dummy.scale.set(1.5 * scale, 1.2 * scale, 1.5 * scale);
      dummy.updateMatrix();
      c3.push(dummy.matrix.clone());

      // Organic leaf clusters hanging off canopy
      for (let l = 0; l < LEAF_PER_TREE; l++) {
        const la = (l / LEAF_PER_TREE) * Math.PI * 2 + rng() * 0.5;
        const lr = 1.8 * scale + rng() * 0.8 * scale;
        const lx = x + Math.cos(la) * lr;
        const lz = z + Math.sin(la) * lr;
        const ly = trunkH + 1.0 * scale + rng() * 1.5 * scale;
        dummy.position.set(lx, ly, lz);
        dummy.scale.setScalar(0.4 * scale + rng() * 0.3 * scale);
        dummy.rotation.set(rng() * 0.5, la, rng() * 0.3);
        dummy.updateMatrix();
        leaves.push(dummy.matrix.clone());
      }
    }
    return { trunks, c1, c2, c3, leaves };
  }, []);

  useEffect(() => {
    if (trunkRef.current) {
      data.trunks.forEach((m, i) => trunkRef.current!.setMatrixAt(i, m));
      trunkRef.current.instanceMatrix.needsUpdate = true;
    }
    if (canopy1Ref.current) {
      data.c1.forEach((m, i) => canopy1Ref.current!.setMatrixAt(i, m));
      canopy1Ref.current.instanceMatrix.needsUpdate = true;
    }
    if (canopy2Ref.current) {
      data.c2.forEach((m, i) => canopy2Ref.current!.setMatrixAt(i, m));
      canopy2Ref.current.instanceMatrix.needsUpdate = true;
    }
    if (canopy3Ref.current) {
      data.c3.forEach((m, i) => canopy3Ref.current!.setMatrixAt(i, m));
      canopy3Ref.current.instanceMatrix.needsUpdate = true;
    }
    if (leafRef.current) {
      data.leaves.forEach((m, i) => leafRef.current!.setMatrixAt(i, m));
      leafRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  return (
    <group>
      {/* Trunks — warm textured bark */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.25, 0.55, 1, 8]} />
        <meshPhongMaterial color="#5a3a1a" shininess={5} />
      </instancedMesh>

      {/* Main canopy — deep lush green */}
      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 2]} />
        <meshPhongMaterial color="#1e6b18" shininess={12} flatShading />
      </instancedMesh>

      {/* Upper canopy — lighter */}
      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 2]} />
        <meshPhongMaterial color="#2d8a22" shininess={12} flatShading />
      </instancedMesh>

      {/* Accent clusters */}
      <instancedMesh ref={canopy3Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshPhongMaterial color="#3da830" shininess={10} flatShading />
      </instancedMesh>

      {/* Organic leaf clusters */}
      <instancedMesh ref={leafRef} args={[leafGeo, undefined, totalLeaves]} frustumCulled={false}>
        <meshPhongMaterial
          color="#288020"
          emissive="#1a5a14"
          emissiveIntensity={0.05}
          shininess={20}
          flatShading
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
};

export default Trees;

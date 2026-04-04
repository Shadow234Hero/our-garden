import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";

const TREE_COUNT = 120;

/** Organic-looking trees using cones + spheres for canopy — instanced for perf */
const Trees = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopy1Ref = useRef<THREE.InstancedMesh>(null);
  const canopy2Ref = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const dummy = new THREE.Object3D();
    const trunks: THREE.Matrix4[] = [];
    const c1: THREE.Matrix4[] = [];
    const c2: THREE.Matrix4[] = [];

    for (let i = 0; i < TREE_COUNT; i++) {
      // Place trees on both sides of the path, never in the center (-2 to 2)
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (6 + Math.random() * 40);
      const z = -Math.random() * 400;
      const scale = 0.8 + Math.random() * 1.2;
      const trunkH = 2.5 * scale;

      // Trunk
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.3 * scale, trunkH, 0.3 * scale);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      // Lower canopy (big sphere)
      dummy.position.set(x, trunkH + 1.2 * scale, z);
      dummy.scale.setScalar(2.5 * scale);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      // Upper canopy (smaller sphere)
      dummy.position.set(x + 0.3 * scale, trunkH + 2.5 * scale, z);
      dummy.scale.setScalar(1.8 * scale);
      dummy.updateMatrix();
      c2.push(dummy.matrix.clone());
    }
    return { trunks, c1, c2 };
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
  }, [data]);

  return (
    <group>
      {/* Trunks */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled>
        <cylinderGeometry args={[0.4, 0.6, 1, 6]} />
        <meshLambertMaterial color="#5a3a1a" />
      </instancedMesh>

      {/* Main canopy */}
      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#2d6b1e" />
      </instancedMesh>

      {/* Top canopy */}
      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#3a8a28" />
      </instancedMesh>
    </group>
  );
};

export default Trees;

import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";

const TREE_COUNT = 150;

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
      const side = Math.random() > 0.5 ? 1 : -1;
      // Trees closer to path (8-25 units) so they stay visible while scrolling
      const x = side * (8 + Math.random() * 17);
      const z = -Math.random() * 420; // cover full garden + buffer
      const scale = 0.9 + Math.random() * 1.0;
      const trunkH = 2.8 * scale;

      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.35 * scale, trunkH, 0.35 * scale);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      dummy.position.set(x, trunkH + 1.3 * scale, z);
      dummy.scale.setScalar(2.8 * scale);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      dummy.position.set(x + 0.3 * scale, trunkH + 2.8 * scale, z);
      dummy.scale.setScalar(2.0 * scale);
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
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.4, 0.6, 1, 6]} />
        <meshLambertMaterial color="#5a3a1a" />
      </instancedMesh>

      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#2d6b1e" />
      </instancedMesh>

      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#3a8a28" />
      </instancedMesh>
    </group>
  );
};

export default Trees;

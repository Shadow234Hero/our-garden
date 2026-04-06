import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";

const TREE_COUNT = 120;

const Trees = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopy1Ref = useRef<THREE.InstancedMesh>(null);
  const canopy2Ref = useRef<THREE.InstancedMesh>(null);
  const canopy3Ref = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const dummy = new THREE.Object3D();
    const trunks: THREE.Matrix4[] = [];
    const c1: THREE.Matrix4[] = [];
    const c2: THREE.Matrix4[] = [];
    const c3: THREE.Matrix4[] = [];

    for (let i = 0; i < TREE_COUNT; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (9 + Math.random() * 18);
      const z = -Math.random() * 430;
      const scale = 0.8 + Math.random() * 1.1;
      const trunkH = 3.0 * scale;

      // Trunk — slight taper
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.3 * scale, trunkH, 0.3 * scale);
      dummy.rotation.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.05);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      // Main canopy — large, soft sphere
      dummy.position.set(x, trunkH + 1.5 * scale, z);
      dummy.scale.set(2.8 * scale, 2.2 * scale, 2.8 * scale);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      // Upper canopy — offset for organic shape
      const ox = (Math.random() - 0.5) * 0.8 * scale;
      const oz = (Math.random() - 0.5) * 0.8 * scale;
      dummy.position.set(x + ox, trunkH + 3.0 * scale, z + oz);
      dummy.scale.set(2.0 * scale, 1.6 * scale, 2.0 * scale);
      dummy.updateMatrix();
      c2.push(dummy.matrix.clone());

      // Small accent cluster
      dummy.position.set(x - ox * 0.5, trunkH + 2.0 * scale, z - oz * 0.5);
      dummy.scale.set(1.5 * scale, 1.2 * scale, 1.5 * scale);
      dummy.updateMatrix();
      c3.push(dummy.matrix.clone());
    }
    return { trunks, c1, c2, c3 };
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
  }, [data]);

  return (
    <group>
      {/* Trunks — warm brown bark */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.3, 0.55, 1, 7]} />
        <meshPhongMaterial color="#5a3a1a" shininess={5} />
      </instancedMesh>

      {/* Main canopy — soft deep green */}
      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhongMaterial color="#1e6b18" shininess={8} flatShading />
      </instancedMesh>

      {/* Upper canopy — slightly lighter */}
      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhongMaterial color="#2d8a22" shininess={8} flatShading />
      </instancedMesh>

      {/* Accent clusters — brightest green */}
      <instancedMesh ref={canopy3Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshPhongMaterial color="#3da830" shininess={10} flatShading />
      </instancedMesh>
    </group>
  );
};

export default Trees;

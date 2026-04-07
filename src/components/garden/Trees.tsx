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

const TREE_COUNT = 130;

const Trees = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopy1Ref = useRef<THREE.InstancedMesh>(null);
  const canopy2Ref = useRef<THREE.InstancedMesh>(null);
  const canopy3Ref = useRef<THREE.InstancedMesh>(null);
  const canopy4Ref = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const rng = mulberry32(1234);
    const dummy = new THREE.Object3D();
    const trunks: THREE.Matrix4[] = [];
    const c1: THREE.Matrix4[] = [];
    const c2: THREE.Matrix4[] = [];
    const c3: THREE.Matrix4[] = [];
    const c4: THREE.Matrix4[] = [];

    for (let i = 0; i < TREE_COUNT; i++) {
      const side = rng() > 0.5 ? 1 : -1;
      const x = side * (8 + rng() * 22);
      const z = -rng() * 430;
      const scale = 0.8 + rng() * 1.2;
      const trunkH = 3.2 * scale;
      const lean = (rng() - 0.5) * 0.06;

      // Trunk — tapered with slight lean
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.35 * scale, trunkH, 0.35 * scale);
      dummy.rotation.set(0, rng() * Math.PI, lean);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      // Main canopy — large soft sphere (base layer)
      dummy.position.set(x, trunkH + 1.8 * scale, z);
      dummy.scale.set(3.0 * scale, 2.4 * scale, 3.0 * scale);
      dummy.rotation.set(0, rng() * Math.PI, 0);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      // Upper canopy — lighter green, slightly offset
      const ox = (rng() - 0.5) * scale;
      const oz = (rng() - 0.5) * scale;
      dummy.position.set(x + ox, trunkH + 3.2 * scale, z + oz);
      dummy.scale.set(2.2 * scale, 1.8 * scale, 2.2 * scale);
      dummy.updateMatrix();
      c2.push(dummy.matrix.clone());

      // Side cluster left
      dummy.position.set(x - 1.2 * scale, trunkH + 1.4 * scale, z + (rng() - 0.5) * scale);
      dummy.scale.set(1.6 * scale, 1.3 * scale, 1.6 * scale);
      dummy.updateMatrix();
      c3.push(dummy.matrix.clone());

      // Side cluster right
      dummy.position.set(x + 1.2 * scale, trunkH + 1.6 * scale, z + (rng() - 0.5) * scale);
      dummy.scale.set(1.4 * scale, 1.2 * scale, 1.4 * scale);
      dummy.updateMatrix();
      c4.push(dummy.matrix.clone());
    }
    return { trunks, c1, c2, c3, c4 };
  }, []);

  useEffect(() => {
    const meshes = [
      { ref: trunkRef, data: data.trunks },
      { ref: canopy1Ref, data: data.c1 },
      { ref: canopy2Ref, data: data.c2 },
      { ref: canopy3Ref, data: data.c3 },
      { ref: canopy4Ref, data: data.c4 },
    ];
    meshes.forEach(({ ref, data: matrices }) => {
      if (ref.current) {
        matrices.forEach((m, i) => ref.current!.setMatrixAt(i, m));
        ref.current.instanceMatrix.needsUpdate = true;
      }
    });
  }, [data]);

  return (
    <group>
      {/* Trunks — warm bark */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.2, 0.6, 1, 8]} />
        <meshPhongMaterial color="#5a3a1a" shininess={5} />
      </instancedMesh>

      {/* Base canopy — deep forest green, soft sphere */}
      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshPhongMaterial color="#1a6b18" shininess={15} />
      </instancedMesh>

      {/* Upper canopy — brighter spring green */}
      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshPhongMaterial color="#2d9a22" shininess={12} />
      </instancedMesh>

      {/* Side cluster left — medium green */}
      <instancedMesh ref={canopy3Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhongMaterial color="#228b22" shininess={10} />
      </instancedMesh>

      {/* Side cluster right — light green highlight */}
      <instancedMesh ref={canopy4Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhongMaterial color="#3cb371" shininess={10} />
      </instancedMesh>
    </group>
  );
};

export default Trees;

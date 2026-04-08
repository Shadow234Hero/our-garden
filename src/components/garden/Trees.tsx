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

/** Create a bark-textured material using a procedural canvas texture */
const createBarkTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  // Base bark color
  ctx.fillStyle = "#5a3a1a";
  ctx.fillRect(0, 0, 64, 256);
  // Vertical grain lines
  const rng = mulberry32(999);
  for (let i = 0; i < 80; i++) {
    const x = rng() * 64;
    const y = rng() * 256;
    const w = 1 + rng() * 3;
    const h = 8 + rng() * 40;
    const brightness = 30 + rng() * 50;
    ctx.fillStyle = `rgba(${brightness},${brightness * 0.6},${brightness * 0.3},${0.3 + rng() * 0.4})`;
    ctx.fillRect(x, y, w, h);
  }
  // Knots
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(rng() * 64, rng() * 256, 2 + rng() * 4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(40,20,5,${0.4 + rng() * 0.3})`;
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
};

/** Create a leafy canopy texture */
const createLeafTexture = (baseColor: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 64, 64);
  const rng = mulberry32(777);
  // Leaf detail spots
  for (let i = 0; i < 120; i++) {
    const x = rng() * 64;
    const y = rng() * 64;
    const r = 1 + rng() * 4;
    const g = 80 + rng() * 120;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${20 + rng() * 40},${g},${10 + rng() * 30},${0.2 + rng() * 0.3})`;
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

const Trees = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const branch1Ref = useRef<THREE.InstancedMesh>(null);
  const branch2Ref = useRef<THREE.InstancedMesh>(null);
  const canopy1Ref = useRef<THREE.InstancedMesh>(null);
  const canopy2Ref = useRef<THREE.InstancedMesh>(null);
  const canopy3Ref = useRef<THREE.InstancedMesh>(null);
  const canopy4Ref = useRef<THREE.InstancedMesh>(null);
  const canopy5Ref = useRef<THREE.InstancedMesh>(null);

  const barkTex = useMemo(() => createBarkTexture(), []);
  const leafTex1 = useMemo(() => createLeafTexture("#1a6b18"), []);
  const leafTex2 = useMemo(() => createLeafTexture("#2d8a22"), []);

  const data = useMemo(() => {
    const rng = mulberry32(1234);
    const dummy = new THREE.Object3D();
    const trunks: THREE.Matrix4[] = [];
    const b1: THREE.Matrix4[] = [];
    const b2: THREE.Matrix4[] = [];
    const c1: THREE.Matrix4[] = [];
    const c2: THREE.Matrix4[] = [];
    const c3: THREE.Matrix4[] = [];
    const c4: THREE.Matrix4[] = [];
    const c5: THREE.Matrix4[] = [];

    for (let i = 0; i < TREE_COUNT; i++) {
      const side = rng() > 0.5 ? 1 : -1;
      const x = side * (8 + rng() * 22);
      const z = -rng() * 430;
      const scale = 0.9 + rng() * 1.4;
      const trunkH = 4.0 * scale;
      const lean = (rng() - 0.5) * 0.04;
      const yRot = rng() * Math.PI * 2;

      // Main trunk — tapered cylinder
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(0.4 * scale, trunkH, 0.4 * scale);
      dummy.rotation.set(0, yRot, lean);
      dummy.updateMatrix();
      trunks.push(dummy.matrix.clone());

      // Branch 1 — angled off trunk
      const bh1 = trunkH * (0.5 + rng() * 0.2);
      const bAngle1 = rng() * Math.PI * 2;
      const bLen1 = 1.5 * scale;
      dummy.position.set(
        x + Math.cos(bAngle1) * bLen1 * 0.5,
        bh1,
        z + Math.sin(bAngle1) * bLen1 * 0.5
      );
      dummy.scale.set(0.12 * scale, bLen1, 0.12 * scale);
      dummy.rotation.set(0, bAngle1, 0.6 + rng() * 0.3);
      dummy.updateMatrix();
      b1.push(dummy.matrix.clone());

      // Branch 2 — opposite side
      const bh2 = trunkH * (0.6 + rng() * 0.2);
      const bAngle2 = bAngle1 + Math.PI * (0.6 + rng() * 0.8);
      const bLen2 = 1.2 * scale;
      dummy.position.set(
        x + Math.cos(bAngle2) * bLen2 * 0.5,
        bh2,
        z + Math.sin(bAngle2) * bLen2 * 0.5
      );
      dummy.scale.set(0.1 * scale, bLen2, 0.1 * scale);
      dummy.rotation.set(0, bAngle2, 0.7 + rng() * 0.3);
      dummy.updateMatrix();
      b2.push(dummy.matrix.clone());

      // 5-layer canopy for fullness
      // Main dome
      dummy.position.set(x, trunkH + 2.0 * scale, z);
      dummy.scale.set(3.5 * scale, 2.8 * scale, 3.5 * scale);
      dummy.rotation.set(0, yRot, 0);
      dummy.updateMatrix();
      c1.push(dummy.matrix.clone());

      // Upper crown
      const ox = (rng() - 0.5) * 0.8 * scale;
      const oz = (rng() - 0.5) * 0.8 * scale;
      dummy.position.set(x + ox, trunkH + 3.8 * scale, z + oz);
      dummy.scale.set(2.5 * scale, 2.0 * scale, 2.5 * scale);
      dummy.updateMatrix();
      c2.push(dummy.matrix.clone());

      // Left cluster
      dummy.position.set(x - 1.8 * scale, trunkH + 1.5 * scale, z + (rng() - 0.5) * scale);
      dummy.scale.set(2.0 * scale, 1.6 * scale, 2.0 * scale);
      dummy.updateMatrix();
      c3.push(dummy.matrix.clone());

      // Right cluster
      dummy.position.set(x + 1.8 * scale, trunkH + 1.8 * scale, z + (rng() - 0.5) * scale);
      dummy.scale.set(1.8 * scale, 1.5 * scale, 1.8 * scale);
      dummy.updateMatrix();
      c4.push(dummy.matrix.clone());

      // Front/back fill
      dummy.position.set(x + (rng() - 0.5) * scale, trunkH + 1.2 * scale, z + (rng() > 0.5 ? 1.5 : -1.5) * scale);
      dummy.scale.set(1.6 * scale, 1.3 * scale, 1.6 * scale);
      dummy.updateMatrix();
      c5.push(dummy.matrix.clone());
    }
    return { trunks, b1, b2, c1, c2, c3, c4, c5 };
  }, []);

  useEffect(() => {
    const meshes = [
      { ref: trunkRef, data: data.trunks },
      { ref: branch1Ref, data: data.b1 },
      { ref: branch2Ref, data: data.b2 },
      { ref: canopy1Ref, data: data.c1 },
      { ref: canopy2Ref, data: data.c2 },
      { ref: canopy3Ref, data: data.c3 },
      { ref: canopy4Ref, data: data.c4 },
      { ref: canopy5Ref, data: data.c5 },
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
      {/* Trunk — realistic bark */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.15, 0.55, 1, 10]} />
        <meshStandardMaterial map={barkTex} roughness={0.9} metalness={0} color="#6b4423" />
      </instancedMesh>

      {/* Branches */}
      <instancedMesh ref={branch1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.08, 0.25, 1, 6]} />
        <meshStandardMaterial map={barkTex} roughness={0.85} color="#5a3a1a" />
      </instancedMesh>
      <instancedMesh ref={branch2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.06, 0.2, 1, 6]} />
        <meshStandardMaterial map={barkTex} roughness={0.85} color="#4a2e14" />
      </instancedMesh>

      {/* Canopy layers — textured, organic shapes */}
      <instancedMesh ref={canopy1Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={leafTex1} roughness={0.7} color="#1a6b18" />
      </instancedMesh>
      <instancedMesh ref={canopy2Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={leafTex2} roughness={0.65} color="#2d9a22" />
      </instancedMesh>
      <instancedMesh ref={canopy3Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={leafTex1} roughness={0.7} color="#228b22" />
      </instancedMesh>
      <instancedMesh ref={canopy4Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={leafTex2} roughness={0.65} color="#3cb371" />
      </instancedMesh>
      <instancedMesh ref={canopy5Ref} args={[undefined, undefined, TREE_COUNT]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={leafTex1} roughness={0.7} color="#1e7a1a" />
      </instancedMesh>
    </group>
  );
};

export default Trees;

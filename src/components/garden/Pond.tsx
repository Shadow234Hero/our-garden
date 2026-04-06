import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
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

/** Pond with lily pads, placed near Audio/VN section */
const Pond = () => {
  const waterRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);
  const rng = useMemo(() => mulberry32(2468), []);

  // Lily pad positions
  const lilyPads = useMemo(() => {
    return Array.from({ length: 12 }, () => {
      const angle = rng() * Math.PI * 2;
      const r = 1 + rng() * 4;
      return {
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        rot: rng() * Math.PI * 2,
        scale: 0.3 + rng() * 0.4,
        hasFlower: rng() > 0.5,
      };
    });
  }, [rng]);

  // Rocks around the edge
  const rocks = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * Math.PI * 2 + (rng() - 0.5) * 0.3;
      const r = 5.5 + rng() * 1.5;
      return {
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        scale: 0.3 + rng() * 0.5,
        ry: rng() * Math.PI,
      };
    });
  }, [rng]);

  useFrame((_, delta) => {
    if (!waterRef.current) return;
    timeRef.current += delta;
    // Subtle ripple via vertex displacement would be expensive;
    // Instead, gentle rotation gives a shimmering effect
    const mat = waterRef.current.material as THREE.MeshPhysicalMaterial;
    mat.roughness = 0.1 + Math.sin(timeRef.current * 0.5) * 0.05;
  });

  return (
    <group position={[8, 0, -258]}>
      {/* Water surface — semi-transparent reflective disc */}
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[6, 32]} />
        <meshPhysicalMaterial
          color="#3a7abd"
          metalness={0.2}
          roughness={0.15}
          transparent
          opacity={0.75}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Pond bed — slightly darker disc below */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <circleGeometry args={[6, 32]} />
        <meshLambertMaterial color="#1a3a2a" />
      </mesh>

      {/* Edge bank — raised ring of earth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[5.5, 7, 32]} />
        <meshLambertMaterial color="#5a4a30" />
      </mesh>

      {/* Rocks around edge */}
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, 0.1 + r.scale * 0.3, r.z]} rotation={[0, r.ry, 0]}>
          <dodecahedronGeometry args={[r.scale, 0]} />
          <meshPhongMaterial color="#7a7a72" flatShading shininess={5} />
        </mesh>
      ))}

      {/* Lily pads */}
      {lilyPads.map((lp, i) => (
        <group key={i} position={[lp.x, 0.08, lp.z]} rotation={[0, lp.rot, 0]}>
          {/* Pad — flat disc */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[lp.scale, 12]} />
            <meshPhongMaterial color="#2d7a28" shininess={30} side={THREE.DoubleSide} />
          </mesh>
          {/* Lotus flower on some pads */}
          {lp.hasFlower && (
            <group position={[0, 0.08, 0]}>
              {[0, 1, 2, 3, 4, 5].map((p) => {
                const a = (p / 6) * Math.PI * 2;
                return (
                  <mesh key={p} position={[Math.cos(a) * 0.06, 0.02, Math.sin(a) * 0.06]} rotation={[0.6, a, 0]}>
                    <planeGeometry args={[0.08, 0.12]} />
                    <meshPhongMaterial color="#f5c0d0" emissive="#ffa0b0" emissiveIntensity={0.1} side={THREE.DoubleSide} />
                  </mesh>
                );
              })}
              <mesh position={[0, 0.03, 0]}>
                <sphereGeometry args={[0.03, 6, 4]} />
                <meshPhongMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.3} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Gentle glow on water */}
      <pointLight position={[0, 1, 0]} intensity={0.5} color="#70b8ff" distance={12} />
    </group>
  );
};

export default Pond;

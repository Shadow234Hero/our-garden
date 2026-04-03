import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const FLOWER_COUNT = 200;

const Flowers = () => {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  const flowerData = useMemo(() => {
    return Array.from({ length: FLOWER_COUNT }, () => ({
      x: (Math.random() - 0.5) * 80,
      z: -Math.random() * 120,
      scale: 0.3 + Math.random() * 0.5,
      color: Math.random() > 0.5 ? "#ffb6c1" : "#fff0f5",
      phase: Math.random() * Math.PI * 2,
      rotY: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((_, delta) => {
    timeRef.current += delta;
  });

  return (
    <group ref={groupRef}>
      {flowerData.map((f, i) => (
        <group key={i} position={[f.x, f.scale * 0.4, f.z]} rotation={[0, f.rotY, 0]}>
          {/* Stem */}
          <mesh position={[0, -f.scale * 0.2, 0]}>
            <cylinderGeometry args={[0.02, 0.03, f.scale * 0.5, 4]} />
            <meshStandardMaterial color="#2d5a27" />
          </mesh>
          {/* Petals */}
          {[0, 1, 2, 3, 4].map((p) => (
            <mesh
              key={p}
              position={[
                Math.cos((p / 5) * Math.PI * 2) * 0.12 * f.scale,
                f.scale * 0.05,
                Math.sin((p / 5) * Math.PI * 2) * 0.12 * f.scale,
              ]}
              rotation={[0.3, (p / 5) * Math.PI * 2, 0]}
            >
              <sphereGeometry args={[0.08 * f.scale, 6, 6]} />
              <meshStandardMaterial
                color={f.color}
                emissive={f.color}
                emissiveIntensity={0.15}
                roughness={0.6}
              />
            </mesh>
          ))}
          {/* Center */}
          <mesh position={[0, f.scale * 0.08, 0]}>
            <sphereGeometry args={[0.05 * f.scale, 6, 6]} />
            <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export default Flowers;

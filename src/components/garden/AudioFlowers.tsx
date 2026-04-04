import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AudioFlowersProps {
  scrollProgress: number;
}

// Audio section at z = -250 to -280
const audioFlowerPositions: [number, number, number][] = [
  [-5, 1.8, -255],
  [-1.5, 2, -260],
  [2, 1.8, -265],
  [5, 2, -270],
];

const flowerColors = ["#ff69b4", "#da70d6", "#ff1493", "#ff85c0"];

const GlowingFlower = ({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const timeRef = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    const s = hovered ? 1.4 : 1 + Math.sin(timeRef.current * 1.5) * 0.08;
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Stem */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.4, 5]} />
        <meshLambertMaterial color="#2d5a27" />
      </mesh>

      {/* Petals — organic arrangement */}
      {[0, 1, 2, 3, 4, 5, 6].map((p) => {
        const angle = (p / 7) * Math.PI * 2;
        return (
          <mesh
            key={p}
            position={[
              Math.cos(angle) * 0.3,
              0.15,
              Math.sin(angle) * 0.3,
            ]}
            rotation={[0.5, angle, 0]}
          >
            <sphereGeometry args={[0.15, 6, 4]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={hovered ? 2 : 0.4}
              transparent
              opacity={0.9}
            />
          </mesh>
        );
      })}

      {/* Glowing center */}
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.12, 6, 6]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={hovered ? 3 : 0.6}
        />
      </mesh>

      <pointLight
        position={[0, 0.5, 0]}
        intensity={hovered ? 4 : 1}
        color={color}
        distance={6}
      />
    </group>
  );
};

const AudioFlowers = ({ scrollProgress }: AudioFlowersProps) => {
  return (
    <group>
      {audioFlowerPositions.map((pos, i) => (
        <GlowingFlower key={i} position={pos} color={flowerColors[i]} />
      ))}
    </group>
  );
};

export default AudioFlowers;

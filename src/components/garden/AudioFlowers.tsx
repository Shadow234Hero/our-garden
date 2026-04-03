import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AudioFlowersProps {
  scrollProgress: number;
}

const audioFlowerPositions: [number, number, number][] = [
  [-4, 1.5, -85],
  [0, 1.8, -88],
  [4, 1.5, -91],
];

const flowerColors = ["#ff69b4", "#da70d6", "#ff1493"];

const GlowingFlower = ({
  position,
  color,
  label,
}: {
  position: [number, number, number];
  color: string;
  label: string;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const timeRef = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    const pulseScale = hovered ? 1.3 : 1 + Math.sin(timeRef.current * 2) * 0.1;
    groupRef.current.scale.setScalar(pulseScale);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Stem */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 1.2, 6]} />
        <meshStandardMaterial color="#2d5a27" />
      </mesh>

      {/* Glowing petals */}
      {[0, 1, 2, 3, 4, 5].map((p) => (
        <mesh
          key={p}
          position={[
            Math.cos((p / 6) * Math.PI * 2) * 0.35,
            0.15,
            Math.sin((p / 6) * Math.PI * 2) * 0.35,
          ]}
        >
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 1.5 : 0.5}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Center orb */}
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={hovered ? 2 : 0.5}
        />
      </mesh>

      {/* Light */}
      <pointLight
        position={[0, 0.5, 0]}
        intensity={hovered ? 3 : 0.8}
        color={color}
        distance={5}
      />
    </group>
  );
};

const AudioFlowers = ({ scrollProgress }: AudioFlowersProps) => {
  return (
    <group>
      {audioFlowerPositions.map((pos, i) => (
        <GlowingFlower
          key={i}
          position={pos}
          color={flowerColors[i]}
          label={`Voice Note ${i + 1}`}
        />
      ))}
    </group>
  );
};

export default AudioFlowers;

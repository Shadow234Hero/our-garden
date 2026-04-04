import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

interface LetterPanelProps {
  scrollProgress: number;
}

const letterLines = [
  "Dear Priji,",
  "",
  "One year ago, you walked into my life",
  "and everything changed forever.",
  "",
  "Every moment with you feels like",
  "a dream I never want to wake from.",
  "",
  "You are my sunrise, my garden,",
  "my everything.",
  "",
  "Happy 1st Anniversary, my love.",
  "",
  "Forever yours ❤️",
];

const LetterPanel = ({ scrollProgress }: LetterPanelProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const glassRef = useRef<THREE.Mesh>(null);

  // Letter section at z = -200 to -230
  const panelPos: [number, number, number] = [0, 3.5, -215];
  const visible = scrollProgress > 0.5 && scrollProgress < 0.65;

  useFrame((_, delta) => {
    if (!glassRef.current) return;
    const mat = glassRef.current.material as THREE.MeshPhysicalMaterial;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, visible ? 0.3 : 0, delta * 3);
  });

  return (
    <group ref={groupRef} position={panelPos}>
      {/* Frosted glass panel */}
      <mesh ref={glassRef}>
        <planeGeometry args={[9, 11]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.25}
          roughness={0.05}
          metalness={0}
          transmission={0.7}
          thickness={0.3}
        />
      </mesh>

      {/* Letter text */}
      {letterLines.map((line, i) => (
        <Text
          key={i}
          position={[0, 4 - i * 0.6, 0.1]}
          fontSize={i === 0 ? 0.45 : 0.32}
          color={i === 0 ? "#ff69b4" : "#ffffff"}
          anchorX="center"
          anchorY="middle"
          font={undefined}
          maxWidth={7}
        >
          {line}
        </Text>
      ))}

      {/* Warm glow behind panel */}
      <pointLight position={[0, 0, 3]} intensity={1} color="#ff69b4" distance={12} />
      <pointLight position={[0, 0, -2]} intensity={0.5} color="#ffb6c1" distance={8} />
    </group>
  );
};

export default LetterPanel;

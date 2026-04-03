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

  const panelPos: [number, number, number] = [0, 3, -70];
  const visible = scrollProgress > 0.45 && scrollProgress < 0.75;

  useFrame((_, delta) => {
    if (!groupRef.current || !glassRef.current) return;
    const targetOpacity = visible ? 0.15 : 0;
    const mat = glassRef.current.material as THREE.MeshPhysicalMaterial;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, visible ? 0.25 : 0, delta * 2);
  });

  return (
    <group ref={groupRef} position={panelPos}>
      {/* Glass panel */}
      <mesh ref={glassRef}>
        <planeGeometry args={[8, 10]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.2}
          roughness={0.1}
          metalness={0.1}
          transmission={0.6}
          thickness={0.5}
        />
      </mesh>

      {/* Letter text */}
      {letterLines.map((line, i) => (
        <Text
          key={i}
          position={[0, 3.5 - i * 0.55, 0.1]}
          fontSize={i === 0 ? 0.4 : 0.3}
          color={i === 0 ? "#ff69b4" : "#ffffff"}
          anchorX="center"
          anchorY="middle"
          font={undefined}
          maxWidth={6}
        >
          {line}
        </Text>
      ))}

      {/* Border glow */}
      <pointLight position={[0, 0, 2]} intensity={0.8} color="#ff69b4" distance={8} />
    </group>
  );
};

export default LetterPanel;

import { useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { TextureLoader } from "three";
import photo1 from "@/assets/photo1.jpg";
import photo2 from "@/assets/photo2.jpg";
import photo3 from "@/assets/photo3.jpg";
import photo4 from "@/assets/photo4.jpg";

interface PhotoFramesProps {
  scrollProgress: number;
}

const photos = [
  { src: photo1, pos: [5, 3, -15] as [number, number, number], caption: "My Forever Person" },
  { src: photo2, pos: [-6, 2.5, -28] as [number, number, number], caption: "My Sunshine" },
  { src: photo3, pos: [7, 3.5, -42] as [number, number, number], caption: "My Everything" },
  { src: photo4, pos: [-5, 3, -55] as [number, number, number], caption: "My Queen" },
];

const PhotoFrame = ({ src, position, caption }: { src: string; position: [number, number, number]; caption: string }) => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useLoader(TextureLoader, src);
  const timeRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.8) * 0.3;
    groupRef.current.rotation.y = Math.sin(timeRef.current * 0.3) * 0.1;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Frame border */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[2.6, 3.6, 0.08]} />
        <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Photo */}
      <mesh>
        <planeGeometry args={[2.2, 3.2]} />
        <meshStandardMaterial map={texture} />
      </mesh>
      {/* Glow */}
      <pointLight position={[0, 0, 1]} intensity={0.5} color="#ff69b4" distance={5} />
    </group>
  );
};

const PhotoFrames = ({ scrollProgress }: PhotoFramesProps) => {
  return (
    <group>
      {photos.map((p, i) => (
        <PhotoFrame key={i} src={p.src} position={p.pos} caption={p.caption} />
      ))}
    </group>
  );
};

export default PhotoFrames;

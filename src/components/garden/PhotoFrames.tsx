import { useRef, useMemo } from "react";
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
  { src: photo2, pos: [-6, 2.8, -30] as [number, number, number], caption: "My Sunshine" },
  { src: photo3, pos: [7, 3.5, -45] as [number, number, number], caption: "My Everything" },
  { src: photo4, pos: [-5, 3, -58] as [number, number, number], caption: "My Queen" },
];

const PhotoFrame = ({ src, position }: { src: string; position: [number, number, number] }) => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useLoader(TextureLoader, src);
  const phaseRef = useRef(Math.random() * Math.PI * 2);
  const timeRef = useRef(0);

  // Make texture look good
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
  }, [texture]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.6 + phaseRef.current) * 0.2;
    groupRef.current.rotation.y = Math.sin(timeRef.current * 0.25 + phaseRef.current) * 0.08;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* White mat/border */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[2.8, 3.8, 0.06]} />
        <meshStandardMaterial color="#fff8f0" roughness={0.3} />
      </mesh>
      {/* Gold frame edge */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[3.0, 4.0, 0.04]} />
        <meshStandardMaterial color="#d4a843" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Photo - well lit */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.4, 3.4]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
};

const PhotoFrames = ({ scrollProgress }: PhotoFramesProps) => {
  return (
    <group>
      {photos.map((p, i) => (
        <PhotoFrame key={i} src={p.src} position={p.pos} />
      ))}
    </group>
  );
};

export default PhotoFrames;

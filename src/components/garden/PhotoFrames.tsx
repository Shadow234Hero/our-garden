import { useRef, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { TextureLoader } from "three";
// 10 unique photos (duplicates removed: photo4=photo10, photo5=photo1, photo6=photo2, photo8=photo3)
import photo1 from "@/assets/photo1.jpg";
import photo2 from "@/assets/photo2.jpg";
import photo3 from "@/assets/photo3.jpg";
import photo7 from "@/assets/photo7.jpg";
import photo9 from "@/assets/photo9.jpg";
import photo10 from "@/assets/photo10.jpg";
import photoWa1 from "@/assets/photo_wa1.jpg";
import photoWa2 from "@/assets/photo_wa2.jpg";
import photoWa3 from "@/assets/photo_wa3.jpg";
import photoWa4 from "@/assets/photo_wa4.jpg";

interface PhotoFramesProps {
  scrollProgress: number;
}

// Gallery section: z = -30 to -130, alternating left/right so camera sees them
const photos = [
  { src: photo1,   pos: [6, 3, -35]    as [number, number, number], rot: -0.3 },
  { src: photo2,   pos: [-6, 3.2, -45] as [number, number, number], rot: 0.3 },
  { src: photo3,   pos: [5, 2.8, -55]  as [number, number, number], rot: -0.25 },
  { src: photoWa1, pos: [-5.5, 3.5, -65] as [number, number, number], rot: 0.25 },
  { src: photo7,   pos: [6.5, 3, -75]  as [number, number, number], rot: -0.35 },
  { src: photoWa2, pos: [-6, 2.8, -85] as [number, number, number], rot: 0.3 },
  { src: photo9,   pos: [5.5, 3.2, -95] as [number, number, number], rot: -0.2 },
  { src: photoWa3, pos: [-5, 3, -105]  as [number, number, number], rot: 0.35 },
  { src: photo10,  pos: [6, 3.5, -115] as [number, number, number], rot: -0.3 },
  { src: photoWa4, pos: [-6, 3, -125]  as [number, number, number], rot: 0.25 },
];

const PhotoFrame = ({ src, position, rotY }: { src: string; position: [number, number, number]; rotY: number }) => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useLoader(TextureLoader, src);
  const timeRef = useRef(Math.random() * 100);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
  }, [texture]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    // Gentle floating
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.5) * 0.15;
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotY, 0]}>
      {/* Ornate frame - dark wood */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[3.2, 4.2, 0.1]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      {/* Gold inner edge */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[2.9, 3.9, 0.06]} />
        <meshStandardMaterial color="#c9a043" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* White mat */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[2.7, 3.7, 0.04]} />
        <meshLambertMaterial color="#fff8f0" />
      </mesh>
      {/* Photo */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[2.4, 3.4]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      {/* Subtle light to illuminate each photo */}
      <pointLight position={[0, 1, 1.5]} intensity={0.5} color="#fff0d4" distance={6} />
    </group>
  );
};

const PhotoFrames = ({ scrollProgress }: PhotoFramesProps) => {
  return (
    <group>
      {photos.map((p, i) => (
        <PhotoFrame key={i} src={p.src} position={p.pos} rotY={p.rot} />
      ))}
    </group>
  );
};

export default PhotoFrames;

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";
import GrassField from "./GrassField";
import Flowers from "./Flowers";
import CherryBlossoms from "./CherryBlossoms";
import PhotoFrames from "./PhotoFrames";
import LetterPanel from "./LetterPanel";
import AudioFlowers from "./AudioFlowers";
import ParticleHeart from "./ParticleHeart";

interface GardenWorldProps {
  scrollProgress: number;
}

// Winding path through the garden
const getPathPoint = (t: number): THREE.Vector3 => {
  const totalLength = 120;
  const z = -t * totalLength;
  const x = Math.sin(t * Math.PI * 3) * 8;
  const y = 2 + Math.sin(t * Math.PI * 2) * 0.5;
  return new THREE.Vector3(x, y, z);
};

const getLookAt = (t: number): THREE.Vector3 => {
  const ahead = Math.min(t + 0.02, 1);
  return getPathPoint(ahead);
};

const GardenWorld = ({ scrollProgress }: GardenWorldProps) => {
  const cameraRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 2, 0));
  const lookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 2, -5));

  useFrame(({ camera }) => {
    const pos = getPathPoint(scrollProgress);
    const look = getLookAt(scrollProgress);

    cameraRef.current.lerp(pos, 0.05);
    lookAtRef.current.lerp(look, 0.05);

    camera.position.copy(cameraRef.current);
    camera.lookAt(lookAtRef.current);
  });

  const sunPosition = useMemo<[number, number, number]>(() => [50, 30, -60], []);

  return (
    <>
      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={sunPosition}
        inclination={0.52}
        azimuth={0.25}
        rayleigh={0.5}
      />

      {/* Lighting */}
      <ambientLight intensity={0.4} color="#ffe4e8" />
      <directionalLight
        position={sunPosition}
        intensity={1.8}
        color="#ffd4b8"
        castShadow
      />
      <pointLight position={[0, 10, -30]} intensity={0.5} color="#ff8fa3" />
      <fog attach="fog" args={["#fce4ec", 20, 100]} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.9} />
      </mesh>

      {/* Garden elements */}
      <GrassField />
      <Flowers />
      <CherryBlossoms scrollProgress={scrollProgress} />
      <PhotoFrames scrollProgress={scrollProgress} />
      <LetterPanel scrollProgress={scrollProgress} />
      <AudioFlowers scrollProgress={scrollProgress} />
      <ParticleHeart scrollProgress={scrollProgress} />
    </>
  );
};

export default GardenWorld;

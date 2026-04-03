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

const getPathPoint = (t: number): THREE.Vector3 => {
  const totalLength = 120;
  const z = -t * totalLength;
  const x = Math.sin(t * Math.PI * 3) * 8;
  const y = 2.5 + Math.sin(t * Math.PI * 2) * 0.5;
  return new THREE.Vector3(x, y, z);
};

const getLookAt = (t: number): THREE.Vector3 => {
  const ahead = Math.min(t + 0.02, 1);
  return getPathPoint(ahead);
};

const GardenWorld = ({ scrollProgress }: GardenWorldProps) => {
  const cameraRef = useRef(new THREE.Vector3(0, 2.5, 0));
  const lookAtRef = useRef(new THREE.Vector3(0, 2.5, -5));

  useFrame(({ camera }) => {
    const pos = getPathPoint(scrollProgress);
    const look = getLookAt(scrollProgress);

    cameraRef.current.lerp(pos, 0.08);
    lookAtRef.current.lerp(look, 0.08);

    camera.position.copy(cameraRef.current);
    camera.lookAt(lookAtRef.current);
  });

  const sunPosition = useMemo<[number, number, number]>(() => [100, 60, -80], []);

  return (
    <>
      {/* Bright sunny sky */}
      <Sky
        distance={450000}
        sunPosition={sunPosition}
        inclination={0.6}
        azimuth={0.25}
        rayleigh={0.3}
        turbidity={2}
      />

      {/* Warm bright lighting */}
      <ambientLight intensity={0.8} color="#fff5e6" />
      <directionalLight
        position={sunPosition}
        intensity={2.2}
        color="#fff0d4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <hemisphereLight args={["#87ceeb", "#2d5a27", 0.6]} />
      <fog attach="fog" args={["#e8f4f8", 40, 150]} />

      {/* Ground - lush green */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -60]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#4a8c3f" roughness={0.9} />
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

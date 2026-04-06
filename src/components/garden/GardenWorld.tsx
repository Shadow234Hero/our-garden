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
import Trees from "./Trees";
import SkyElements from "./SkyElements";
import Animals from "./Animals";
import Pond from "./Pond";

interface GardenWorldProps {
  scrollProgress: number;
}

// Total garden length — VERY long
const TOTAL_LENGTH = 400;

// Smooth camera path using a CatmullRom spline for cinematic movement
const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 3, 10),
  // Gentle entry into garden
  new THREE.Vector3(0, 3, 0),
  new THREE.Vector3(2, 3, -20),
  // Gallery section - gentle S-curve so frames are visible on both sides
  new THREE.Vector3(0, 3.5, -40),
  new THREE.Vector3(-2, 3, -60),
  new THREE.Vector3(0, 3.5, -80),
  new THREE.Vector3(2, 3, -100),
  new THREE.Vector3(0, 3.5, -120),
  // Edits section
  new THREE.Vector3(-1, 3, -150),
  new THREE.Vector3(0, 3.5, -175),
  // Letter section - move straight toward the panel
  new THREE.Vector3(0, 3, -200),
  new THREE.Vector3(0, 3.5, -220),
  // Audio section
  new THREE.Vector3(1, 3, -250),
  new THREE.Vector3(0, 3, -275),
  // Finale - rise up slightly
  new THREE.Vector3(0, 4, -310),
  new THREE.Vector3(0, 5, -340),
  new THREE.Vector3(0, 5.5, -370),
], false, "catmullrom", 0.3);

const GardenWorld = ({ scrollProgress }: GardenWorldProps) => {
  const cameraPos = useRef(new THREE.Vector3(0, 3, 10));
  const cameraLook = useRef(new THREE.Vector3(0, 3, 5));

  useFrame(({ camera }) => {
    // Get position on spline
    const t = Math.min(scrollProgress, 0.999);
    const pos = cameraPath.getPointAt(t);
    const lookT = Math.min(t + 0.015, 0.999);
    const look = cameraPath.getPointAt(lookT);

    // Smooth lerp for silky camera
    cameraPos.current.lerp(pos, 0.06);
    cameraLook.current.lerp(look, 0.06);

    camera.position.copy(cameraPos.current);
    camera.lookAt(cameraLook.current);
  });

  const sunPosition = useMemo<[number, number, number]>(() => [150, 80, -100], []);

  return (
    <>
      {/* Beautiful warm sky */}
      <Sky
        distance={450000}
        sunPosition={sunPosition}
        inclination={0.6}
        azimuth={0.25}
        rayleigh={0.2}
        turbidity={1.5}
      />

      {/* Warm golden lighting */}
      <ambientLight intensity={0.9} color="#fff8e8" />
      <directionalLight
        position={sunPosition}
        intensity={2.0}
        color="#fff0d4"
      />
      <hemisphereLight args={["#87ceeb", "#3a7a2e", 0.7]} />
      <fog attach="fog" args={["#dce8f0", 80, 420]} />

      {/* Ground - large lush plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -TOTAL_LENGTH / 2]} receiveShadow>
        <planeGeometry args={[300, TOTAL_LENGTH + 100]} />
        <meshLambertMaterial color="#4a8c3f" />
      </mesh>

      {/* Second layer ground for depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -TOTAL_LENGTH / 2]}>
        <planeGeometry args={[500, TOTAL_LENGTH + 200]} />
        <meshLambertMaterial color="#3d7a34" />
      </mesh>

      {/* Garden path - a soft dirt trail */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -TOTAL_LENGTH / 2]}>
        <planeGeometry args={[3, TOTAL_LENGTH + 50]} />
        <meshLambertMaterial color="#c9a96e" />
      </mesh>

      {/* All garden elements */}
      <Trees />
      <GrassField totalLength={TOTAL_LENGTH} />
      <Flowers totalLength={TOTAL_LENGTH} />
      <CherryBlossoms scrollProgress={scrollProgress} totalLength={TOTAL_LENGTH} />
      <PhotoFrames scrollProgress={scrollProgress} />
      <LetterPanel scrollProgress={scrollProgress} />
      <AudioFlowers scrollProgress={scrollProgress} />
      <ParticleHeart scrollProgress={scrollProgress} />
      <SkyElements />
      <Animals />
      <Pond />
    </>
  );
};

export default GardenWorld;

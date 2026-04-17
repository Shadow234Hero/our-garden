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
import MagicParticles from "./MagicParticles";
import VideoFrames from "./VideoFrames";

interface GardenWorldProps {
  scrollProgress: number;
}

const TOTAL_LENGTH = 400;

const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 3, 10),
  new THREE.Vector3(0, 3, 0),
  new THREE.Vector3(2, 3, -20),
  new THREE.Vector3(0, 3.5, -40),
  new THREE.Vector3(-2, 3, -60),
  new THREE.Vector3(0, 3.5, -80),
  new THREE.Vector3(2, 3, -100),
  new THREE.Vector3(0, 3.5, -120),
  new THREE.Vector3(-1, 3, -150),
  new THREE.Vector3(0, 3.5, -175),
  new THREE.Vector3(0, 3, -200),
  new THREE.Vector3(0, 3.5, -220),
  new THREE.Vector3(1, 3, -250),
  new THREE.Vector3(0, 3, -275),
  new THREE.Vector3(0, 4, -310),
  new THREE.Vector3(0, 5, -340),
  new THREE.Vector3(0, 5.5, -370),
], false, "catmullrom", 0.3);

const GardenWorld = ({ scrollProgress }: GardenWorldProps) => {
  const cameraPos = useRef(new THREE.Vector3(0, 3, 10));
  const cameraLook = useRef(new THREE.Vector3(0, 3, 5));

  useFrame(({ camera }) => {
    const t = Math.min(scrollProgress, 0.999);
    const pos = cameraPath.getPointAt(t);
    const lookT = Math.min(t + 0.015, 0.999);
    const look = cameraPath.getPointAt(lookT);
    cameraPos.current.lerp(pos, 0.06);
    cameraLook.current.lerp(look, 0.06);
    camera.position.copy(cameraPos.current);
    camera.lookAt(cameraLook.current);
  });

  const sunPosition = useMemo<[number, number, number]>(() => [150, 80, -100], []);

  return (
    <>
      {/* Warm heavenly sky — golden hour feel */}
      <Sky
        distance={450000}
        sunPosition={sunPosition}
        inclination={0.6}
        azimuth={0.25}
        rayleigh={0.5}
        turbidity={3}
      />

      {/* Ethereal warm lighting — key to the heavenly feel */}
      <ambientLight intensity={1.4} color="#fff5e0" />
      <directionalLight position={sunPosition} intensity={3.0} color="#ffe8c0" />
      <hemisphereLight args={["#ffd89b", "#3a7a2e", 1.0]} />

      {/* God-ray-like point lights scattered through the garden */}
      <pointLight position={[0, 12, -40]} intensity={2.0} color="#fff0b0" distance={70} />
      <pointLight position={[5, 10, -80]} intensity={1.5} color="#ffe0a0" distance={60} />
      <pointLight position={[0, 15, -120]} intensity={1.8} color="#ffd080" distance={80} />
      <pointLight position={[-5, 10, -180]} intensity={1.5} color="#ffe8a0" distance={60} />
      <pointLight position={[0, 12, -200]} intensity={1.5} color="#ffe8a0" distance={60} />
      <pointLight position={[0, 15, -300]} intensity={1.8} color="#ffd070" distance={80} />
      <pointLight position={[0, 12, -360]} intensity={1.5} color="#fff0b0" distance={70} />

      {/* Warm golden fog — heavenly atmosphere */}
      <fog attach="fog" args={["#f5e6c8", 40, 300]} />

      {/* Ground — rich lush gradient-like layers */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -TOTAL_LENGTH / 2]} receiveShadow>
        <planeGeometry args={[300, TOTAL_LENGTH + 100]} />
        <meshLambertMaterial color="#4a9440" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -TOTAL_LENGTH / 2]}>
        <planeGeometry args={[500, TOTAL_LENGTH + 200]} />
        <meshLambertMaterial color="#3d8034" />
      </mesh>

      {/* Garden path — warm golden stone */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -TOTAL_LENGTH / 2]}>
        <planeGeometry args={[3, TOTAL_LENGTH + 50]} />
        <meshLambertMaterial color="#d4b078" />
      </mesh>

      {/* All garden elements */}
      <Trees />
      <GrassField totalLength={TOTAL_LENGTH} />
      <Flowers totalLength={TOTAL_LENGTH} />
      <CherryBlossoms scrollProgress={scrollProgress} totalLength={TOTAL_LENGTH} />
      <PhotoFrames scrollProgress={scrollProgress} />
      <VideoFrames />
      <LetterPanel scrollProgress={scrollProgress} />
      <AudioFlowers scrollProgress={scrollProgress} />
      <ParticleHeart scrollProgress={scrollProgress} />
      <SkyElements />
      <Animals />
      <Pond />
      <MagicParticles />
    </>
  );
};

export default GardenWorld;

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { TextureLoader } from "three";

// Native-resolution posters in the 3D world; the real video plays as DOM video to avoid WebGL texture lag.
const videos = [
  {
    src: "/videos/optimized/dekhlo.mp4",
    poster: "/videos/posters/dekhlo.jpg",
    aspect: 1,
    pos: [6, 3.2, -140] as [number, number, number],
    rot: -0.3,
  },
  {
    src: "/videos/optimized/dooron.mp4",
    poster: "/videos/posters/dooron.jpg",
    aspect: 4 / 3,
    pos: [-6, 3, -155] as [number, number, number],
    rot: 0.3,
  },
  {
    src: "/videos/optimized/espresso.mp4",
    poster: "/videos/posters/espresso.jpg",
    aspect: 1,
    pos: [6.5, 3.4, -170] as [number, number, number],
    rot: -0.32,
  },
  {
    src: "/videos/optimized/jayegi_tu_jahan.mp4",
    poster: "/videos/posters/jayegi_tu_jahan.jpg",
    aspect: 4 / 3,
    pos: [-6, 3.2, -185] as [number, number, number],
    rot: 0.28,
  },
  {
    src: "/videos/optimized/maula_mere_maula.mp4",
    poster: "/videos/posters/maula_mere_maula.jpg",
    aspect: 1,
    pos: [6, 3, -200] as [number, number, number],
    rot: -0.3,
  },
  {
    src: "/videos/optimized/something_about_u.mp4",
    poster: "/videos/posters/something_about_u.jpg",
    aspect: 16 / 9,
    pos: [-6.5, 3.3, -215] as [number, number, number],
    rot: 0.3,
  },
  {
    src: "/videos/optimized/wallet.mp4",
    poster: "/videos/posters/wallet.jpg",
    aspect: 1,
    pos: [6, 3.2, -230] as [number, number, number],
    rot: -0.28,
  },
];

const playShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, -0.24);
  shape.lineTo(-0.18, 0.24);
  shape.lineTo(0.25, 0);
  shape.closePath();
  return shape;
})();

const notifyVideoState = (playing: boolean) => {
  window.dispatchEvent(
    new CustomEvent("garden-video-playing", { detail: playing }),
  );
};

const VideoFrame = ({
  src,
  poster,
  aspect,
  position,
  rotY,
  active,
  onActivate,
  onStop,
}: {
  src: string;
  poster: string;
  aspect: number;
  position: [number, number, number];
  rotY: number;
  active: boolean;
  onActivate: () => void;
  onStop: () => void;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeRef = useRef(Math.random() * 100);
  const posterTexture = useLoader(TextureLoader, poster);
  const [nearby, setNearby] = useState(false);

  const dummyVec = useMemo(() => new THREE.Vector3(), []);
  const innerHeight = 2.25;
  const innerWidth = innerHeight * aspect;
  const frameWidth = innerWidth + 0.55;
  const frameHeight = innerHeight + 0.55;

  useMemo(() => {
    posterTexture.colorSpace = THREE.SRGBColorSpace;
    posterTexture.minFilter = THREE.LinearFilter;
    posterTexture.magFilter = THREE.LinearFilter;
    posterTexture.generateMipmaps = false;
  }, [posterTexture]);

  const startVideo = () => {
    onActivate();
    notifyVideoState(true);
  };

  const stopVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    notifyVideoState(false);
    onStop();
  };

  useFrame(({ camera }, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    groupRef.current.position.y =
      position[1] + Math.sin(timeRef.current * 0.5) * 0.15;

    dummyVec.subVectors(camera.position, groupRef.current.position);
    const isNear = dummyVec.lengthSq() < 900;
    if (isNear !== nearby) setNearby(isNear);
    if (!isNear && active) stopVideo();
  });

  useEffect(() => {
    if (active) {
      const frame = requestAnimationFrame(() =>
        videoRef.current?.play().catch(() => {}),
      );
      return () => cancelAnimationFrame(frame);
    }
    if (videoRef.current) videoRef.current.pause();
  }, [active]);

  useEffect(() => () => notifyVideoState(false), []);

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (active) stopVideo();
    else startVideo();
  };

  const showPlay = nearby && !active;

  return (
    <group ref={groupRef} position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[frameWidth, frameHeight, 0.12]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[frameWidth - 0.3, frameHeight - 0.3, 0.07]} />
        <meshStandardMaterial
          color="#c9a043"
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0, -0.005]}>
        <boxGeometry args={[innerWidth + 0.15, innerHeight + 0.15, 0.04]} />
        <meshLambertMaterial color="#0a0805" />
      </mesh>
      <mesh position={[0, 0, 0.025]} onClick={handleClick}>
        <planeGeometry args={[innerWidth, innerHeight]} />
        <meshBasicMaterial map={posterTexture} toneMapped={false} />
      </mesh>

      {active && (
        <Html
          center
          position={[0, 0, 0.12]}
          transform
          distanceFactor={5}
          zIndexRange={[40, 0]}
        >
          <div
            className="relative pointer-events-auto overflow-hidden rounded-md border border-accent/70 bg-background/80 shadow-[0_0_34px_hsl(var(--accent)/0.45)] backdrop-blur-sm"
            style={{
              width: `${Math.round(innerWidth * 112)}px`,
              aspectRatio: `${aspect}`,
            }}
          >
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full bg-background object-contain"
              onPlay={() => notifyVideoState(true)}
              onPause={() => notifyVideoState(false)}
              onEnded={stopVideo}
            />
            <button
              type="button"
              aria-label="Close video"
              onClick={stopVideo}
              className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-accent/50 bg-background/70 text-accent shadow-[0_0_18px_hsl(var(--accent)/0.35)] backdrop-blur-md"
            >
              ×
            </button>
          </div>
        </Html>
      )}

      {showPlay && (
        <group position={[0, 0, 0.08]} onClick={handleClick}>
          <mesh>
            <circleGeometry args={[0.48, 32]} />
            <meshBasicMaterial
              color="#171008"
              transparent
              opacity={0.58}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.05, 0, 0.01]}>
            <shapeGeometry args={[playShape]} />
            <meshBasicMaterial color="#ffe8b0" toneMapped={false} />
          </mesh>
        </group>
      )}

      {nearby && (
        <pointLight
          position={[0, 1.3, 1.6]}
          intensity={0.35}
          color="#fff0d4"
          distance={5}
        />
      )}
    </group>
  );
};

const VideoFrames = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <group>
      {videos.map((v, i) => (
        <VideoFrame
          key={v.src}
          src={v.src}
          poster={v.poster}
          aspect={v.aspect}
          position={v.pos}
          rotY={v.rot}
          active={activeIndex === i}
          onActivate={() => setActiveIndex(i)}
          onStop={() =>
            setActiveIndex((current) => (current === i ? null : current))
          }
        />
      ))}
    </group>
  );
};

export default VideoFrames;

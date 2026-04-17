import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";

// 7 video edits placed after the photo gallery, alternating sides along the path
const videos = [
  { src: "/videos/dekhlo.mp4",          title: "Dekhlo",            pos: [6, 3.2, -140] as [number, number, number], rot: -0.3 },
  { src: "/videos/dooron.mp4",          title: "Dooron",            pos: [-6, 3, -155]  as [number, number, number], rot: 0.3 },
  { src: "/videos/espresso.mp4",        title: "Espresso",          pos: [6.5, 3.4, -170] as [number, number, number], rot: -0.32 },
  { src: "/videos/jayegi_tu_jahan.mp4", title: "Jayegi Tu Jahan",   pos: [-6, 3.2, -185] as [number, number, number], rot: 0.28 },
  { src: "/videos/maula_mere_maula.mp4",title: "Maula Mere Maula",  pos: [6, 3, -200]    as [number, number, number], rot: -0.3 },
  { src: "/videos/something_about_u.mp4",title: "Something About U",pos: [-6.5, 3.3, -215] as [number, number, number], rot: 0.3 },
  { src: "/videos/wallet.mp4",          title: "Wallet",            pos: [6, 3.2, -230]  as [number, number, number], rot: -0.28 },
];

const VideoFrame = ({
  src,
  title,
  position,
  rotY,
}: {
  src: string;
  title: string;
  position: [number, number, number];
  rotY: number;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(Math.random() * 100);
  const { camera } = useThree();
  const [playing, setPlaying] = useState(false);
  const [nearby, setNearby] = useState(false);

  // Build a single video element + texture for this frame
  const { videoEl, texture } = useMemo(() => {
    const v = document.createElement("video");
    v.src = src;
    v.crossOrigin = "anonymous";
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    v.preload = "metadata";
    const t = new THREE.VideoTexture(v);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return { videoEl: v, texture: t };
  }, [src]);

  useEffect(() => {
    return () => {
      videoEl.pause();
      videoEl.src = "";
      texture.dispose();
    };
  }, [videoEl, texture]);

  // Float gently + only play when camera is nearby (perf)
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.5) * 0.15;

    const dz = camera.position.z - position[2];
    const dx = camera.position.x - position[0];
    const dist = Math.sqrt(dx * dx + dz * dz);
    const isNear = dist < 30;
    if (isNear !== nearby) setNearby(isNear);
  });

  const togglePlay = (e: any) => {
    e.stopPropagation();
    if (videoEl.paused) {
      videoEl.muted = false;
      videoEl.play().catch(() => {
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      });
      setPlaying(true);
    } else {
      videoEl.pause();
      setPlaying(false);
    }
  };

  // Pause when far away
  useEffect(() => {
    if (!nearby && !videoEl.paused) {
      videoEl.pause();
      setPlaying(false);
    }
  }, [nearby, videoEl]);

  return (
    <group ref={groupRef} position={position} rotation={[0, rotY, 0]}>
      {/* Ornate dark wood frame */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[4.4, 2.8, 0.12]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      {/* Gold inner edge */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[4.1, 2.5, 0.07]} />
        <meshStandardMaterial color="#c9a043" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Black mat behind screen */}
      <mesh position={[0, 0, -0.005]}>
        <boxGeometry args={[3.85, 2.25, 0.04]} />
        <meshLambertMaterial color="#0a0805" />
      </mesh>
      {/* Video screen */}
      <mesh position={[0, 0, 0.025]} onClick={togglePlay}>
        <planeGeometry args={[3.7, 2.1]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Play button overlay when paused & nearby */}
      {nearby && !playing && (
        <Html
          center
          position={[0, 0, 0.05]}
          distanceFactor={8}
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            onClick={togglePlay as any}
            style={{
              pointerEvents: "auto",
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.55)",
              border: "2px solid rgba(255,220,150,0.85)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(255,200,120,0.6)",
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: "18px solid #ffe8b0",
                borderTop: "12px solid transparent",
                borderBottom: "12px solid transparent",
                marginLeft: 4,
              }}
            />
          </div>
        </Html>
      )}

      {/* Title plaque */}
      <mesh position={[0, -1.7, 0.01]}>
        <boxGeometry args={[2.6, 0.45, 0.05]} />
        <meshStandardMaterial color="#c9a043" metalness={0.6} roughness={0.3} />
      </mesh>
      <Html
        center
        position={[0, -1.7, 0.05]}
        distanceFactor={10}
        occlude={false}
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            color: "#2a1808",
            fontFamily: "serif",
            fontSize: 18,
            fontWeight: 700,
            whiteSpace: "nowrap",
            textShadow: "0 1px 0 rgba(255,230,180,0.6)",
          }}
        >
          {title}
        </div>
      </Html>

      {/* Warm spotlight on the frame */}
      <pointLight position={[0, 1.5, 1.8]} intensity={0.7} color="#fff0d4" distance={7} />
    </group>
  );
};

const VideoFrames = () => {
  return (
    <group>
      {videos.map((v, i) => (
        <VideoFrame key={i} src={v.src} title={v.title} position={v.pos} rotY={v.rot} />
      ))}
    </group>
  );
};

export default VideoFrames;

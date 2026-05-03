import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { TextureLoader } from "three";

// Native-resolution posters in the 3D world; the real video plays as DOM video to avoid WebGL texture lag.
const videos = [
  { src: "/videos/dekhlo.mp4", poster: "/videos/posters/dekhlo.jpg", aspect: 1, pos: [6, 3.2, -140] as [number, number, number], rot: -0.3 },
  { src: "/videos/dooron.mp4", poster: "/videos/posters/dooron.jpg", aspect: 4 / 3, pos: [-6, 3, -155] as [number, number, number], rot: 0.3 },
  { src: "/videos/espresso.mp4", poster: "/videos/posters/espresso.jpg", aspect: 1, pos: [6.5, 3.4, -170] as [number, number, number], rot: -0.32 },
  { src: "/videos/jayegi_tu_jahan.mp4", poster: "/videos/posters/jayegi_tu_jahan.jpg", aspect: 4 / 3, pos: [-6, 3.2, -185] as [number, number, number], rot: 0.28 },
  { src: "/videos/maula_mere_maula.mp4", poster: "/videos/posters/maula_mere_maula.jpg", aspect: 1, pos: [6, 3, -200] as [number, number, number], rot: -0.3 },
  { src: "/videos/something_about_u.mp4", poster: "/videos/posters/something_about_u.jpg", aspect: 16 / 9, pos: [-6.5, 3.3, -215] as [number, number, number], rot: 0.3 },
  { src: "/videos/wallet.mp4", poster: "/videos/posters/wallet.jpg", aspect: 1, pos: [6, 3.2, -230] as [number, number, number], rot: -0.28 },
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
  window.dispatchEvent(new CustomEvent("garden-video-playing", { detail: playing }));
};

const VideoFrame = ({
  src,
  poster,
  position,
  rotY,
  active,
  onActivate,
  onStop,
}: {
  src: string;
  poster: string;
  position: [number, number, number];
  rotY: number;
  active: boolean;
  onActivate: () => void;
  onStop: () => void;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const textureRef = useRef<THREE.VideoTexture | null>(null);
  const timeRef = useRef(Math.random() * 100);
  const posterTexture = useLoader(TextureLoader, poster);
  const [videoTexture, setVideoTexture] = useState<THREE.VideoTexture | null>(null);
  const [nearby, setNearby] = useState(false);
  const [playing, setPlaying] = useState(false);

  const dummyVec = useMemo(() => new THREE.Vector3(), []);

  useMemo(() => {
    posterTexture.colorSpace = THREE.SRGBColorSpace;
    posterTexture.minFilter = THREE.LinearFilter;
    posterTexture.magFilter = THREE.LinearFilter;
    posterTexture.generateMipmaps = false;
  }, [posterTexture]);

  const disposeVideo = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
      videoRef.current = null;
    }
    if (textureRef.current) {
      textureRef.current.dispose();
      textureRef.current = null;
    }
    setVideoTexture(null);
    setPlaying(false);
  };

  const startVideo = () => {
    onActivate();
    if (!videoRef.current) {
      const video = document.createElement("video");
      video.src = src;
      video.crossOrigin = "anonymous";
      video.loop = true;
      video.muted = false;
      video.playsInline = true;
      video.preload = "auto";
      videoRef.current = video;

      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      textureRef.current = texture;
      setVideoTexture(texture);
    }

    videoRef.current
      ?.play()
      .then(() => {
        setPlaying(true);
        notifyVideoState(true);
      })
      .catch(() => {
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().then(() => {
            setPlaying(true);
            notifyVideoState(true);
          }).catch(disposeVideo);
        }
      });
  };

  const stopVideo = () => {
    disposeVideo();
    notifyVideoState(false);
    onStop();
  };

  useFrame(({ camera }, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * 0.5) * 0.15;

    dummyVec.subVectors(camera.position, groupRef.current.position);
    const isNear = dummyVec.lengthSq() < 900;
    if (isNear !== nearby) setNearby(isNear);
    if (!isNear && playing) stopVideo();
  });

  useEffect(() => {
    if (!active && playing) disposeVideo();
  }, [active, playing]);

  useEffect(() => () => disposeVideo(), []);

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (playing) stopVideo();
    else startVideo();
  };

  const screenMap = videoTexture ?? posterTexture;
  const showPlay = nearby && !playing;

  return (
    <group ref={groupRef} position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[4.4, 2.8, 0.12]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[4.1, 2.5, 0.07]} />
        <meshStandardMaterial color="#c9a043" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.005]}>
        <boxGeometry args={[3.85, 2.25, 0.04]} />
        <meshLambertMaterial color="#0a0805" />
      </mesh>
      <mesh position={[0, 0, 0.025]} onClick={handleClick}>
        <planeGeometry args={[3.7, 2.1]} />
        <meshBasicMaterial map={screenMap} toneMapped={false} />
      </mesh>

      {showPlay && (
        <group position={[0, 0, 0.08]} onClick={handleClick}>
          <mesh>
            <circleGeometry args={[0.48, 32]} />
            <meshBasicMaterial color="#171008" transparent opacity={0.58} toneMapped={false} />
          </mesh>
          <mesh position={[0.05, 0, 0.01]}>
            <shapeGeometry args={[playShape]} />
            <meshBasicMaterial color="#ffe8b0" toneMapped={false} />
          </mesh>
        </group>
      )}

      {nearby && <pointLight position={[0, 1.3, 1.6]} intensity={0.35} color="#fff0d4" distance={5} />}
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
          position={v.pos}
          rotY={v.rot}
          active={activeIndex === i}
          onActivate={() => setActiveIndex(i)}
          onStop={() => setActiveIndex((current) => (current === i ? null : current))}
        />
      ))}
    </group>
  );
};

export default VideoFrames;

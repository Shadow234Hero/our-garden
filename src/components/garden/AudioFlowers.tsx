import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface AudioFlowersProps {
  scrollProgress: number;
}

// Audio section at z = -250 to -280
const audioFlowerPositions: [number, number, number][] = [
  [-5, 1.8, -255],
  [-1.5, 2, -260],
  [2, 1.8, -265],
  [5, 2, -270],
];

const flowerColors = ["#ff69b4", "#da70d6", "#ff1493", "#ff85c0"];
const voiceNotes = ["/audio/how.ogg", "/audio/i-love-you.ogg"];

const notifyAudioState = (playing: boolean) => {
  window.dispatchEvent(new CustomEvent("garden-video-playing", { detail: playing }));
};

const GlowingFlower = ({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const timeRef = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    const s = hovered ? 1.4 : 1 + Math.sin(timeRef.current * 1.5) * 0.08;
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Stem */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.4, 5]} />
        <meshLambertMaterial color="#2d5a27" />
      </mesh>

      {/* Petals — organic arrangement */}
      {[0, 1, 2, 3, 4, 5, 6].map((p) => {
        const angle = (p / 7) * Math.PI * 2;
        return (
          <mesh
            key={p}
            position={[
              Math.cos(angle) * 0.3,
              0.15,
              Math.sin(angle) * 0.3,
            ]}
            rotation={[0.5, angle, 0]}
          >
            <sphereGeometry args={[0.15, 6, 4]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={hovered ? 2 : 0.4}
              transparent
              opacity={0.9}
            />
          </mesh>
        );
      })}

      {/* Glowing center */}
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.12, 6, 6]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={hovered ? 3 : 0.6}
        />
      </mesh>

      <pointLight
        position={[0, 0.5, 0]}
        intensity={hovered ? 4 : 1}
        color={color}
        distance={6}
      />
    </group>
  );
};

const AudioFlowers = ({ scrollProgress }: AudioFlowersProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const showVoiceMoment = scrollProgress > 0.66 && scrollProgress < 0.82;

  const stopVoiceNotes = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    notifyAudioState(false);
    setPlaying(false);
    setCurrentIndex(0);
  };

  const playVoiceNote = (index: number) => {
    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    audio.src = voiceNotes[index];
    audio.preload = "auto";
    audio.onended = () => {
      if (index < voiceNotes.length - 1) {
        setCurrentIndex(index + 1);
        playVoiceNote(index + 1);
      } else {
        stopVoiceNotes();
      }
    };
    setCurrentIndex(index);
    setPlaying(true);
    notifyAudioState(true);
    audio.play().catch(() => {
      setPlaying(false);
      notifyAudioState(false);
    });
  };

  useEffect(() => () => stopVoiceNotes(), []);

  return (
    <group>
      {audioFlowerPositions.map((pos, i) => (
        <GlowingFlower key={i} position={pos} color={flowerColors[i]} />
      ))}
      {showVoiceMoment && (
        <Html position={[0, 4.8, -262]} center distanceFactor={8} zIndexRange={[30, 0]}>
          <div className="pointer-events-auto flex w-72 flex-col items-center gap-3 rounded-2xl border border-primary/40 bg-background/55 px-6 py-5 text-center shadow-[0_0_40px_hsl(var(--primary)/0.28)] backdrop-blur-md">
            <p className="font-display text-2xl text-foreground">A voice note for you ♡</p>
            <p className="font-body text-base text-muted-foreground">
              {playing ? (currentIndex === 0 ? "How…" : "I love you…") : "Press to hear my heart"}
            </p>
            <button
              type="button"
              onClick={() => (playing ? stopVoiceNotes() : playVoiceNote(0))}
              className="rounded-full bg-primary px-5 py-2 font-display text-sm uppercase tracking-widest text-primary-foreground shadow-[0_0_22px_hsl(var(--primary)/0.35)] transition hover:scale-105"
            >
              {playing ? "Pause" : "Play"}
            </button>
          </div>
        </Html>
      )}
    </group>
  );
};

export default AudioFlowers;

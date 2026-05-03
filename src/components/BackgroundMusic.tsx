import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const MUSIC_SRC = "/audio/mere-rang-mein.mp3";

const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.volume = 0.26;
    audio.preload = "auto";
    audioRef.current = audio;

    audio.play().catch(() => {
      audio.muted = true;
      setMuted(true);
    });

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    audio.volume = videoPlaying ? 0.07 : 0.26;
    if (!muted) audio.play().catch(() => {});
  }, [muted, videoPlaying]);

  useEffect(() => {
    const handleVideoState = (event: Event) => {
      setVideoPlaying(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener("garden-video-playing", handleVideoState);
    return () => window.removeEventListener("garden-video-playing", handleVideoState);
  }, []);

  const toggleMusic = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
      if (!nextMuted) audioRef.current.play().catch(() => {});
    }
  };

  const Icon = muted ? VolumeX : Volume2;

  return (
    <button
      type="button"
      onClick={toggleMusic}
      aria-label={muted ? "Unmute background music" : "Mute background music"}
      className="fixed bottom-5 right-5 z-20 pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-background/45 text-accent shadow-[0_0_28px_hsl(var(--accent)/0.28)] backdrop-blur-md transition hover:scale-105 hover:bg-background/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
};

export default BackgroundMusic;

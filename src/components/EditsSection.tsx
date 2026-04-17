import { useEffect, useMemo, useRef, useState } from "react";

interface EditsSectionProps {
  scrollProgress: number;
}

const videos = [
  { src: "/videos/dekhlo.mp4", title: "Dekhlo" },
  { src: "/videos/dooron.mp4", title: "Dooron" },
  { src: "/videos/espresso.mp4", title: "Espresso" },
  { src: "/videos/jayegi_tu_jahan.mp4", title: "Jayegi Tu Jahan" },
  { src: "/videos/maula_mere_maula.mp4", title: "Maula Mere Maula" },
  { src: "/videos/something_about_u.mp4", title: "Something About U" },
  { src: "/videos/wallet.mp4", title: "Wallet" },
];

// Edits section roughly at scrollProgress 0.36 – 0.48
const START = 0.34;
const END = 0.50;

const EditsSection = ({ scrollProgress }: EditsSectionProps) => {
  const visible = scrollProgress >= START && scrollProgress <= END;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Pause everything when section hidden or another video plays
  useEffect(() => {
    if (!visible) {
      videoRefs.current.forEach((v) => v?.pause());
      setActiveIdx(null);
    }
  }, [visible]);

  const opacity = useMemo(() => {
    if (!visible) return 0;
    const fadeIn = Math.min(1, (scrollProgress - START) / 0.03);
    const fadeOut = Math.min(1, (END - scrollProgress) / 0.03);
    return Math.max(0, Math.min(fadeIn, fadeOut));
  }, [visible, scrollProgress]);

  const handlePlay = (idx: number) => {
    videoRefs.current.forEach((v, i) => {
      if (v && i !== idx) v.pause();
    });
    setActiveIdx(idx);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center pointer-events-none transition-opacity duration-500"
      style={{ opacity }}
    >
      <div className="pointer-events-auto w-full max-w-6xl mx-auto px-6">
        <h2 className="font-display text-2xl md:text-4xl text-center text-primary drop-shadow-lg mb-6">
          🎬 Our Edits 🎬
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-h-[70vh] overflow-y-auto p-2 rounded-2xl bg-background/30 backdrop-blur-md border border-primary/20">
          {videos.map((v, i) => (
            <div
              key={v.src}
              className="group relative rounded-xl overflow-hidden border border-primary/30 shadow-[0_0_30px_hsl(var(--primary)/0.25)] bg-black/40"
            >
              <video
                ref={(el) => (videoRefs.current[i] = el)}
                src={v.src}
                className="w-full h-48 md:h-56 object-cover"
                playsInline
                preload="metadata"
                controls
                onPlay={() => handlePlay(i)}
              />
              <div className="absolute bottom-0 left-0 right-0 px-3 py-2 bg-gradient-to-t from-black/80 to-transparent">
                <p className="font-display text-sm md:text-base text-foreground/95 drop-shadow">
                  {v.title}
                </p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-center text-xs md:text-sm text-foreground/70 mt-3 font-body">
          Tap a video to play • keep scrolling to continue the journey
        </p>
      </div>
    </div>
  );
};

export default EditsSection;

interface HUDOverlayProps {
  scrollProgress: number;
}

const HUDOverlay = ({ scrollProgress }: HUDOverlayProps) => {
  const section = getSection(scrollProgress);

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-muted/20">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Section label */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center">
        {section && (
          <div className="text-center animate-fade-in" key={section.key}>
            <p className="font-display text-lg md:text-2xl text-foreground/90 drop-shadow-lg">
              {section.label}
            </p>
          </div>
        )}
      </div>

      {/* Finale */}
      {scrollProgress > 0.92 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center animate-fade-in">
            <p className="font-display text-4xl md:text-6xl text-primary mb-3 drop-shadow-lg">
              Happy 1st Anniversary
            </p>
            <p className="font-body text-xl md:text-2xl text-foreground/80">
              I love you, Priji ❤️
            </p>
          </div>
        </div>
      )}

      {/* Scroll hint */}
      {scrollProgress < 0.03 && (
        <div className="absolute bottom-16 left-0 right-0 flex justify-center animate-bounce">
          <p className="font-body text-sm text-muted-foreground">
            Scroll to explore our garden ↓
          </p>
        </div>
      )}
    </div>
  );
};

function getSection(p: number) {
  if (p > 0.05 && p < 0.35) return { key: "gallery", label: "✨ Our Beautiful Moments ✨" };
  if (p > 0.36 && p < 0.48) return { key: "edits", label: "🎬 Our Edits 🎬" };
  if (p > 0.50 && p < 0.64) return { key: "letter", label: "💌 A Letter For You 💌" };
  if (p > 0.66 && p < 0.78) return { key: "audio", label: "🎵 Words From My Heart 🎵" };
  return null;
}

export default HUDOverlay;

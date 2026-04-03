interface HUDOverlayProps {
  scrollProgress: number;
}

const HUDOverlay = ({ scrollProgress }: HUDOverlayProps) => {
  const showGalleryLabel = scrollProgress > 0.05 && scrollProgress < 0.35;
  const showLetterLabel = scrollProgress > 0.45 && scrollProgress < 0.7;
  const showAudioLabel = scrollProgress > 0.7 && scrollProgress < 0.85;
  const showFinale = scrollProgress > 0.9;

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-muted/20">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Section labels */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center">
        {showGalleryLabel && (
          <p className="font-display text-lg md:text-2xl text-foreground/80 animate-float-up">
            ✨ Our Beautiful Moments ✨
          </p>
        )}
        {showLetterLabel && (
          <p className="font-display text-lg md:text-2xl text-foreground/80 animate-float-up">
            💌 A Letter For You 💌
          </p>
        )}
        {showAudioLabel && (
          <p className="font-display text-lg md:text-2xl text-foreground/80 animate-float-up">
            🎵 Words From My Heart 🎵
          </p>
        )}
        {showFinale && (
          <div className="text-center animate-float-up">
            <p className="font-display text-3xl md:text-5xl text-primary mb-2">
              Happy 1st Anniversary
            </p>
            <p className="font-body text-xl md:text-2xl text-foreground/70">
              I love you, Priji ❤️
            </p>
          </div>
        )}
      </div>

      {/* Scroll hint */}
      {scrollProgress < 0.05 && (
        <div className="absolute bottom-16 left-0 right-0 flex justify-center animate-bounce">
          <p className="font-body text-sm text-muted-foreground">
            Scroll to explore our garden ↓
          </p>
        </div>
      )}
    </div>
  );
};

export default HUDOverlay;

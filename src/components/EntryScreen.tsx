import { useState, useEffect } from "react";

interface EntryScreenProps {
  onEnter: () => void;
}

const EntryScreen = ({ onEnter }: EntryScreenProps) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(t);
  }, []);

  const handleEnter = () => {
    setExiting(true);
    setTimeout(onEnter, 1200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-1000 ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Ambient particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-primary/20"
            style={{
              width: Math.random() * 4 + 2 + "px",
              height: Math.random() * 4 + 2 + "px",
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              animation: `pulse-glow ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: Math.random() * 3 + "s",
            }}
          />
        ))}
      </div>

      {/* Pulsing Heart */}
      <div
        className={`transition-all duration-1000 ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-50"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="hsl(340, 80%, 65%)"
          className="w-24 h-24 md:w-32 md:h-32 animate-pulse-glow"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>

      {/* Title */}
      <h1
        className={`font-display text-4xl md:text-6xl text-foreground mt-8 mb-4 tracking-wide transition-all duration-1000 delay-500 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        For My <span className="text-primary italic">Priji</span>
      </h1>

      <p
        className={`font-body text-lg md:text-xl text-muted-foreground mb-12 transition-all duration-1000 delay-700 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        A journey through our garden of love
      </p>

      {/* Enter Button */}
      <button
        onClick={handleEnter}
        className={`group relative px-8 py-4 font-display text-lg md:text-xl tracking-widest uppercase transition-all duration-1000 delay-1000 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <span className="relative z-10 text-primary-foreground">
          Enter Our Garden
        </span>
        <div className="absolute inset-0 rounded-full bg-primary/80 group-hover:bg-primary transition-colors duration-300" />
        <div className="absolute inset-0 rounded-full bg-primary/40 animate-ping" style={{ animationDuration: "2s" }} />
      </button>
    </div>
  );
};

export default EntryScreen;

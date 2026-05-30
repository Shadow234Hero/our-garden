import { useState, useEffect, useMemo } from "react";

interface EntryScreenProps {
  onEnter: () => void;
}

const EntryScreen = ({ onEnter }: EntryScreenProps) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 3 + Math.random() * 4,
        delay: Math.random() * 3,
      })),
    [],
  );

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(t);
  }, []);

  const handleEnter = () => {
    if (password !== "0811") {
      setError(true);
      return;
    }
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
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-primary/20"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animation: `pulse-glow ${particle.duration}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`,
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
        className={`font-body text-lg md:text-xl text-muted-foreground mb-8 transition-all duration-1000 delay-700 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        The garden opens only with our little date
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleEnter();
        }}
        className={`flex w-[min(88vw,360px)] flex-col items-center gap-5 transition-all duration-1000 delay-1000 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="relative w-full">
          <input
            value={password}
            onChange={(event) => {
              setPassword(event.target.value.replace(/\D/g, "").slice(0, 4));
              setError(false);
            }}
            inputMode="numeric"
            maxLength={4}
            aria-label="Garden password"
            placeholder="••••"
            className="h-14 w-full rounded-full border border-primary/35 bg-background/45 px-8 text-center font-display text-3xl tracking-[0.45em] text-foreground shadow-[0_0_38px_hsl(var(--primary)/0.22)] backdrop-blur-md outline-none transition focus:border-primary/80 focus:shadow-[0_0_46px_hsl(var(--primary)/0.36)]"
          />
          <div className="pointer-events-none absolute inset-0 rounded-full bg-primary/10" />
        </div>
        {error && (
          <p className="font-body text-base text-primary">
            Try the date that belongs to us ♡
          </p>
        )}
        <button
          type="submit"
          className="group relative px-8 py-4 font-display text-lg tracking-widest uppercase transition-transform duration-300 hover:scale-105"
        >
          <span className="relative z-10 text-primary-foreground">
            Enter Our Garden
          </span>
          <div className="absolute inset-0 rounded-full bg-primary/80 transition-colors duration-300 group-hover:bg-primary" />
          <div className="absolute inset-0 rounded-full bg-primary/40 animate-ping" style={{ animationDuration: "2s" }} />
        </button>
      </form>
    </div>
  );
};

export default EntryScreen;

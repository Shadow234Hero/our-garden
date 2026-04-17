import { useState, useCallback, useEffect } from "react";
import EntryScreen from "@/components/EntryScreen";
import GardenScene from "@/components/garden/GardenScene";
import HUDOverlay from "@/components/HUDOverlay";
import EditsSection from "@/components/EditsSection";

const Index = () => {
  const [entered, setEntered] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    setScrollProgress((prev) => {
      const delta = e.deltaY * 0.0003;
      return Math.max(0, Math.min(1, prev + delta));
    });
  }, []);

  const handleTouch = useCallback(() => {
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const currentY = e.touches[0].clientY;
      const delta = (lastY - currentY) * 0.001;
      lastY = currentY;
      setScrollProgress((prev) => Math.max(0, Math.min(1, prev + delta)));
    };
    return { onTouchStart, onTouchMove };
  }, []);

  useEffect(() => {
    if (!entered) return;

    const { onTouchStart, onTouchMove } = handleTouch();

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [entered, handleWheel, handleTouch]);

  if (!entered) {
    return <EntryScreen onEnter={() => setEntered(true)} />;
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-background">
      <GardenScene scrollProgress={scrollProgress} />
      <EditsSection scrollProgress={scrollProgress} />
      <HUDOverlay scrollProgress={scrollProgress} />
    </div>
  );
};

export default Index;

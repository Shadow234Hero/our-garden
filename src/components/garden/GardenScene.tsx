import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import GardenWorld from "./GardenWorld";

interface GardenSceneProps {
  scrollProgress: number;
  paused?: boolean;
}

const GardenScene = ({ scrollProgress, paused = false }: GardenSceneProps) => {
  return (
    <div className="fixed inset-0">
      <Canvas
        camera={{ fov: 55, near: 0.1, far: 500, position: [0, 3, 10] }}
        dpr={1}
        performance={{ min: 1 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          alpha: false,
        }}
        frameloop={paused ? "demand" : "always"}
      >
        <Suspense fallback={null}>
          <GardenWorld scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,hsl(var(--accent)/0.16),transparent_34%),radial-gradient(circle_at_50%_100%,transparent_48%,hsl(var(--background)/0.34)_100%)]" />
    </div>
  );
};

export default GardenScene;

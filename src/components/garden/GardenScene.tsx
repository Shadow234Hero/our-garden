import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import GardenWorld from "./GardenWorld";

interface GardenSceneProps {
  scrollProgress: number;
}

const GardenScene = ({ scrollProgress }: GardenSceneProps) => {
  return (
    <div className="fixed inset-0">
      <Canvas
        camera={{ fov: 55, near: 0.1, far: 500, position: [0, 3, 10] }}
        dpr={1}
        performance={{ min: 0.5 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          alpha: false,
        }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          <GardenWorld scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GardenScene;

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
        camera={{ fov: 60, near: 0.1, far: 1000, position: [0, 2, 0] }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <GardenWorld scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GardenScene;

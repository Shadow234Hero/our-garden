import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import GardenWorld from "./GardenWorld";

interface GardenSceneProps {
  scrollProgress: number;
}

const GardenScene = ({ scrollProgress }: GardenSceneProps) => {
  return (
    <div className="fixed inset-0">
      <Canvas
        camera={{ fov: 55, near: 0.1, far: 500, position: [0, 3, 10] }}
        dpr={[1, 1.5]}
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
          {/* Post-processing: Bloom gives the heavenly ethereal glow (lighter for 60fps) */}
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.8}
              luminanceThreshold={0.35}
              luminanceSmoothing={0.9}
            />
            <Vignette eskil={false} offset={0.12} darkness={0.35} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GardenScene;

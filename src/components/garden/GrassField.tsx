import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GRASS_COUNT = 4000;

const vertexShader = `
  uniform float uTime;
  attribute float aPhase;
  attribute float aScale;
  varying float vHeight;
  varying float vFade;
  
  void main() {
    vec3 pos = position;
    // Organic sway — different frequencies for a natural look
    float sway = sin(uTime * 1.2 + aPhase) * 0.08 * pos.y;
    sway += sin(uTime * 2.1 + aPhase * 1.7) * 0.04 * pos.y;
    pos.x += sway;
    pos.z += sway * 0.3;
    vHeight = pos.y * aScale;
    
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
    // Distance fade for performance
    vFade = smoothstep(200.0, 80.0, -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying float vHeight;
  varying float vFade;
  
  void main() {
    // Rich multi-tone green
    vec3 base = mix(vec3(0.18, 0.42, 0.12), vec3(0.35, 0.65, 0.18), vHeight * 1.8);
    base = mix(base, vec3(0.5, 0.78, 0.28), smoothstep(0.4, 1.0, vHeight));
    // Slight yellow tips
    base = mix(base, vec3(0.6, 0.75, 0.2), smoothstep(0.7, 1.0, vHeight) * 0.3);
    gl_FragColor = vec4(base, vFade);
  }
`;

interface GrassFieldProps {
  totalLength: number;
}

const GrassField = ({ totalLength }: GrassFieldProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { phases, scales, matrices } = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const phases = new Float32Array(GRASS_COUNT);
    const scales = new Float32Array(GRASS_COUNT);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < GRASS_COUNT; i++) {
      const x = (Math.random() - 0.5) * 100;
      const z = -Math.random() * totalLength;
      const s = 0.3 + Math.random() * 0.7;

      dummy.position.set(x, s * 0.25, z);
      dummy.scale.set(0.03, s * 0.5, 0.03);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
      phases[i] = Math.random() * Math.PI * 2;
      scales[i] = s;
    }
    return { matrices, phases, scales };
  }, [totalLength]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
    if (meshRef.current && !meshRef.current.userData.init) {
      matrices.forEach((m, i) => meshRef.current!.setMatrixAt(i, m));
      meshRef.current.instanceMatrix.needsUpdate = true;
      meshRef.current.userData.init = true;
    }
  });

  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    g.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
    return g;
  }, [phases, scales]);

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, GRASS_COUNT]} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
      />
    </instancedMesh>
  );
};

export default GrassField;

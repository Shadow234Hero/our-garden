import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GRASS_COUNT = 3000;

const vertexShader = `
  uniform float uTime;
  attribute float aPhase;
  attribute float aScale;
  varying float vHeight;
  
  void main() {
    vec3 pos = position;
    float sway = sin(uTime * 1.5 + aPhase) * 0.12 * pos.y;
    pos.x += sway;
    pos.z += sway * 0.5;
    vHeight = pos.y * aScale;
    
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying float vHeight;
  
  void main() {
    vec3 baseColor = mix(vec3(0.2, 0.45, 0.15), vec3(0.4, 0.7, 0.2), vHeight * 1.5);
    baseColor = mix(baseColor, vec3(0.5, 0.8, 0.3), smoothstep(0.3, 0.8, vHeight));
    gl_FragColor = vec4(baseColor, 1.0);
  }
`;

const GrassField = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { matrices, phases, scales } = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const phases = new Float32Array(GRASS_COUNT);
    const scales = new Float32Array(GRASS_COUNT);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < GRASS_COUNT; i++) {
      const x = (Math.random() - 0.5) * 80;
      const z = -Math.random() * 130;
      const s = 0.4 + Math.random() * 0.6;
      
      dummy.position.set(x, s * 0.25, z);
      dummy.scale.set(0.04, s, 0.04);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
      phases[i] = Math.random() * Math.PI * 2;
      scales[i] = s;
    }
    return { matrices, phases, scales };
  }, []);

  // Set instance matrices once
  useMemo(() => {
    if (!meshRef.current) return;
    matrices.forEach((m, i) => meshRef.current!.setMatrixAt(i, m));
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
    // Set matrices on first frame if needed
    if (meshRef.current && !meshRef.current.userData.initialized) {
      matrices.forEach((m, i) => meshRef.current!.setMatrixAt(i, m));
      meshRef.current.instanceMatrix.needsUpdate = true;
      meshRef.current.userData.initialized = true;
    }
  });

  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    g.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
    return g;
  }, [phases, scales]);

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, GRASS_COUNT]}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </instancedMesh>
  );
};

export default GrassField;

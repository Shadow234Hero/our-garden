import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GRASS_COUNT = 3500;

/**
 * Creates a thin triangular grass blade geometry — 
 * much more realistic than box geometry
 */
const createGrassBladeGeometry = () => {
  const geo = new THREE.BufferGeometry();
  // A thin triangle strip: base is wide, tip is narrow and offset
  const vertices = new Float32Array([
    // Triangle 1
    -0.5, 0, 0,    // bottom-left
     0.5, 0, 0,    // bottom-right
     0.15, 1, 0.1, // top-right (slightly offset for curve)
    // Triangle 2
    -0.5, 0, 0,
     0.15, 1, 0.1,
    -0.1, 1, 0.05, // top-left
  ]);
  const normals = new Float32Array([
    0, 0, 1,  0, 0, 1,  0, 0.3, 1,
    0, 0, 1,  0, 0.3, 1,  0, 0.3, 1,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  return geo;
};

const vertexShader = `
  uniform float uTime;
  attribute float aPhase;
  attribute float aScale;
  varying float vHeight;
  varying float vFade;
  
  void main() {
    vec3 pos = position;
    // Organic sway — gentle wind
    float sway = sin(uTime * 1.5 + aPhase) * 0.12 * pos.y;
    sway += sin(uTime * 2.5 + aPhase * 1.6) * 0.05 * pos.y;
    pos.x += sway;
    pos.z += sway * 0.4;
    vHeight = pos.y * aScale;
    
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
    vFade = smoothstep(220.0, 60.0, -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying float vHeight;
  varying float vFade;
  
  void main() {
    // Rich anime-style greens with warm highlights
    vec3 base = mix(vec3(0.15, 0.40, 0.10), vec3(0.30, 0.62, 0.15), vHeight * 1.5);
    // Golden-green tips for sunlit look
    base = mix(base, vec3(0.50, 0.72, 0.20), smoothstep(0.5, 1.0, vHeight));
    // Slight warm yellow at very tips
    base = mix(base, vec3(0.65, 0.78, 0.30), smoothstep(0.8, 1.0, vHeight) * 0.4);
    gl_FragColor = vec4(base, vFade);
    if (gl_FragColor.a < 0.01) discard;
  }
`;

interface GrassFieldProps {
  totalLength: number;
}

const GrassField = ({ totalLength }: GrassFieldProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const bladeGeo = useMemo(() => createGrassBladeGeometry(), []);

  const { phases, scales, matrices } = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const phases = new Float32Array(GRASS_COUNT);
    const scales = new Float32Array(GRASS_COUNT);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < GRASS_COUNT; i++) {
      const x = (Math.random() - 0.5) * 120;
      const z = -Math.random() * totalLength;
      const s = 0.25 + Math.random() * 0.6;

      dummy.position.set(x, 0, z);
      dummy.scale.set(0.06 + Math.random() * 0.04, s * 0.5, 0.04);
      dummy.rotation.set(
        (Math.random() - 0.5) * 0.15,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.1
      );
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
      phases[i] = Math.random() * Math.PI * 2;
      scales[i] = s;
    }
    return { matrices, phases, scales };
  }, [totalLength]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const geo = useMemo(() => {
    const g = bladeGeo.clone();
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    g.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
    return g;
  }, [bladeGeo, phases, scales]);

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

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, GRASS_COUNT]} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
};

export default GrassField;

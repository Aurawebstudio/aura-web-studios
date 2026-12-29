import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { PointerState } from '../../types';
import { detectSoftwareWebGL } from '../../utils/webgl';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AboutCanvasBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec3 aurora(float t) {
    vec3 cyan    = vec3(0.071, 0.867, 0.961);
    vec3 blue    = vec3(0.157, 0.471, 1.000);
    vec3 purple  = vec3(0.463, 0.169, 0.933);
    vec3 magenta = vec3(0.941, 0.165, 0.608);

    float s = fract(t) * 4.0;
    if (s < 1.0) return mix(cyan, blue, smoothstep(0.0, 1.0, s));
    if (s < 2.0) return mix(blue, purple, smoothstep(0.0, 1.0, s - 1.0));
    if (s < 3.0) return mix(purple, magenta, smoothstep(0.0, 1.0, s - 2.0));
    return mix(magenta, cyan, smoothstep(0.0, 1.0, s - 3.0));
  }

  void main() {
    vec3 col = aurora(vUv.x * 1.15 - uTime * 0.08 + uPhase);
    vec3 viewDir = normalize(vViewPos);
    vec3 norm = normalize(gl_FrontFacing ? vNormal : -vNormal);
    float fresnel = pow(1.0 - abs(dot(norm, viewDir)), 2.0);
    float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);

    vec3 finalCol = col * (0.78 + 0.55 * fresnel);
    float alpha = (0.34 + 0.52 * fresnel) * edgeFade;
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

// Curated architectural node positions on two balanced tilted orbits (no random clutter)
const ORBIT_NODES: Array<{ pos: [number, number, number]; color: string; size: number }> = [
  { pos: [1.55, 0.42, 0.25], color: '#12DDF5', size: 0.055 },
  { pos: [0.95, 1.18, -0.45], color: '#2878FF', size: 0.048 },
  { pos: [-0.28, 1.48, 0.52], color: '#12DDF5', size: 0.052 },
  { pos: [-1.35, 0.72, 0.18], color: '#762BEE', size: 0.058 },
  { pos: [-1.42, -0.58, -0.32], color: '#B52BDF', size: 0.05 },
  { pos: [-0.46, -1.36, 0.48], color: '#2878FF', size: 0.052 },
  { pos: [0.88, -1.16, 0.36], color: '#F02A9B', size: 0.054 },
  { pos: [1.46, -0.32, -0.58], color: '#762BEE', size: 0.046 },
  { pos: [0.0, 0.92, -1.15], color: '#12DDF5', size: 0.042 },
  { pos: [0.0, -0.88, 1.18], color: '#B52BDF', size: 0.044 },
];

const ORBIT_CONNECTIONS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  [1, 8],
  [3, 8],
  [7, 8],
  [2, 9],
  [5, 9],
  [6, 9],
];

const AbstractTechScene: React.FC<{
  pointerRef: MutableRefObject<PointerState>;
}> = ({ pointerRef }) => {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const outerShellRef = useRef<THREE.LineSegments>(null);
  const ribbonARef = useRef<THREE.Mesh>(null);
  const ribbonBRef = useRef<THREE.Mesh>(null);

  const {
    coreGeo,
    innerFacetGeo,
    outerWireGeo,
    ringAGeo,
    ringBGeo,
    ribbonAGeo,
    ribbonBGeo,
    networkGeo,
    nodeGeo,
  } = useMemo(() => {
    const cGeo = new THREE.OctahedronGeometry(0.68, 0);
    const iGeo = new THREE.IcosahedronGeometry(0.42, 0);
    const wGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.06, 0));
    const rA = new THREE.TorusGeometry(1.48, 0.008, 8, 96);
    const rB = new THREE.TorusGeometry(1.22, 0.007, 8, 96);

    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, -0.45, 0.25),
      new THREE.Vector3(-0.78, 0.85, 0.82),
      new THREE.Vector3(0.42, 1.05, -0.35),
      new THREE.Vector3(1.52, 0.15, -0.2),
      new THREE.Vector3(0.75, -0.92, 0.65),
    ]);
    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.38, -0.7, -0.25),
      new THREE.Vector3(0.4, -1.05, -0.75),
      new THREE.Vector3(-0.85, -0.38, -0.6),
      new THREE.Vector3(-1.12, 0.72, 0.45),
      new THREE.Vector3(0.25, 1.25, 0.72),
    ]);

    const ribA = new THREE.TubeGeometry(curveA, 72, 0.028, 8, false);
    const ribB = new THREE.TubeGeometry(curveB, 72, 0.022, 8, false);

    // Fine network connecting lines
    const positions: number[] = [];
    const colors: number[] = [];
    const colA = new THREE.Color();
    const colB = new THREE.Color();

    ORBIT_CONNECTIONS.forEach(([i, j]) => {
      const a = ORBIT_NODES[i];
      const b = ORBIT_NODES[j];
      positions.push(...a.pos, ...b.pos);
      colA.set(a.color);
      colB.set(b.color);
      colors.push(colA.r, colA.g, colA.b, colB.r, colB.g, colB.b);
    });

    const net = new THREE.BufferGeometry();
    net.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    net.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    return {
      coreGeo: cGeo,
      innerFacetGeo: iGeo,
      outerWireGeo: wGeo,
      ringAGeo: rA,
      ringBGeo: rB,
      ribbonAGeo: ribA,
      ribbonBGeo: ribB,
      networkGeo: net,
      nodeGeo: new THREE.SphereGeometry(1, 14, 14),
    };
  }, []);

  const {
    coreMat,
    innerFacetMat,
    outerWireMat,
    ringAMat,
    ringBMat,
    ribbonAMat,
    ribbonBMat,
    networkMat,
    nodeMats,
  } = useMemo(() => {
    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#131b38'),
      metalness: 0.25,
      roughness: 0.14,
      transmission: 0.45,
      thickness: 0.8,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      emissive: new THREE.Color('#172554'),
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.88,
    });

    const iMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#12DDF5'),
      emissive: new THREE.Color('#762BEE'),
      emissiveIntensity: 0.9,
      metalness: 0.6,
      roughness: 0.2,
    });

    const wMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#2878FF'),
      transparent: true,
      opacity: 0.58,
    });

    const rAMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#12DDF5'),
      transparent: true,
      opacity: 0.28,
    });

    const rBMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#B52BDF'),
      transparent: true,
      opacity: 0.24,
    });

    const ribAMat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0.0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const ribBMat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0.52 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const nMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
    });

    const nm = ORBIT_NODES.map(
      (n) =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(n.color),
          emissive: new THREE.Color(n.color),
          emissiveIntensity: 1.15,
          roughness: 0.2,
          metalness: 0.3,
        })
    );

    return {
      coreMat: cMat,
      innerFacetMat: iMat,
      outerWireMat: wMat,
      ringAMat: rAMat,
      ringBMat: rBMat,
      ribbonAMat: ribAMat,
      ribbonBMat: ribBMat,
      networkMat: nMat,
      nodeMats: nm,
    };
  }, []);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      innerFacetGeo.dispose();
      outerWireGeo.dispose();
      ringAGeo.dispose();
      ringBGeo.dispose();
      ribbonAGeo.dispose();
      ribbonBGeo.dispose();
      networkGeo.dispose();
      nodeGeo.dispose();
      coreMat.dispose();
      innerFacetMat.dispose();
      outerWireMat.dispose();
      ringAMat.dispose();
      ringBMat.dispose();
      ribbonAMat.dispose();
      ribbonBMat.dispose();
      networkMat.dispose();
      nodeMats.forEach((m) => m.dispose());
    };
  }, [
    coreGeo,
    innerFacetGeo,
    outerWireGeo,
    ringAGeo,
    ringBGeo,
    ribbonAGeo,
    ribbonBGeo,
    networkGeo,
    nodeGeo,
    coreMat,
    innerFacetMat,
    outerWireMat,
    ringAMat,
    ringBMat,
    ribbonAMat,
    ribbonBMat,
    networkMat,
    nodeMats,
  ]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    ribbonAMat.uniforms.uTime.value = t;
    ribbonBMat.uniforms.uTime.value = t;

    if (rootRef.current) {
      const targetRotY = t * 0.14 + px * 0.18;
      const targetRotX = Math.sin(t * 0.25) * 0.08 - py * 0.12;
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        2.6,
        delta
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX,
        2.6,
        delta
      );
      rootRef.current.position.y = Math.sin(t * 0.7) * 0.06;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.22;
      coreRef.current.rotation.z = t * 0.12;
    }

    if (outerShellRef.current) {
      outerShellRef.current.rotation.x = t * 0.1;
    }
  });

  return (
    <group ref={rootRef} scale={0.95}>
      {/* Central Translucent Glass Structure */}
      <group ref={coreRef}>
        <mesh geometry={coreGeo} material={coreMat} />
        <mesh geometry={innerFacetGeo} material={innerFacetMat} />
      </group>

      {/* Geometric Wireframe Cage */}
      <lineSegments ref={outerShellRef} geometry={outerWireGeo} material={outerWireMat} />

      {/* Minimalist Depth Halos */}
      <mesh geometry={ringAGeo} material={ringAMat} rotation={[1.15, 0.35, 0]} />
      <mesh geometry={ringBGeo} material={ringBMat} rotation={[0.7, -0.8, 0.2]} />

      {/* Flowing Neon Light Ribbons */}
      <mesh ref={ribbonARef} geometry={ribbonAGeo} material={ribbonAMat} />
      <mesh ref={ribbonBRef} geometry={ribbonBGeo} material={ribbonBMat} />

      {/* Connected Glowing Network Lines */}
      <lineSegments geometry={networkGeo} material={networkMat} />

      {/* Glowing Architectural Nodes */}
      {ORBIT_NODES.map((node, i) => (
        <mesh
          key={i}
          geometry={nodeGeo}
          material={nodeMats[i]}
          position={node.pos}
          scale={node.size}
        />
      ))}
    </group>
  );
};

const StaticAbstractFallback: React.FC = () => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0A0B18]">
    <div className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-85 animate-aurora-ambient" />
    <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-45" />

    <div className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[320px] sm:w-[320px]">
      <div className="pointer-events-none absolute h-[240px] w-[240px] rounded-full border border-[#12DDF5]/35 animate-aurora-orbit">
        <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#12DDF5] shadow-[0_0_14px_#12DDF5]" />
      </div>
      <div
        className="pointer-events-none absolute h-[180px] w-[280px] rounded-full border border-[#B52BDF]/35 animate-aurora-orbit-reverse"
        style={{ transform: 'rotate(-18deg)' }}
      >
        <span className="absolute -bottom-1 right-8 h-2.5 w-2.5 rounded-full bg-[#F02A9B] shadow-[0_0_14px_#F02A9B]" />
      </div>

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-[220px] w-[220px] animate-aurora-float"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="abPrismGrad" x1="40" y1="30" x2="200" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#12DDF5" />
            <stop offset="40%" stopColor="#2878FF" />
            <stop offset="72%" stopColor="#762BEE" />
            <stop offset="100%" stopColor="#F02A9B" />
          </linearGradient>
        </defs>
        <polygon
          points="120,24 196,68 196,172 120,216 44,172 44,68"
          fill="#101530"
          fillOpacity="0.45"
          stroke="url(#abPrismGrad)"
          strokeWidth="1.6"
        />
        <polygon
          points="120,54 166,120 120,186 74,120"
          fill="#762BEE"
          fillOpacity="0.22"
          stroke="#12DDF5"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        <line x1="120" y1="24" x2="120" y2="216" stroke="#2878FF" strokeOpacity="0.45" />
        <line x1="44" y1="68" x2="196" y2="172" stroke="#B52BDF" strokeOpacity="0.4" />
        <line x1="196" y1="68" x2="44" y2="172" stroke="#12DDF5" strokeOpacity="0.4" />
        <circle cx="120" cy="120" r="10" fill="#12DDF5" fillOpacity="0.85" />
        <circle cx="120" cy="24" r="4" fill="#12DDF5" />
        <circle cx="196" cy="68" r="4" fill="#2878FF" />
        <circle cx="196" cy="172" r="4" fill="#F02A9B" />
        <circle cx="120" cy="216" r="4" fill="#762BEE" />
        <circle cx="44" cy="172" r="4" fill="#B52BDF" />
        <circle cx="44" cy="68" r="4" fill="#12DDF5" />
      </svg>
    </div>
  </div>
);

interface AboutTechVisualProps {
  pointerRef: MutableRefObject<PointerState>;
  webglEnabled: boolean;
}

const AboutTechVisual: React.FC<AboutTechVisualProps> = ({
  pointerRef,
  webglEnabled,
}) => {
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());
  const [contextLost, setContextLost] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasEl) return;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => setContextLost(false);
    canvasEl.addEventListener('webglcontextlost', handleLost);
    canvasEl.addEventListener('webglcontextrestored', handleRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost);
      canvasEl.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, [canvasEl]);

  if (!webglEnabled || contextLost) {
    return <StaticAbstractFallback />;
  }

  return (
    <AboutCanvasBoundary fallback={<StaticAbstractFallback />}>
      <Canvas
        dpr={isSoftwareGl ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 4.9], fov: 40, near: 0.1, far: 30 }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
          gl.setClearColor(0x000000, 0);
          setCanvasEl(gl.domElement);
        }}
        className="h-full w-full"
      >
        <ambientLight intensity={0.45} color="#dbeafe" />
        <directionalLight position={[4, 5, 5]} intensity={1.8} color="#e6f2ff" />
        <pointLight position={[-3.5, 2, 3]} intensity={2.0} color="#12DDF5" distance={12} decay={2} />
        <pointLight position={[3.5, -1.8, 2.5]} intensity={1.9} color="#F02A9B" distance={12} decay={2} />
        <pointLight position={[0, -2.5, -2]} intensity={1.5} color="#762BEE" distance={10} decay={2} />

        <Environment resolution={32} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#12DDF5"
            position={[-4, 2, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#B52BDF"
            position={[4, -1, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 4, 1]}
          />
        </Environment>

        <AbstractTechScene pointerRef={pointerRef} />
      </Canvas>
    </AboutCanvasBoundary>
  );
};

export default AboutTechVisual;

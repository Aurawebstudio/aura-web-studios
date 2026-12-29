import React, { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PointerState } from '../../types';

interface AuraLogo3DProps {
  pointerRef: MutableRefObject<PointerState>;
  scrollProgressRef: MutableRefObject<number>;
  isMobile: boolean;
}

const _up = new THREE.Vector3(0, 1, 0);
const _tangent = new THREE.Vector3();
const _side = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _point = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _fallbackAxis = new THREE.Vector3(0, 0, 1);

/**
 * Builds a true flat, twisted, tapered 3D ribbon BufferGeometry along a CatmullRomCurve3.
 * Preserves smooth vertex normals and (u, v) UVs for flowing shader gradients.
 */
function buildTaperedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  widthSegments: number,
  widthFn: (u: number) => number,
  twistFn: (u: number) => number,
  radialOffset = 0
): THREE.BufferGeometry {
  const cols = widthSegments + 1;
  const rows = segments + 1;
  const positions = new Float32Array(rows * cols * 3);
  const normals = new Float32Array(rows * cols * 3);
  const uvs = new Float32Array(rows * cols * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments;
    curve.getPointAt(u, _point);
    curve.getTangentAt(u, _tangent).normalize();

    // Stable perpendicular frame biased slightly toward screen normal for lush readable width
    _side.crossVectors(_tangent, _fallbackAxis);
    if (_side.lengthSq() < 0.0001) {
      _side.crossVectors(_tangent, _up);
    }
    _side.normalize();
    _normal.crossVectors(_side, _tangent).normalize();

    // Apply graceful organic twist along the curve
    const twist = twistFn(u);
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const sx = _side.x * cosT + _normal.x * sinT;
    const sy = _side.y * cosT + _normal.y * sinT;
    const sz = _side.z * cosT + _normal.z * sinT;

    const nx = _normal.x * cosT - _side.x * sinT;
    const ny = _normal.y * cosT - _side.y * sinT;
    const nz = _normal.z * cosT - _side.z * sinT;

    const halfWidth = widthFn(u) * 0.5;

    for (let j = 0; j <= widthSegments; j += 1) {
      const v = j / widthSegments;
      const w = (v - 0.5) * 2; // -1..+1
      const offsetW = w * halfWidth;
      // Subtle concave ribbon arch across width for richer light catch
      const arch = (1 - w * w) * halfWidth * 0.14 + radialOffset;

      _pos.set(
        _point.x + sx * offsetW + nx * arch,
        _point.y + sy * offsetW + ny * arch,
        _point.z + sz * offsetW + nz * arch
      );

      const idx = i * cols + j;
      positions[idx * 3] = _pos.x;
      positions[idx * 3 + 1] = _pos.y;
      positions[idx * 3 + 2] = _pos.z;

      normals[idx * 3] = nx;
      normals[idx * 3 + 1] = ny;
      normals[idx * 3 + 2] = nz;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < widthSegments; j += 1) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      const d = i * cols + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uWaveAmp;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Anchor bottom-left node (u near 0) and gracefully taper motion at tip
    float envelope = sin(clamp(uv.x, 0.0, 1.0) * 3.14159265);
    float wave = sin(uv.x * 9.0 - uTime * 2.15 + uv.y * 2.4) * uWaveAmp;
    float swayX = cos(uv.x * 5.0 - uTime * 1.45) * (uWaveAmp * 0.45);
    float mouseBend = uPointer.x * 0.06 * envelope + uPointer.y * 0.04 * envelope;

    pos.z += wave * envelope + mouseBend;
    pos.y += swayX * envelope * 0.65;
    pos.x += sin(uv.x * 4.5 + uTime * 1.15) * (uWaveAmp * 0.25) * envelope;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uStreakMode;
  uniform float uReveal;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec3 rainbowPalette(float t) {
    // Official Aura Web Studios Neon Aurora Palette:
    // Electric Cyan (#12DDF5) -> Electric Blue (#2878FF) -> Royal Purple (#762BEE) -> Violet (#B52BDF) -> Magenta (#F02A9B)
    vec3 cyan    = vec3(0.071, 0.867, 0.961);
    vec3 blue    = vec3(0.157, 0.471, 1.000);
    vec3 purple  = vec3(0.463, 0.169, 0.933);
    vec3 violet  = vec3(0.710, 0.169, 0.875);
    vec3 magenta = vec3(0.941, 0.165, 0.608);

    float s = fract(t) * 5.0;
    if (s < 1.0) return mix(cyan, blue, smoothstep(0.0, 1.0, s));
    if (s < 2.0) return mix(blue, purple, smoothstep(0.0, 1.0, s - 1.0));
    if (s < 3.0) return mix(purple, violet, smoothstep(0.0, 1.0, s - 2.0));
    if (s < 4.0) return mix(violet, magenta, smoothstep(0.0, 1.0, s - 3.0));
    return mix(magenta, cyan, smoothstep(0.0, 1.0, s - 4.0));
  }

  void main() {
    float u = vUv.x;
    float v = vUv.y;

    float flowShift = u * 0.95 - uTime * 0.16;
    float crossShift = (v - 0.5) * 0.65;
    vec3 col = rainbowPalette(flowShift + crossShift);

    vec3 edgeCyan = vec3(0.071, 0.867, 0.961);
    vec3 edgePink = vec3(0.941, 0.165, 0.608);
    col = mix(edgeCyan, col, smoothstep(0.0, 0.34, v));
    col = mix(col, edgePink, smoothstep(0.68, 1.0, v) * 0.72);

    // Silk highlight shimmer traveling along ribbon
    float pulse = 0.5 + 0.5 * sin(u * 14.0 - uTime * 3.0);
    float innerRibbon = exp(-pow((v - 0.46) * 5.2, 2.0)) * (0.28 + 0.22 * pulse);
    float cyanRim = exp(-pow(v * 7.5, 2.0)) * 0.68;
    float pinkRim = exp(-pow((1.0 - v) * 8.0, 2.0)) * 0.62;

    // Glossy translucent Fresnel sheen
    vec3 viewDir = normalize(vViewPos);
    vec3 norm = normalize(gl_FrontFacing ? vNormal : -vNormal);
    float ndv = abs(dot(norm, viewDir));
    float fresnel = pow(1.0 - ndv, 2.4);

    vec3 finalCol = col * (0.86 + 0.38 * fresnel);
    finalCol += vec3(0.75, 0.96, 1.0) * innerRibbon * (uStreakMode > 0.5 ? 1.1 : 0.75);
    finalCol += edgeCyan * cyanRim * 0.48;
    finalCol += edgePink * pinkRim * 0.44;

    // Smooth translucent edge & tip fade
    float tipFade = smoothstep(0.0, 0.04, u) * smoothstep(1.0, 0.95, u);
    float edgeFade = smoothstep(0.0, 0.08, v) * smoothstep(1.0, 0.92, v);

    float alphaBase = mix(0.68, 0.96, max(cyanRim, pinkRim));
    if (uStreakMode > 0.5) {
      alphaBase = exp(-pow((v - 0.5) * 3.2, 2.0)) * 0.92;
      finalCol = mix(finalCol, vec3(0.88, 0.98, 1.0), 0.32 * pulse);
    }

    // Phase 2 reveal: traveling light pulse igniting smoothly along the ribbon (u = 0 -> 1)
    float revealMask = smoothstep(uReveal + 0.08, uReveal - 0.14, u);
    float revealActive = smoothstep(0.0, 0.06, uReveal) * smoothstep(1.06, 0.88, uReveal);
    float leadPulse = exp(-pow((u - uReveal) * 13.0, 2.0)) * revealActive;
    finalCol += mix(edgeCyan, vec3(0.92, 0.96, 1.0), 0.45) * leadPulse * (uStreakMode > 0.5 ? 0.65 : 0.42);

    float alpha = uOpacity * revealMask * alphaBase * (0.35 + 0.65 * edgeFade) * (0.28 + 0.72 * tipFade);
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

// Exact constellation coordinates matching the original Aura Web Studios logo image
const NETWORK_NODES: Array<{
  pos: [number, number, number];
  r: number;
  color: string;
}> = [
  { pos: [0.0, 1.48, 0.19], r: 0.072, color: '#6485cf' }, // 0: Apex peak
  { pos: [-1.24, -1.42, 0.19], r: 0.07, color: '#7a5cc8' }, // 1: Bottom-left foot
  { pos: [1.24, -1.42, 0.19], r: 0.07, color: '#2da8cf' }, // 2: Bottom-right foot
  { pos: [-0.18, 0.9, 0.21], r: 0.056, color: '#5b82c7' }, // 3: Upper-left shoulder
  { pos: [0.46, 0.85, 0.2], r: 0.052, color: '#4589cf' }, // 4: Upper-right shoulder
  { pos: [0.27, 0.16, 0.22], r: 0.06, color: '#4396cc' }, // 5: Center-right spine
  { pos: [-0.34, 0.08, 0.2], r: 0.054, color: '#5882c9' }, // 6: Mid-left inner spine
  { pos: [-1.01, -0.46, 0.19], r: 0.064, color: '#646bc2' }, // 7: Lower-left outer wing
  { pos: [0.98, -0.32, 0.21], r: 0.064, color: '#2eb0d6' }, // 8: Lower-right outer wing
  { pos: [0.22, -0.84, 0.2], r: 0.054, color: '#399ec9' }, // 9: Lower-right inner point
  { pos: [0.82, -0.96, 0.22], r: 0.058, color: '#31a6cf' }, // 10: Lower-right mid
];

const NETWORK_EDGES: Array<[number, number]> = [
  [0, 3],
  [0, 4],
  [0, 5],
  [3, 5],
  [3, 6],
  [3, 7],
  [4, 5],
  [5, 8],
  [5, 10],
  [6, 7],
  [7, 1],
  [8, 2],
  [8, 9],
  [8, 10],
  [9, 10],
  [10, 2],
];

export const AuraLogo3D: React.FC<AuraLogo3DProps> = ({
  pointerRef,
  scrollProgressRef,
  isMobile,
}) => {
  const logoGroupRef = useRef<THREE.Group>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const revealTimeRef = useRef(0);
  const phaseOneSettledRef = useRef(false);
  const revealCompleteRef = useRef(false);

  // Build extruded dimensional capital letter "A" matching original silhouette (no crossbar)
  const { letterAGeo, letterEdgesGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.24, -1.42);
    shape.lineTo(-0.62, -1.42);
    shape.lineTo(0.0, 0.34);
    shape.lineTo(0.62, -1.42);
    shape.lineTo(1.24, -1.42);
    shape.lineTo(0.0, 1.48);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.022,
      bevelSegments: 4,
      curveSegments: 12,
    });
    geo.translate(0, 0, -0.11);
    geo.computeVertexNormals();

    const edges = new THREE.EdgesGeometry(geo, 22);
    return { letterAGeo: geo, letterEdgesGeo: edges };
  }, []);

  // Build front and subtle rear network connecting line geometry
  const { linesFrontGeo, linesBackGeo } = useMemo(() => {
    const buildLines = (zOffset: number) => {
      const positions: number[] = [];
      const colors: number[] = [];
      const cA = new THREE.Color();
      const cB = new THREE.Color();

      NETWORK_EDGES.forEach(([i, j]) => {
        const a = NETWORK_NODES[i];
        const b = NETWORK_NODES[j];
        positions.push(a.pos[0], a.pos[1], a.pos[2] + zOffset);
        positions.push(b.pos[0], b.pos[1], b.pos[2] + zOffset);
        cA.set(a.color);
        cB.set(b.color);
        colors.push(cA.r, cA.g, cA.b, cB.r, cB.g, cB.b);
      });

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      return g;
    };

    return {
      linesFrontGeo: buildLines(0),
      linesBackGeo: buildLines(-0.38),
    };
  }, []);

  // Build main continuous rainbow ribbon + delicate silk edge & core highlight strands
  const { mainRibbonGeo, upperSilkGeo, coreSilkGeo } = useMemo(() => {
    const segs = isMobile ? 96 : 168;
    const widthSegs = isMobile ? 8 : 14;

    const mainCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.24, -1.42, 0.25),
        new THREE.Vector3(-0.9, -0.84, 0.34),
        new THREE.Vector3(-0.34, -0.34, 0.44),
        new THREE.Vector3(0.46, -0.1, 0.45),
        new THREE.Vector3(1.12, 0.16, 0.31),
        new THREE.Vector3(1.15, 0.64, -0.2),
        new THREE.Vector3(0.56, 0.96, -0.45),
        new THREE.Vector3(-0.36, 0.88, -0.38),
        new THREE.Vector3(-1.02, 0.44, -0.02),
        new THREE.Vector3(-0.94, 0.15, 0.34),
        new THREE.Vector3(-0.46, 0.27, 0.44),
        new THREE.Vector3(0.08, 0.78, 0.36),
      ],
      false,
      'centripetal',
      0.5
    );

    const upperSilkCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.18, -1.34, 0.28),
        new THREE.Vector3(-0.78, -0.68, 0.38),
        new THREE.Vector3(-0.18, -0.14, 0.49),
        new THREE.Vector3(0.62, 0.08, 0.48),
        new THREE.Vector3(1.22, 0.34, 0.28),
        new THREE.Vector3(1.06, 0.86, -0.24),
        new THREE.Vector3(0.42, 1.06, -0.46),
        new THREE.Vector3(-0.52, 0.92, -0.34),
        new THREE.Vector3(-1.12, 0.38, 0.04),
        new THREE.Vector3(-0.88, 0.06, 0.38),
        new THREE.Vector3(-0.34, 0.38, 0.48),
        new THREE.Vector3(0.14, 0.88, 0.36),
      ],
      false,
      'centripetal',
      0.5
    );

    const coreSilkCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.24, -1.42, 0.27),
        new THREE.Vector3(-0.88, -0.82, 0.37),
        new THREE.Vector3(-0.28, -0.3, 0.47),
        new THREE.Vector3(0.5, -0.06, 0.48),
        new THREE.Vector3(1.16, 0.19, 0.33),
        new THREE.Vector3(1.12, 0.66, -0.18),
        new THREE.Vector3(0.52, 0.98, -0.43),
        new THREE.Vector3(-0.38, 0.88, -0.36),
        new THREE.Vector3(-1.0, 0.42, 0.02),
        new THREE.Vector3(-0.92, 0.16, 0.38),
        new THREE.Vector3(-0.42, 0.3, 0.48),
        new THREE.Vector3(0.08, 0.8, 0.38),
      ],
      false,
      'centripetal',
      0.5
    );

    const mainGeo = buildTaperedRibbonGeometry(
      mainCurve,
      segs,
      widthSegs,
      (u) => {
        // Pointed at bottom-left node (u=0), lush wide sweep across center (u~0.25-0.42),
        // graceful ribbon through rear wrap, slender curl, razor-sharp upper tip (u=1)
        const env = Math.pow(Math.sin(u * Math.PI), 0.72);
        const belly = 0.22 * Math.exp(-Math.pow((u - 0.32) * 4.2, 2));
        const curl = 0.1 * Math.exp(-Math.pow((u - 0.78) * 5.0, 2));
        return Math.max(0.012, 0.03 + env * 0.32 + belly + curl);
      },
      (u) => Math.sin(u * Math.PI * 2.2) * 0.62 - 0.22 + u * 0.45
    );

    const upperGeo = buildTaperedRibbonGeometry(
      upperSilkCurve,
      segs,
      6,
      (u) => Math.max(0.006, Math.sin(u * Math.PI) * 0.095),
      (u) => Math.sin(u * Math.PI * 2.6 + 0.5) * 0.7,
      0.01
    );

    const coreGeo = buildTaperedRibbonGeometry(
      coreSilkCurve,
      segs,
      6,
      (u) => Math.max(0.005, Math.pow(Math.sin(u * Math.PI), 0.85) * 0.075),
      (u) => Math.sin(u * Math.PI * 2.0 - 0.3) * 0.5,
      0.02
    );

    return {
      mainRibbonGeo: mainGeo,
      upperSilkGeo: upperGeo,
      coreSilkGeo: coreGeo,
    };
  }, [isMobile]);

  // Materials
  const { letterAMat, letterEdgeMat, lineFrontMat, lineBackMat, mainRibbonMat, upperSilkMat, coreSilkMat } =
    useMemo(() => {
      const aMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#101c3a'),
        metalness: 0.76,
        roughness: 0.26,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
        emissive: new THREE.Color('#0c1b44'),
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color('#4aa3ff'),
        transparent: true,
        opacity: 0,
      });

      const lFrontMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
      });

      const lBackMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
      });

      const rMainMat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uWaveAmp: { value: 0.075 },
          uOpacity: { value: 0 },
          uStreakMode: { value: 0.0 },
          uReveal: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const rUpperMat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 1.2 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uWaveAmp: { value: 0.09 },
          uOpacity: { value: 0 },
          uStreakMode: { value: 1.0 },
          uReveal: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

      const rCoreMat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 2.4 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uWaveAmp: { value: 0.068 },
          uOpacity: { value: 0 },
          uStreakMode: { value: 1.0 },
          uReveal: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

      return {
        letterAMat: aMat,
        letterEdgeMat: edgeMat,
        lineFrontMat: lFrontMat,
        lineBackMat: lBackMat,
        mainRibbonMat: rMainMat,
        upperSilkMat: rUpperMat,
        coreSilkMat: rCoreMat,
      };
    }, []);

  // Shared geometries for nodes
  const { nodeGeo, nodeHaloGeo } = useMemo(() => {
    return {
      nodeGeo: new THREE.SphereGeometry(1, 18, 18),
      nodeHaloGeo: new THREE.SphereGeometry(1.85, 16, 16),
    };
  }, []);

  const nodeMats = useMemo(() => {
    return NETWORK_NODES.map((n) => ({
      solid: new THREE.MeshStandardMaterial({
        color: new THREE.Color(n.color),
        emissive: new THREE.Color(n.color),
        emissiveIntensity: 0,
        metalness: 0.35,
        roughness: 0.25,
        transparent: true,
        opacity: 0,
      }),
      halo: new THREE.MeshBasicMaterial({
        color: new THREE.Color(n.color),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    }));
  }, []);

  // Full WebGL resource disposal on unmount
  useEffect(() => {
    return () => {
      letterAGeo.dispose();
      letterEdgesGeo.dispose();
      linesFrontGeo.dispose();
      linesBackGeo.dispose();
      mainRibbonGeo.dispose();
      upperSilkGeo.dispose();
      coreSilkGeo.dispose();
      nodeGeo.dispose();
      nodeHaloGeo.dispose();
      letterAMat.dispose();
      letterEdgeMat.dispose();
      lineFrontMat.dispose();
      lineBackMat.dispose();
      mainRibbonMat.dispose();
      upperSilkMat.dispose();
      coreSilkMat.dispose();
      nodeMats.forEach((m) => {
        m.solid.dispose();
        m.halo.dispose();
      });
    };
  }, [
    letterAGeo,
    letterEdgesGeo,
    linesFrontGeo,
    linesBackGeo,
    mainRibbonGeo,
    upperSilkGeo,
    coreSilkGeo,
    nodeGeo,
    nodeHaloGeo,
    letterAMat,
    letterEdgeMat,
    lineFrontMat,
    lineBackMat,
    mainRibbonMat,
    upperSilkMat,
    coreSilkMat,
    nodeMats,
  ]);

  const baseScale = isMobile ? 0.9 : 1.04;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const dx = pointerRef.current.dragX;
    const dy = pointerRef.current.dragY;
    const scrollP = scrollProgressRef.current;

    // Advance one-shot reveal clock (never resets on re-renders)
    revealTimeRef.current += delta;
    const pace = isMobile ? 1.12 : 1.0;
    const rt = revealTimeRef.current * pace;

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    // Phase 1: Emergence (0.0s -> 0.9s) — subtle opacity, scale, and vertical lift
    const p1 = THREE.MathUtils.clamp(rt / 0.9, 0, 1);
    const e1 = easeOutCubic(p1);

    if (!phaseOneSettledRef.current) {
      letterAMat.opacity = e1;
      letterEdgeMat.opacity = 0.44 * e1;
      lineBackMat.opacity = 0.24 * e1;
      if (p1 >= 1) {
        letterAMat.opacity = 1;
        letterAMat.depthWrite = true;
        letterAMat.transparent = false;
        letterAMat.needsUpdate = true;
        letterEdgeMat.opacity = 0.44;
        lineBackMat.opacity = 0.24;
        phaseOneSettledRef.current = true;
      }
    }

    // Phase 2: Light Activation (0.55s -> 1.75s) — traveling ribbon light & node wave
    const pRibbon = THREE.MathUtils.clamp((rt - 0.55) / 1.2, 0, 1);
    const eRibbon = easeInOutCubic(pRibbon);
    const ribbonFadeIn = THREE.MathUtils.clamp((rt - 0.45) / 0.45, 0, 1);
    const ribbonRevealVal = pRibbon >= 1 ? 1.15 : eRibbon;

    if (!revealCompleteRef.current) {
      lineFrontMat.opacity = 0.82 * easeOutCubic(THREE.MathUtils.clamp((rt - 0.48) / 0.72, 0, 1));
      mainRibbonMat.uniforms.uOpacity.value = 0.92 * ribbonFadeIn;
      upperSilkMat.uniforms.uOpacity.value = 0.72 * ribbonFadeIn;
      coreSilkMat.uniforms.uOpacity.value = 0.8 * ribbonFadeIn;
      mainRibbonMat.uniforms.uReveal.value = ribbonRevealVal;
      upperSilkMat.uniforms.uReveal.value = Math.max(0, ribbonRevealVal - 0.03);
      coreSilkMat.uniforms.uReveal.value = Math.max(0, ribbonRevealVal - 0.015);

      const nodeCount = NETWORK_NODES.length;
      nodeMats.forEach((m, idx) => {
        const start = 0.5 + (idx / nodeCount) * 0.78;
        const np = THREE.MathUtils.clamp((rt - start) / 0.42, 0, 1);
        const ne = easeOutCubic(np);
        // Soft crest peak during activation settling back to calm idle intensity
        const peak = Math.sin(np * Math.PI) * 0.28;
        m.solid.opacity = ne;
        m.solid.emissiveIntensity = 0.72 * ne + peak;
        m.halo.opacity = 0.16 * ne + peak * 0.22;
      });

      if (rt >= 2.35) {
        lineFrontMat.opacity = 0.82;
        mainRibbonMat.uniforms.uOpacity.value = 0.92;
        upperSilkMat.uniforms.uOpacity.value = 0.72;
        coreSilkMat.uniforms.uOpacity.value = 0.8;
        mainRibbonMat.uniforms.uReveal.value = 1.15;
        upperSilkMat.uniforms.uReveal.value = 1.15;
        coreSilkMat.uniforms.uReveal.value = 1.15;
        nodeMats.forEach((m) => {
          m.solid.opacity = 1;
          m.solid.emissiveIntensity = 0.72;
          m.halo.opacity = 0.16;
        });
        revealCompleteRef.current = true;
      }
    }

    // Phase 3: Controlled Orbital Settle (0.95s -> 2.35s) blending cleanly into Phase 5 Idle
    const orbitWindow =
      THREE.MathUtils.clamp((rt - 0.55) / 0.65, 0, 1) *
      (1 - easeInOutCubic(THREE.MathUtils.clamp((rt - 1.15) / 1.2, 0, 1)));
    const parallaxScale = isMobile ? 0.6 : 1.0;

    // Update ribbon shader uniforms for continuous seamless flowing motion
    mainRibbonMat.uniforms.uTime.value = t;
    mainRibbonMat.uniforms.uPointer.value.set(px * parallaxScale, py * parallaxScale);
    upperSilkMat.uniforms.uTime.value = t * 1.08 + 0.9;
    upperSilkMat.uniforms.uPointer.value.set(px * parallaxScale, py * parallaxScale);
    coreSilkMat.uniforms.uTime.value = t * 1.15 + 1.8;
    coreSilkMat.uniforms.uPointer.value.set(px * parallaxScale, py * parallaxScale);

    // Gentle floating, emergence settle, & responsive 3D rotation (preserves recognizable A)
    if (logoGroupRef.current) {
      const emergeScale = baseScale * (0.93 + 0.07 * e1);
      logoGroupRef.current.scale.setScalar(emergeScale);

      const introYaw = -0.22 * (1 - easeOutCubic(THREE.MathUtils.clamp(rt / 1.75, 0, 1)));
      const introLift = -0.14 * (1 - e1);
      const targetRotY = px * 0.24 * parallaxScale + dx + Math.sin(t * 0.45) * 0.14 + introYaw;
      const targetRotX = -py * 0.14 * parallaxScale + dy + Math.cos(t * 0.35) * 0.05;
      const targetY = Math.sin(t * 0.85) * 0.085 - scrollP * 0.45 + introLift;

      logoGroupRef.current.rotation.y = THREE.MathUtils.damp(
        logoGroupRef.current.rotation.y,
        targetRotY,
        4.0,
        delta
      );
      logoGroupRef.current.rotation.x = THREE.MathUtils.damp(
        logoGroupRef.current.rotation.x,
        targetRotX,
        4.0,
        delta
      );
      logoGroupRef.current.position.y = THREE.MathUtils.damp(
        logoGroupRef.current.position.y,
        targetY,
        4.0,
        delta
      );
    }

    // Controlled orbital ribbon sweep -> subtle independent idle breathing
    if (ribbonGroupRef.current) {
      const orbitZ = Math.sin(rt * 1.3) * 0.042 * orbitWindow;
      const orbitY = Math.sin(rt * 1.1) * 0.13 * orbitWindow;
      ribbonGroupRef.current.rotation.z = Math.sin(t * 0.65) * 0.025 + orbitZ;
      ribbonGroupRef.current.rotation.y = THREE.MathUtils.damp(
        ribbonGroupRef.current.rotation.y,
        px * 0.08 * parallaxScale + Math.sin(t * 0.5) * 0.04 + orbitY,
        4.2,
        delta
      );
    }
  });

  const scale = baseScale;

  return (
    <group ref={logoGroupRef} scale={scale} position={[0, 0, 0]}>
      {/* 1. Dimensional Extruded Capital Letter A (exact original silhouette, no wordmark) */}
      <mesh geometry={letterAGeo} material={letterAMat} />
      <lineSegments geometry={letterEdgesGeo} material={letterEdgeMat} />

      {/* 2. Original Blue Network Connecting Lines (front crisp + subtle depth parallax layer) */}
      <lineSegments geometry={linesFrontGeo} material={lineFrontMat} />
      <lineSegments geometry={linesBackGeo} material={lineBackMat} />

      {/* 3. Original Blue Network Nodes with soft optical glow */}
      {NETWORK_NODES.map((node, index) => (
        <group key={index} position={node.pos}>
          <mesh
            geometry={nodeGeo}
            material={nodeMats[index].solid}
            scale={node.r}
          />
          <mesh
            geometry={nodeHaloGeo}
            material={nodeMats[index].halo}
            scale={node.r}
          />
        </group>
      ))}

      {/* 4. Signature Flowing Multicolored Rainbow Ribbon wrapping around the A */}
      <group ref={ribbonGroupRef}>
        <mesh geometry={mainRibbonGeo} material={mainRibbonMat} renderOrder={2} />
        <mesh geometry={upperSilkGeo} material={upperSilkMat} renderOrder={3} />
        <mesh geometry={coreSilkGeo} material={coreSilkMat} renderOrder={4} />
      </group>
    </group>
  );
};

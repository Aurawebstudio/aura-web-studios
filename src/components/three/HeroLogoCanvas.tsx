import React, { Component, useEffect, useState } from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { PointerState } from '../../types';
import { detectSoftwareWebGL } from '../../utils/webgl';
import { AuraLogo3D } from './AuraLogo3D';

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface HeroLogoCanvasProps {
  pointerRef: MutableRefObject<PointerState>;
  scrollProgressRef: MutableRefObject<number>;
  onWebGLFailure?: () => void;
}

const HeroLogoCanvas: React.FC<HeroLogoCanvasProps> = ({
  pointerRef,
  scrollProgressRef,
  onWebGLFailure,
}) => {
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [contextLost, setContextLost] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!canvasEl) return;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      onWebGLFailure?.();
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleLost);
    canvasEl.addEventListener('webglcontextrestored', handleRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost);
      canvasEl.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, [canvasEl, onWebGLFailure]);

  if (contextLost) return null;

  return (
    <CanvasErrorBoundary onError={onWebGLFailure}>
      <Canvas
        dpr={isSoftwareGl ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0.05, 5.4], fov: 40, near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
          gl.setClearColor(0x000000, 0);
          setCanvasEl(gl.domElement);
        }}
        className="h-full w-full"
      >
        {/* Clean calibrated studio lighting with subtle blue & magenta rim accents */}
        <hemisphereLight args={['#a8d0ff', '#161124', 0.85]} />
        <directionalLight position={[4, 6, 6]} intensity={2.1} color="#e6f2ff" />
        <directionalLight position={[-5, 2, 4]} intensity={1.35} color="#7dd3fc" />
        <pointLight position={[3, -1, 3.5]} intensity={1.6} color="#F02A9B" distance={12} decay={2} />
        <pointLight position={[-3, 1.8, -2]} intensity={1.4} color="#12DDF5" distance={10} decay={2} />

        {/* Zero-dependency procedural studio reflections for crisp metallic A bevels */}
        <Environment resolution={64} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#dbeafe"
            position={[0, 4, 4]}
            scale={[8, 3, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#12DDF5"
            position={[-5, 1, 1]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#762BEE"
            position={[5, 0, -2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
        </Environment>

        <AuraLogo3D
          pointerRef={pointerRef}
          scrollProgressRef={scrollProgressRef}
          isMobile={isMobile}
        />
      </Canvas>
    </CanvasErrorBoundary>
  );
};

export default HeroLogoCanvas;

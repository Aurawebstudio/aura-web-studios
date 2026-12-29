import React, { Suspense, lazy, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { PointerState } from '../../types';
import { MagneticButton } from '../ui/MagneticButton';

const HeroLogoCanvas = lazy(() => import('../three/HeroLogoCanvas'));

interface HeroSectionProps {
  pointerRef: MutableRefObject<PointerState>;
  scrollProgressRef: MutableRefObject<number>;
  webglEnabled: boolean;
  onWebGLFailure: () => void;
  onExplore: () => void;
  onStartProject: () => void;
}

const FALLBACK_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-26_at_8.31.51_PM_14e20dd8.jpeg';

export const HeroSection: React.FC<HeroSectionProps> = ({
  pointerRef,
  scrollProgressRef,
  webglEnabled,
  onWebGLFailure,
  onExplore,
  onStartProject,
}) => {
  const dragState = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragState.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = (e.clientX - dragState.current.lastX) * 0.008;
    const dy = (e.clientY - dragState.current.lastY) * 0.006;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    pointerRef.current.dragX = Math.max(
      -0.75,
      Math.min(0.75, pointerRef.current.dragX + dx)
    );
    pointerRef.current.dragY = Math.max(
      -0.45,
      Math.min(0.45, pointerRef.current.dragY + dy)
    );
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#080810] pb-16 pt-24"
    >
      {/* Subtle Architectural Grid & Ambient Aurora Glow */}
      <div className="bg-architectural-grid pointer-events-none absolute inset-0 z-0 opacity-35" />
      <div className="bg-ambient-blue-purple pointer-events-none absolute inset-0 z-0 opacity-75 animate-aurora-ambient" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column: Semantic Headline, Copy, and Neon Aurora Buttons */}
        <div className="order-2 lg:order-1 lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase"
          >
            Aura Web Studios
          </motion.p>

          <h1
            style={{ textWrap: 'balance' }}
            className="mt-5 font-display text-[clamp(2.15rem,4.3vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.032em] text-white"
          >
            <span className="flex flex-wrap gap-x-[0.26em]">
              {['WE', "DON'T", 'JUST', 'CREATE.'].map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.68,
                    delay: 0.14 + idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {word}{' '}
                </motion.span>
              ))}
            </span>
            <span className="mt-1 flex flex-wrap gap-x-[0.26em]">
              {[
                { word: 'WE', cls: 'text-[#12DDF5]' },
                {
                  word: 'ENGINEER',
                  cls: 'bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] bg-clip-text text-transparent',
                },
                {
                  word: "WHAT'S",
                  cls: 'bg-gradient-to-r from-[#762BEE] to-[#B52BDF] bg-clip-text text-transparent',
                },
                {
                  word: 'NEXT.',
                  cls: 'bg-gradient-to-r from-[#B52BDF] to-[#F02A9B] bg-clip-text text-transparent',
                },
              ].map((item, idx) => (
                <motion.span
                  key={item.word}
                  initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.72,
                    delay: 0.42 + idx * 0.09,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`inline-block ${item.cls}`}
                >
                  {item.word}{' '}
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#B8B8C8] sm:text-lg"
          >
            We combine creativity, artificial intelligence and technology to build
            extraordinary digital experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.84, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton variant="primary" onClick={onExplore}>
              <span>Explore Our Work</span>
              <ArrowDown className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton variant="secondary" onClick={onStartProject}>
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-4 w-4 text-[#12DDF5]" />
            </MagneticButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.94 }}
            className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5 font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase"
          >
            <span>AI Websites</span>
            <span aria-hidden="true" className="text-[#12DDF5]/60">·</span>
            <span>Creative Campaigns</span>
            <span aria-hidden="true" className="text-[#762BEE]/75">·</span>
            <span>Intelligent Automation</span>
          </motion.div>
        </div>

        {/* Right Column: Dedicated Isolated Container for Signature 3D Logo */}
        <div className="relative order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
          <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[540px]">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 0.8, scale: 1 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="bg-radial-aurora pointer-events-none absolute -inset-6 rounded-full blur-2xl"
            />

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label="Interactive 3D Aura Web Studios A symbol with animated rainbow ribbon"
              className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
            >
              {webglEnabled ? (
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <img
                        src={FALLBACK_LOGO_SRC}
                        alt="Aura Web Studios signature symbol"
                        referrerPolicy="no-referrer"
                        className="h-[88%] w-[88%] object-cover object-[50%_40%] [mask-image:linear-gradient(to_bottom,black_84%,transparent_98%)]"
                      />
                    </div>
                  }
                >
                  <HeroLogoCanvas
                    pointerRef={pointerRef}
                    scrollProgressRef={scrollProgressRef}
                    onWebGLFailure={onWebGLFailure}
                  />
                </Suspense>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-[#080810]"
                >
                  <img
                    src={FALLBACK_LOGO_SRC}
                    alt="Aura Web Studios signature symbol"
                    referrerPolicy="no-referrer"
                    className="h-full w-full scale-[1.08] object-cover object-[50%_38%] [mask-image:linear-gradient(to_bottom,black_82%,transparent_96%)]"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
      >
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#B8B8C8]/70 uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="h-6 w-px bg-gradient-to-b from-[#12DDF5] via-[#762BEE] to-transparent"
        />
      </motion.div>
    </section>
  );
};

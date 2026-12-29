import React, { Suspense, lazy } from 'react';
import type { MutableRefObject } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Cpu, Layers, Sparkles } from 'lucide-react';
import type { PointerState } from '../../types';

const AboutTechVisual = lazy(() => import('../three/AboutTechVisual'));

interface AboutSectionProps {
  pointerRef: MutableRefObject<PointerState>;
  webglEnabled: boolean;
}

const CORE_SERVICES_LIST = [
  { label: 'AI-Powered Website Development', accent: '#12DDF5' },
  { label: 'Mobile Application Development', accent: '#2878FF' },
  { label: 'AI UGC Video Advertisements', accent: '#F02A9B' },
  { label: 'AI Automation', accent: '#12DDF5' },
  { label: 'AI Agents', accent: '#762BEE' },
  { label: 'Digital Experiences', accent: '#B52BDF' },
];

const APPROACH_STAGES = [
  {
    step: '01',
    title: 'DISCOVER',
    description: 'Understand the vision and challenges.',
    icon: Compass,
    accent: '#12DDF5',
  },
  {
    step: '02',
    title: 'STRATEGIZE',
    description: 'Build a clear and intelligent direction.',
    icon: Layers,
    accent: '#2878FF',
  },
  {
    step: '03',
    title: 'CREATE',
    description: 'Transform ideas into digital solutions.',
    icon: Cpu,
    accent: '#762BEE',
  },
  {
    step: '04',
    title: 'INNOVATE',
    description: 'Continuously improve and move forward.',
    icon: Sparkles,
    accent: '#F02A9B',
  },
];

const revealEase = [0.22, 1, 0.36, 1] as const;

export const AboutSection: React.FC<AboutSectionProps> = ({
  pointerRef,
  webglEnabled,
}) => {
  return (
    <section
      id="about"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#0D0D18] py-24 sm:py-32"
    >
      {/* Subtle Blue & Purple Ambient Lighting with Slow Drift */}
      <div
        aria-hidden="true"
        className="bg-ambient-blue-purple pointer-events-none absolute inset-0 animate-aurora-ambient"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Abstract 3D Technology Visual + Heading & 01. Who We Are */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: New Abstract 3D Technology Visual (Zero Aura Logo) */}
          <motion.div
            initial={{ opacity: 1, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, ease: revealEase }}
            className="relative order-2 lg:order-1 lg:col-span-5"
          >
            <div className="aurora-hairline relative overflow-hidden rounded-2xl bg-[#080810] shadow-[0_28px_70px_-20px_rgba(40,120,255,0.28)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#12DDF5]/70 to-transparent"
              />
              <div className="relative aspect-square w-full overflow-hidden">
                <div
                  aria-hidden="true"
                  className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-55 blur-xl"
                />
                <div
                  aria-label="Abstract 3D technology visual representing innovation, artificial intelligence, and digital creativity"
                  className="relative z-10 h-full w-full"
                >
                  <Suspense
                    fallback={
                      <div className="flex h-full w-full items-center justify-center bg-[#080810]">
                        <div className="h-24 w-24 rounded-full border border-[#12DDF5]/35 bg-[#12DDF5]/10 blur-sm animate-pulse" />
                      </div>
                    }
                  >
                    <AboutTechVisual
                      pointerRef={pointerRef}
                      webglEnabled={webglEnabled}
                    />
                  </Suspense>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Section Title + 01. Who We Are + 02. What We Do */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <motion.p
              initial={{ opacity: 1, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.55, ease: revealEase }}
              className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase"
            >
              About Aura Web Studios
            </motion.p>

            <motion.h2
              initial={{ opacity: 1, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.65, delay: 0.06, ease: revealEase }}
              style={{ textWrap: 'balance' }}
              className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.028em] text-white"
            >
              INTELLIGENCE, DESIGN &amp;{' '}
              <span className="text-aurora-gradient">MOTION.</span>
            </motion.h2>

            {/* 01. WHO WE ARE */}
            <motion.div
              initial={{ opacity: 1, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, delay: 0.1, ease: revealEase }}
              className="aurora-hairline mt-8 rounded-2xl bg-[#11111F]/90 p-6 transition-all duration-300 hover:border-[#12DDF5]/45 hover:shadow-[0_18px_48px_-22px_rgba(18,221,245,0.25)] sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#12DDF5]">
                  01
                </span>
                <h3 className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
                  WHO WE ARE
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#B8B8C8] sm:text-base">
                Aura Web Studios is a digital innovation studio focused on creating
                intelligent, modern, and meaningful digital experiences. We combine
                creativity, technology, and artificial intelligence to help brands move
                forward.
              </p>
            </motion.div>

            {/* 02. WHAT WE DO */}
            <motion.div
              initial={{ opacity: 1, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, delay: 0.16, ease: revealEase }}
              className="aurora-hairline mt-5 rounded-2xl bg-[#11111F]/90 p-6 transition-all duration-300 hover:border-[#2878FF]/45 hover:shadow-[0_18px_48px_-22px_rgba(40,120,255,0.25)] sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#2878FF]">
                  02
                </span>
                <h3 className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
                  WHAT WE DO
                </h3>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CORE_SERVICES_LIST.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#0D0D18]/85 px-4 py-3 text-sm text-white/90 transition-colors duration-250 hover:border-white/20"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: item.accent,
                        boxShadow: `0 0 10px ${item.accent}`,
                      }}
                    />
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Middle Row: 03. OUR MISSION & 04. OUR VISION */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 1, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, delay: 0.06, ease: revealEase }}
            className="aurora-hairline group relative overflow-hidden rounded-2xl bg-[#11111F] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#762BEE]/55 hover:shadow-[0_20px_52px_-22px_rgba(118,43,238,0.3)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#12DDF5]/60 via-[#2878FF]/60 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#762BEE]">
                03
              </span>
              <h3 className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
                OUR MISSION
              </h3>
            </div>
            <p className="mt-4 text-base leading-relaxed text-[#B8B8C8]">
              To empower businesses with intelligent digital solutions that simplify
              complexity, accelerate growth, and create meaningful impact.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 1, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, delay: 0.14, ease: revealEase }}
            className="aurora-hairline group relative overflow-hidden rounded-2xl bg-[#11111F] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#F02A9B]/55 hover:shadow-[0_20px_52px_-22px_rgba(240,42,155,0.28)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#B52BDF]/60 via-[#F02A9B]/60 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#F02A9B]">
                04
              </span>
              <h3 className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
                OUR VISION
              </h3>
            </div>
            <p className="mt-4 text-base leading-relaxed text-[#B8B8C8]">
              To shape the future of digital innovation by building experiences where
              creativity, technology, and intelligence work together.
            </p>
          </motion.div>
        </div>

        {/* 05. OUR APPROACH — Visually Connected 4-Stage Layout */}
        <motion.div
          initial={{ opacity: 1, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: revealEase }}
          className="aurora-hairline mt-6 rounded-2xl bg-[#11111F] p-7 sm:p-9"
        >
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-[#B52BDF]">
              05
            </span>
            <h3 className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
              OUR APPROACH
            </h3>
          </div>

          <div className="relative mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Desktop Connecting Gradient Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-10 right-10 top-6 hidden h-px bg-gradient-to-r from-[#12DDF5]/60 via-[#762BEE]/65 to-[#F02A9B]/60 lg:block"
            />

            {APPROACH_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <motion.div
                  key={stage.step}
                  initial={{ opacity: 1, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: revealEase,
                  }}
                  className="group relative flex flex-col"
                >
                  <div className="relative z-10 flex items-center gap-3">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-[#0D0D18] transition-transform duration-300 group-hover:-translate-y-1"
                      style={{
                        borderColor: `${stage.accent}66`,
                        boxShadow: `0 0 22px -6px ${stage.accent}80`,
                      }}
                    >
                      <Icon className="h-5 w-5" style={{ color: stage.accent }} />
                    </span>
                    {idx < APPROACH_STAGES.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-white/25 md:inline lg:hidden" />
                    )}
                  </div>

                  <div className="mt-5">
                    <p
                      className="font-mono text-[11px] font-semibold tabular-nums"
                      style={{ color: stage.accent }}
                    >
                      {stage.step}
                    </p>
                    <h4 className="mt-1 font-display text-lg font-bold tracking-wide text-white">
                      {stage.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8B8C8]">
                      {stage.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 06. BRAND STATEMENT — Cinematic Prominent Reveal */}
        <motion.div
          initial={{ opacity: 1, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.75, ease: revealEase }}
          className="aurora-hairline relative mt-8 overflow-hidden rounded-2xl bg-[#080810] px-6 py-14 text-center sm:px-12 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-65 animate-aurora-ambient"
          />
          <div
            aria-hidden="true"
            className="aurora-divider pointer-events-none absolute inset-x-0 top-0 h-px"
          />
          <div
            aria-hidden="true"
            className="aurora-divider pointer-events-none absolute inset-x-0 bottom-0 h-px"
          />

          <div className="relative z-10 mx-auto max-w-4xl">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase">
              06 · Brand Statement
            </p>
            <h3
              style={{ textWrap: 'balance' }}
              className="mt-5 font-display text-[clamp(1.75rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white uppercase"
            >
              &ldquo;WE DON&apos;T JUST BUILD DIGITAL PRODUCTS.{' '}
              <span className="text-aurora-gradient">WE CREATE WHAT&apos;S NEXT.</span>
              &rdquo;
            </h3>
            <p className="mt-6 text-sm tracking-[0.02em] text-[#B8B8C8] sm:text-base">
              Driven by creativity. Powered by intelligence. Built for what&apos;s next.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

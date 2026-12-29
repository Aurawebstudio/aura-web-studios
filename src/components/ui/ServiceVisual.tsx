import React from 'react';
import {
  Activity,
  Bot,
  Cpu,
  Database,
  Play,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import type { ServiceId } from '../../types';

interface ServiceVisualProps {
  id: ServiceId;
  wide?: boolean;
}

/**
 * Rich, layered 3D-inspired floating capability visuals matching the exact
 * Neon Aurora brand identity (zero gold/yellow).
 */
export const ServiceVisual: React.FC<ServiceVisualProps> = ({ id, wide = false }) => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#121226] via-[#0D0D1A] to-[#080812]">
      {/* Ambient Radial Aura tailored per capability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            id === 'ai-web'
              ? 'radial-gradient(circle at 52% 52%, rgba(18,221,245,0.28), rgba(40,120,255,0.14) 44%, transparent 74%)'
              : id === 'mobile-app'
                ? 'radial-gradient(circle at 50% 50%, rgba(118,43,238,0.3), rgba(40,120,255,0.18) 46%, transparent 74%)'
                : id === 'ai-ugc'
                  ? 'radial-gradient(circle at 50% 52%, rgba(240,42,155,0.3), rgba(181,43,223,0.16) 46%, transparent 74%)'
                  : id === 'ai-automation'
                    ? 'radial-gradient(circle at 50% 50%, rgba(40,120,255,0.28), rgba(18,221,245,0.14) 46%, transparent 74%)'
                    : id === 'ai-agents'
                      ? 'radial-gradient(circle at 50% 50%, rgba(18,221,245,0.28), rgba(118,43,238,0.18) 48%, transparent 74%)'
                      : 'radial-gradient(circle at 50% 50%, rgba(181,43,223,0.28), rgba(18,221,245,0.16) 42%, rgba(240,42,155,0.16) 62%, transparent 80%)',
        }}
      />

      {/* Subtle Perspective Architectural Grid */}
      <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-45" />

      <div
        className={`relative z-10 flex w-full items-center justify-center p-5 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] ${
          wide ? 'sm:p-7' : 'sm:p-5'
        }`}
        style={{ perspective: 900 }}
      >
        {/* 01. AI-POWERED WEBSITES — Floating 3D Browser Window with Glowing Cyan Interface */}
        {id === 'ai-web' && (
          <div className="relative w-full max-w-[360px] animate-aurora-float">
            <div
              className="relative rounded-xl border border-[#12DDF5]/40 bg-[#0B0E1D]/95 p-3 shadow-[0_24px_60px_-14px_rgba(18,221,245,0.35)] transition-transform duration-500 group-hover:[transform:rotateY(-6deg)_rotateX(4deg)]"
              style={{ transform: 'rotateY(-12deg) rotateX(7deg)' }}
            >
              {/* Top Browser Chrome */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F02A9B]/85" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#762BEE]/85" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#12DDF5]" />
                </div>
                <div className="ml-2 flex flex-1 items-center gap-1.5 rounded-md border border-[#12DDF5]/25 bg-[#11172D] px-2.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#12DDF5]" />
                  <span className="truncate font-mono text-[10px] text-[#B8B8C8]">
                    aura.studio/experience
                  </span>
                </div>
              </div>

              {/* Interface Wireframe Body */}
              <div className="mt-3 grid grid-cols-12 gap-2.5">
                <div className="col-span-7 rounded-lg border border-[#12DDF5]/30 bg-gradient-to-br from-[#12DDF5]/12 via-[#0F1630] to-[#0B0F21] p-3">
                  <div className="h-2 w-14 rounded-full bg-[#12DDF5]" />
                  <div className="mt-2 h-2 w-24 rounded-full bg-white/80" />
                  <div className="mt-1.5 h-1.5 w-20 rounded-full bg-[#B8B8C8]/45" />
                  {/* Glowing Data Curve */}
                  <svg viewBox="0 0 120 36" className="mt-3 h-9 w-full" aria-hidden="true">
                    <defs>
                      <linearGradient id="svWebWave" x1="0" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#12DDF5" />
                        <stop offset="100%" stopColor="#2878FF" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M2 30 C22 28, 28 12, 48 16 C68 20, 74 6, 94 10 C106 12, 112 6, 118 4"
                      fill="none"
                      stroke="url(#svWebWave)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <circle cx="94" cy="10" r="3" fill="#12DDF5" />
                  </svg>
                </div>

                <div className="col-span-5 flex flex-col gap-2">
                  <div className="flex-1 rounded-lg border border-[#2878FF]/35 bg-[#10162E] p-2.5">
                    <div className="flex items-center justify-between">
                      <Zap className="h-3.5 w-3.5 text-[#12DDF5]" />
                      <span className="font-mono text-[10px] font-semibold text-[#12DDF5]">
                        99
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-[#12DDF5] to-[#2878FF]" />
                    </div>
                  </div>
                  <div className="flex-1 rounded-lg border border-white/10 bg-[#11152A] p-2.5">
                    <div className="h-1.5 w-10 rounded-full bg-[#2878FF]/80" />
                    <div className="mt-2 h-1.5 w-14 rounded-full bg-white/35" />
                    <div className="mt-1.5 h-1.5 w-9 rounded-full bg-[#12DDF5]/40" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Mini Glass Accent Card */}
            <div className="absolute -bottom-3 -right-2 hidden items-center gap-2 rounded-lg border border-[#12DDF5]/50 bg-[#0D1326]/95 px-3 py-1.5 shadow-[0_12px_30px_rgba(18,221,245,0.28)] sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#12DDF5]" />
              <span className="font-mono text-[10px] text-white">Adaptive 3D UI</span>
            </div>
          </div>
        )}

        {/* 02. MOBILE APPLICATIONS — Floating 3D Smartphone with Purple & Blue Lighting */}
        {id === 'mobile-app' && (
          <div className="relative flex items-center justify-center animate-aurora-float">
            {/* Floating Left & Right Micro Cards */}
            <div className="absolute -left-10 top-8 hidden rounded-lg border border-[#2878FF]/45 bg-[#0F142C]/95 p-2 shadow-[0_10px_28px_rgba(40,120,255,0.3)] sm:block">
              <Activity className="h-4 w-4 text-[#2878FF]" />
            </div>
            <div className="absolute -right-10 bottom-10 hidden rounded-lg border border-[#762BEE]/55 bg-[#16102B]/95 p-2 shadow-[0_10px_28px_rgba(118,43,238,0.32)] sm:block">
              <Sparkles className="h-4 w-4 text-[#B52BDF]" />
            </div>

            {/* 3D Smartphone Body */}
            <div
              className="relative h-[196px] w-[108px] rounded-[24px] border-2 border-[#762BEE]/55 bg-gradient-to-b from-[#171B36] via-[#0D0F22] to-[#080915] p-2 shadow-[0_24px_55px_-12px_rgba(118,43,238,0.48)] transition-transform duration-500 group-hover:[transform:rotateY(4deg)_rotateX(3deg)]"
              style={{ transform: 'rotateY(14deg) rotateX(6deg)' }}
            >
              {/* Dynamic Notch */}
              <div className="mx-auto h-2.5 w-11 rounded-full bg-[#06060D] ring-1 ring-white/10" />

              {/* App Screen */}
              <div className="mt-2.5 space-y-2">
                <div className="rounded-xl bg-gradient-to-br from-[#2878FF] via-[#762BEE] to-[#B52BDF] p-2.5 shadow-[0_6px_18px_rgba(118,43,238,0.38)]">
                  <div className="h-1.5 w-8 rounded-full bg-white/85" />
                  <div className="mt-1.5 h-3 w-12 rounded-md bg-white/25" />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-9 rounded-lg border border-[#2878FF]/30 bg-[#121833] p-1.5">
                    <div className="h-1.5 w-5 rounded-full bg-[#2878FF]" />
                    <div className="mt-1.5 h-1.5 w-7 rounded-full bg-white/25" />
                  </div>
                  <div className="h-9 rounded-lg border border-[#762BEE]/35 bg-[#181230] p-1.5">
                    <div className="h-1.5 w-5 rounded-full bg-[#B52BDF]" />
                    <div className="mt-1.5 h-1.5 w-7 rounded-full bg-white/25" />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#11152A] p-2">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-br from-[#2878FF] to-[#762BEE]" />
                  <div className="flex-1 space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-white/50" />
                    <div className="h-1 w-8 rounded-full bg-[#B8B8C8]/40" />
                  </div>
                </div>
              </div>

              {/* Home Bar */}
              <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-white/30" />
            </div>
          </div>
        )}

        {/* 03. AI UGC VIDEO ADS — Floating Cinematic Video Screen with Magenta & Pink Lighting */}
        {id === 'ai-ugc' && (
          <div className="relative w-full max-w-[260px] animate-aurora-float">
            <div
              className="relative overflow-hidden rounded-xl border border-[#F02A9B]/50 bg-gradient-to-br from-[#20102D] via-[#110C1F] to-[#0B0A16] p-3 shadow-[0_24px_55px_-12px_rgba(240,42,155,0.42)] transition-transform duration-500 group-hover:[transform:rotateY(-4deg)_rotateX(3deg)]"
              style={{ transform: 'rotateY(-10deg) rotateX(6deg)' }}
            >
              {/* Viewfinder Frame */}
              <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg border border-[#F02A9B]/25 bg-[radial-gradient(circle_at_60%_35%,rgba(240,42,155,0.38),rgba(118,43,238,0.22)_50%,#0B0A14_100%)]">
                {/* Corner Reticles */}
                <span className="absolute left-2 top-2 h-2.5 w-2.5 border-l-2 border-t-2 border-[#F02A9B]" />
                <span className="absolute right-2 top-2 h-2.5 w-2.5 border-r-2 border-t-2 border-[#F02A9B]" />
                <span className="absolute bottom-2 left-2 h-2.5 w-2.5 border-b-2 border-l-2 border-[#B52BDF]" />
                <span className="absolute bottom-2 right-2 h-2.5 w-2.5 border-b-2 border-r-2 border-[#B52BDF]" />

                {/* Top Live Indicator */}
                <div className="absolute left-3 top-2.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F02A9B]" />
                  <span className="font-mono text-[9px] tracking-wider text-white/80 uppercase">
                    4K AI Reel
                  </span>
                </div>

                {/* Play Button */}
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[#F02A9B] to-[#762BEE] shadow-[0_0_24px_rgba(240,42,155,0.65)] transition-transform duration-300 group-hover:scale-110">
                  <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
                </div>
              </div>

              {/* Scrubber & Equalizer Waveform */}
              <div className="mt-3 flex items-center gap-2">
                <div className="flex h-5 items-end gap-0.5">
                  {[0.7, 1, 0.55, 0.9, 0.6, 0.85, 0.5].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full animate-aurora-bar"
                      style={{
                        height: `${h * 18}px`,
                        animationDelay: `${i * 0.14}s`,
                        background:
                          i % 2 === 0
                            ? 'linear-gradient(180deg, #F02A9B, #B52BDF)'
                            : 'linear-gradient(180deg, #B52BDF, #762BEE)',
                      }}
                    />
                  ))}
                </div>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#762BEE] via-[#B52BDF] to-[#F02A9B]" />
                </div>
                <span className="font-mono text-[9px] text-[#B8B8C8]">00:24</span>
              </div>
            </div>
          </div>
        )}

        {/* 04. AI AUTOMATION — Interactive Connected Workflow Nodes with Electric Blue Lighting */}
        {id === 'ai-automation' && (
          <div className="relative w-full max-w-[390px] py-3">
            {/* Animated Electric Blue SVG Connector Paths */}
            <svg
              viewBox="0 0 380 150"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="svFlowGrad" x1="0" y1="0" x2="380" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#12DDF5" />
                  <stop offset="50%" stopColor="#2878FF" />
                  <stop offset="100%" stopColor="#762BEE" />
                </linearGradient>
              </defs>
              <path
                d="M78 75 C115 75, 118 38, 152 38"
                fill="none"
                stroke="url(#svFlowGrad)"
                strokeWidth="2"
                className="animate-aurora-dash"
              />
              <path
                d="M78 75 C115 75, 118 112, 152 112"
                fill="none"
                stroke="url(#svFlowGrad)"
                strokeWidth="2"
                className="animate-aurora-dash"
              />
              <path
                d="M228 38 C264 38, 266 75, 302 75"
                fill="none"
                stroke="url(#svFlowGrad)"
                strokeWidth="2"
                className="animate-aurora-dash"
              />
              <path
                d="M228 112 C264 112, 266 75, 302 75"
                fill="none"
                stroke="url(#svFlowGrad)"
                strokeWidth="2"
                className="animate-aurora-dash"
              />
            </svg>

            {/* 3-Stage Connected Pipeline Nodes */}
            <div className="relative z-10 grid grid-cols-3 items-center gap-3">
              {/* Trigger Node */}
              <div className="rounded-xl border border-[#12DDF5]/45 bg-[#0C1428]/95 p-3 text-center shadow-[0_12px_30px_rgba(18,221,245,0.22)]">
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#12DDF5]/15 text-[#12DDF5]">
                  <Zap className="h-4 w-4" />
                </div>
                <p className="mt-2 font-mono text-[10px] font-medium text-white">Trigger</p>
                <p className="text-[9px] text-[#B8B8C8]">Live Event</p>
              </div>

              {/* Parallel Processing Nodes */}
              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-[#2878FF]/55 bg-[#0E1630]/95 p-2.5 text-center shadow-[0_12px_30px_rgba(40,120,255,0.28)]">
                  <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-[#2878FF]/20 text-[#2878FF]">
                    <Workflow className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-white">Router</p>
                </div>
                <div className="rounded-xl border border-[#2878FF]/45 bg-[#101530]/95 p-2.5 text-center shadow-[0_12px_28px_rgba(40,120,255,0.22)]">
                  <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-[#762BEE]/20 text-[#12DDF5]">
                    <Database className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-white">Sync</p>
                </div>
              </div>

              {/* Execution Node */}
              <div className="rounded-xl border border-[#762BEE]/55 bg-[#13122C]/95 p-3 text-center shadow-[0_12px_30px_rgba(118,43,238,0.28)]">
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2878FF]/25 to-[#762BEE]/30 text-[#12DDF5]">
                  <Cpu className="h-4 w-4" />
                </div>
                <p className="mt-2 font-mono text-[10px] font-medium text-white">Execute</p>
                <p className="text-[9px] text-[#B8B8C8]">Automated</p>
              </div>
            </div>
          </div>
        )}

        {/* 05. AI AGENTS — Futuristic AI Neural Network with Glowing Cyan Nodes */}
        {id === 'ai-agents' && (
          <div className="relative flex h-[185px] w-[220px] items-center justify-center">
            <svg
              viewBox="0 0 220 185"
              className="h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="svAgentGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#12DDF5" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#12DDF5" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="110" cy="92" r="76" fill="url(#svAgentGlow)" />
              <circle cx="110" cy="92" r="62" stroke="#12DDF5" strokeOpacity="0.22" strokeDasharray="4 5" />
              <circle cx="110" cy="92" r="38" stroke="#2878FF" strokeOpacity="0.38" />

              {/* Synaptic Links */}
              <g stroke="#12DDF5" strokeOpacity="0.55" strokeWidth="1.2">
                <line x1="110" y1="92" x2="48" y2="46" className="animate-aurora-dash" />
                <line x1="110" y1="92" x2="172" y2="46" className="animate-aurora-dash" />
                <line x1="110" y1="92" x2="36" y2="112" className="animate-aurora-dash" />
                <line x1="110" y1="92" x2="184" y2="112" className="animate-aurora-dash" />
                <line x1="110" y1="92" x2="72" y2="154" className="animate-aurora-dash" />
                <line x1="110" y1="92" x2="148" y2="154" className="animate-aurora-dash" />
              </g>
              <g stroke="#762BEE" strokeOpacity="0.4" strokeWidth="1">
                <line x1="48" y1="46" x2="172" y2="46" />
                <line x1="36" y1="112" x2="72" y2="154" />
                <line x1="184" y1="112" x2="148" y2="154" />
              </g>

              {/* Outer Neural Nodes */}
              {[
                { cx: 48, cy: 46, c: '#12DDF5' },
                { cx: 172, cy: 46, c: '#2878FF' },
                { cx: 36, cy: 112, c: '#762BEE' },
                { cx: 184, cy: 112, c: '#12DDF5' },
                { cx: 72, cy: 154, c: '#12DDF5' },
                { cx: 148, cy: 154, c: '#B52BDF' },
              ].map((n) => (
                <g key={`${n.cx}-${n.cy}`}>
                  <circle cx={n.cx} cy={n.cy} r="9" fill={n.c} fillOpacity="0.16" />
                  <circle cx={n.cx} cy={n.cy} r="4.5" fill={n.c} />
                </g>
              ))}
            </svg>

            {/* Luminous Central Core */}
            <div className="absolute flex h-12 w-12 items-center justify-center rounded-2xl border border-[#12DDF5]/70 bg-[#0A1426] shadow-[0_0_28px_rgba(18,221,245,0.5)] animate-aurora-float">
              <Bot className="h-5 w-5 text-[#12DDF5]" />
            </div>
          </div>
        )}

        {/* 06. DIGITAL EXPERIENCES — Immersive 3D Abstract Sculpture with Cyan, Purple & Magenta */}
        {id === 'digital-experiences' && (
          <div className="relative flex h-[200px] w-full max-w-[340px] items-center justify-center">
            {/* Orbital Halo Rings */}
            <div className="pointer-events-none absolute h-[168px] w-[168px] rounded-full border border-[#12DDF5]/35 animate-aurora-orbit">
              <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#12DDF5] shadow-[0_0_12px_#12DDF5]" />
            </div>
            <div
              className="pointer-events-none absolute h-[132px] w-[230px] rounded-full border border-[#F02A9B]/35 animate-aurora-orbit-reverse"
              style={{ transform: 'rotate(-16deg)' }}
            >
              <span className="absolute -bottom-1 right-6 h-2.5 w-2.5 rounded-full bg-[#F02A9B] shadow-[0_0_12px_#F02A9B]" />
            </div>

            {/* Layered Faceted 3D Crystal Sculpture */}
            <svg
              viewBox="0 0 220 180"
              className="relative z-10 h-[180px] w-[220px] animate-aurora-float"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="svSculptA" x1="40" y1="20" x2="180" y2="160" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#12DDF5" />
                  <stop offset="50%" stopColor="#762BEE" />
                  <stop offset="100%" stopColor="#F02A9B" />
                </linearGradient>
                <linearGradient id="svSculptB" x1="110" y1="20" x2="110" y2="160" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2878FF" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#B52BDF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#F02A9B" stopOpacity="0.45" />
                </linearGradient>
              </defs>

              {/* Outer Facet */}
              <polygon
                points="110,16 170,52 170,126 110,164 50,126 50,52"
                fill="url(#svSculptB)"
                stroke="url(#svSculptA)"
                strokeWidth="2"
              />
              {/* Internal Isometric Facets */}
              <polygon
                points="110,16 170,52 110,90 50,52"
                fill="#12DDF5"
                fillOpacity="0.16"
                stroke="#12DDF5"
                strokeOpacity="0.5"
              />
              <polygon
                points="50,52 110,90 110,164 50,126"
                fill="#762BEE"
                fillOpacity="0.24"
                stroke="#762BEE"
                strokeOpacity="0.55"
              />
              <polygon
                points="170,52 170,126 110,164 110,90"
                fill="#F02A9B"
                fillOpacity="0.22"
                stroke="#F02A9B"
                strokeOpacity="0.55"
              />
              {/* Flowing Ribbon Arc Across Sculpture */}
              <path
                d="M44 106 C76 64, 144 64, 176 46"
                stroke="url(#svSculptA)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle cx="110" cy="90" r="8" fill="#FFFFFF" fillOpacity="0.92" />
              <circle cx="110" cy="90" r="15" fill="#12DDF5" fillOpacity="0.25" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

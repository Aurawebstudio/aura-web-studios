import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { WHY_AURA_PILLARS } from '../../data/studioData';

export const WhyAuraSection: React.FC = () => {
  const [activeId, setActiveId] = useState(WHY_AURA_PILLARS[0].id);
  const activePillar =
    WHY_AURA_PILLARS.find((p) => p.id === activeId) ?? WHY_AURA_PILLARS[0];

  return (
    <section
      id="why-aura"
      className="relative z-20 border-t border-white/10 bg-[#080810] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 max-w-2xl"
        >
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase">
            04. Why Aura
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.028em] text-white"
          >
            BUILT ON FIVE{' '}
            <span className="text-aurora-gradient">CORE PRINCIPLES.</span>
          </h2>
        </motion.div>

        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Interactive Pillar List */}
          <div className="space-y-3 lg:col-span-6">
            {WHY_AURA_PILLARS.map((pillar) => {
              const isActive = pillar.id === activeId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveId(pillar.id)}
                  onMouseEnter={() => setActiveId(pillar.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-5 py-4 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5] ${
                    isActive
                      ? 'border-[#12DDF5]/60 bg-[#11111F] shadow-[0_12px_32px_-16px_rgba(18,221,245,0.3)]'
                      : 'border-white/10 bg-[#11111F]/40 hover:border-[#762BEE]/45'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-[#12DDF5]' : 'text-[#B8B8C8]/50'
                      }`}
                    >
                      {pillar.number}
                    </span>
                    <div>
                      <h3
                        className={`font-display text-lg font-semibold transition-colors sm:text-xl ${
                          isActive ? 'text-white' : 'text-white/80'
                        }`}
                      >
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[#B8B8C8]/75">{pillar.tagline}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Principle Detail Spotlight */}
          <div className="lg:col-span-6">
            <motion.div
              key={activePillar.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="aurora-hairline relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl bg-[#11111F] p-8 sm:p-10"
            >
              <div className="bg-radial-aurora pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-55 blur-3xl" />

              <div className="relative z-10">
                <p className="font-mono text-xs tabular-nums text-[#12DDF5]">
                  Principle {activePillar.number} of 05
                </p>

                <h3 className="mt-6 font-display text-3xl font-bold text-white sm:text-4xl">
                  {activePillar.title}
                </h3>

                <p className="mt-2 text-sm text-[#B52BDF]">
                  {activePillar.tagline}
                </p>

                <p className="mt-6 text-base leading-relaxed text-[#B8B8C8]">
                  {activePillar.description}
                </p>

                <ul className="mt-7 space-y-2.5 border-t border-white/10 pt-6">
                  {activePillar.detailPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 text-sm text-white/85"
                    >
                      <Check className="h-4 w-4 shrink-0 text-[#12DDF5]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

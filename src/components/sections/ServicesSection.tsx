import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { SERVICES } from '../../data/studioData';
import type { ServiceId, ServiceItem } from '../../types';
import { ServiceVisual } from '../ui/ServiceVisual';
import { MagneticButton } from '../ui/MagneticButton';

interface ServicesSectionProps {
  onSelectService: (service: ServiceItem) => void;
}

interface BentoStyle {
  spanClass: string;
  isWide: boolean;
  reverseOnDesktop?: boolean;
  accentHex: string;
  gradientBorder: string;
  spotlightRgba: string;
  indexColor: string;
  ctaColor: string;
  borderHover: string;
}

const BENTO_CONFIG: Record<ServiceId, BentoStyle> = {
  'ai-web': {
    spanClass: 'md:col-span-1 lg:col-span-2',
    isWide: true,
    accentHex: '#12DDF5',
    gradientBorder: 'from-[#12DDF5] via-[#2878FF] to-transparent',
    spotlightRgba: 'rgba(18, 221, 245, 0.16)',
    indexColor: 'text-[#12DDF5]',
    ctaColor: 'text-[#12DDF5] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(18,221,245,0.34)]',
  },
  'mobile-app': {
    spanClass: 'md:col-span-1 lg:col-span-1',
    isWide: false,
    accentHex: '#762BEE',
    gradientBorder: 'from-[#2878FF] via-[#762BEE] to-transparent',
    spotlightRgba: 'rgba(118, 43, 238, 0.18)',
    indexColor: 'text-[#2878FF]',
    ctaColor: 'text-[#2878FF] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(118,43,238,0.36)]',
  },
  'ai-ugc': {
    spanClass: 'md:col-span-1 lg:col-span-1',
    isWide: false,
    accentHex: '#F02A9B',
    gradientBorder: 'from-[#B52BDF] via-[#F02A9B] to-transparent',
    spotlightRgba: 'rgba(240, 42, 155, 0.18)',
    indexColor: 'text-[#F02A9B]',
    ctaColor: 'text-[#F02A9B] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(240,42,155,0.34)]',
  },
  'ai-automation': {
    spanClass: 'md:col-span-1 lg:col-span-2',
    isWide: true,
    reverseOnDesktop: true,
    accentHex: '#2878FF',
    gradientBorder: 'from-[#12DDF5] via-[#2878FF] to-[#762BEE]',
    spotlightRgba: 'rgba(40, 120, 255, 0.17)',
    indexColor: 'text-[#2878FF]',
    ctaColor: 'text-[#12DDF5] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(40,120,255,0.35)]',
  },
  'ai-agents': {
    spanClass: 'md:col-span-1 lg:col-span-1',
    isWide: false,
    accentHex: '#12DDF5',
    gradientBorder: 'from-[#12DDF5] via-[#762BEE] to-transparent',
    spotlightRgba: 'rgba(18, 221, 245, 0.17)',
    indexColor: 'text-[#12DDF5]',
    ctaColor: 'text-[#12DDF5] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(18,221,245,0.32)]',
  },
  'digital-experiences': {
    spanClass: 'md:col-span-1 lg:col-span-2',
    isWide: true,
    accentHex: '#B52BDF',
    gradientBorder: 'from-[#12DDF5] via-[#B52BDF] to-[#F02A9B]',
    spotlightRgba: 'rgba(181, 43, 223, 0.18)',
    indexColor: 'text-[#B52BDF]',
    ctaColor: 'text-[#F02A9B] group-hover:text-white',
    borderHover: 'group-hover:shadow-[0_24px_64px_-20px_rgba(181,43,223,0.36)]',
  },
};

const BentoServiceCard: React.FC<{
  service: ServiceItem;
  index: number;
  onExplore: (service: ServiceItem) => void;
}> = ({ service, index, onExplore }) => {
  const cfg = BENTO_CONFIG[service.id];
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * 5.5,
      rotateY: (px - 0.5) * 6.5,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <motion.div
      initial={{ opacity: 1, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
      className={cfg.spanClass}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: 'transform 0.22s ease-out',
        }}
        className={`group relative h-full rounded-2xl p-px transition-all duration-300 hover:-translate-y-1.5 ${cfg.borderHover}`}
      >
        {/* Subtle Base Border + Animated Neon Aurora Hover Border */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-white/10 transition-opacity duration-300 group-hover:opacity-0"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${cfg.gradientBorder}`}
        />

        <article
          className={`relative flex h-full flex-col overflow-hidden rounded-[15px] bg-[#11111F] ${
            cfg.isWide
              ? cfg.reverseOnDesktop
                ? 'lg:flex-row-reverse'
                : 'lg:flex-row'
              : ''
          }`}
        >
          {/* Dynamic Pointer Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(460px circle at ${tilt.glowX}% ${tilt.glowY}%, ${cfg.spotlightRgba}, transparent 68%)`,
            }}
          />

          {/* Top Signature Hairline Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px opacity-50 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${cfg.accentHex} 50%, transparent 100%)`,
            }}
          />

          {/* Visual Panel */}
          <div
            className={`relative shrink-0 overflow-hidden border-b border-white/10 ${
              cfg.isWide
                ? `h-56 sm:h-64 lg:h-auto lg:w-[50%] lg:border-b-0 ${
                    cfg.reverseOnDesktop ? 'lg:border-l' : 'lg:border-r'
                  }`
                : 'h-52 sm:h-56'
            }`}
          >
            <ServiceVisual id={service.id} wide={cfg.isWide} />
          </div>

          {/* Content Panel */}
          <div
            className={`relative z-10 flex flex-1 flex-col justify-between p-6 ${
              cfg.isWide ? 'sm:p-8' : 'sm:p-6'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className={`font-mono text-xs font-semibold tabular-nums ${cfg.indexColor}`}>
                  {service.index}
                </span>
                <span className="text-[11px] tracking-[0.14em] text-[#B8B8C8]/75 uppercase">
                  {service.subtitle}
                </span>
              </div>

              <h3
                className={`mt-4 font-display font-bold tracking-tight text-white uppercase ${
                  cfg.isWide ? 'text-2xl sm:text-[1.75rem]' : 'text-xl sm:text-2xl'
                }`}
              >
                {service.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#B8B8C8] sm:text-[15px]">
                {service.description}
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onExplore(service)}
                  className={`group/btn inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold tracking-[0.16em] uppercase transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#12DDF5] ${cfg.ctaColor}`}
                >
                  <span>Explore Service</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-250 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-1" />
                </button>

                <span className="text-[11px] text-[#B8B8C8]/65">
                  {service.capabilities[0]}
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </motion.div>
  );
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectService,
}) => {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  return (
    <section
      id="services"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#080810] py-24 sm:py-32"
    >
      {/* Subtle Background Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 12% 20%, rgba(18,221,245,0.08), transparent 42%), radial-gradient(circle at 88% 50%, rgba(118,43,238,0.1), transparent 44%), radial-gradient(circle at 45% 92%, rgba(240,42,155,0.07), transparent 40%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.24em] text-[#12DDF5] uppercase">
              Our Expertise
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1.04] tracking-tight text-white uppercase"
            >
              WHAT WE <span className="text-aurora-gradient">ENGINEER.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#B8B8C8] sm:text-base">
            We combine intelligent technology, bold creativity, and engineering excellence
            to build digital experiences that move businesses forward.
          </p>
        </motion.div>

        {/* Asymmetric Bento Grid: 1-col mobile, 2-col tablet, 3-col asymmetric desktop */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <BentoServiceCard
              key={service.id}
              service={service}
              index={index}
              onExplore={setActiveService}
            />
          ))}
        </div>
      </div>

      {/* Interactive Service Details Modal */}
      <AnimatePresence>
        {activeService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveService(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="aurora-hairline relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#11111F]"
            >
              <div className="relative h-56 w-full overflow-hidden border-b border-white/10">
                <ServiceVisual id={activeService.id} wide />
                <button
                  type="button"
                  aria-label="Close service details"
                  onClick={() => setActiveService(null)}
                  className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#080810]/85 text-white transition-colors hover:border-[#12DDF5] hover:text-[#12DDF5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs text-[#B8B8C8]">
                  <span className="font-mono font-semibold text-[#12DDF5]">
                    {activeService.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase tracking-[0.14em]">{activeService.subtitle}</span>
                </div>

                <h3 className="mt-2.5 font-display text-3xl font-bold text-white uppercase">
                  {activeService.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#B8B8C8] sm:text-base">
                  {activeService.description}
                </p>

                <div className="mt-6 border-y border-white/10 py-5">
                  <p className="text-xs font-medium tracking-[0.16em] text-[#B52BDF] uppercase">
                    Core Deliverables
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {activeService.capabilities.map((cap) => (
                      <li key={cap} className="flex items-center gap-2.5 text-sm text-white/90">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12DDF5]" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-5 text-xs text-[#B8B8C8]">
                  Outcome: <span className="text-white">{activeService.outcome}</span>
                </p>

                <div className="mt-7 flex flex-wrap justify-end gap-3">
                  <MagneticButton
                    variant="secondary"
                    onClick={() => setActiveService(null)}
                  >
                    <span>Close</span>
                  </MagneticButton>
                  <MagneticButton
                    variant="primary"
                    onClick={() => {
                      const chosen = activeService;
                      setActiveService(null);
                      onSelectService(chosen);
                    }}
                  >
                    <span>Start A Project</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </MagneticButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

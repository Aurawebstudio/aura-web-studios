import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AuraLogoMark } from './AuraLogoMark';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Projects', id: 'projects' },
  { label: 'Contact', id: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      const offsets = NAV_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        if (!el) return { id: link.id, dist: Infinity };
        return {
          id: link.id,
          dist: Math.abs(el.getBoundingClientRect().top - 160),
        };
      });
      offsets.sort((a, b) => a.dist - b.dist);
      if (offsets[0]) setActiveSection(offsets[0].id);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/10 bg-[#080810]/85 py-3 shadow-[0_10px_30px_rgba(8,8,16,0.72)] backdrop-blur-md'
            : 'border-b border-transparent bg-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Original Aura A emblem + single-line wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
          >
            <AuraLogoMark
              size={30}
              className="shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="whitespace-nowrap shrink-0 font-display text-base font-bold tracking-[0.06em] text-white">
              Aura Web Studios
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links with cyan-magenta gradient indicator */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleLinkClick(link.id)}
                  className={`group relative whitespace-nowrap shrink-0 py-1 font-display text-xs font-medium tracking-[0.08em] uppercase transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#12DDF5] ${
                    isActive ? 'text-white' : 'text-[#B8B8C8] hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#12DDF5] via-[#762BEE] to-[#F02A9B]"
                    />
                  ) : (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#12DDF5] to-[#B52BDF] transition-transform duration-250 group-hover:scale-x-100" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden md:block">
              <MagneticButton
                variant="secondary"
                onClick={() => handleLinkClick('contact')}
                className="!px-5 !py-2.5 !text-[11px]"
              >
                <span>Let&apos;s Talk</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#12DDF5]" />
              </MagneticButton>
            </div>

            <button
              type="button"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#12DDF5]/35 bg-[#11111F] text-white transition-colors hover:border-[#B52BDF] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#080810]/98 px-6 pb-10 pt-28 md:hidden"
          >
            <div className="flex flex-col gap-5">
              {NAV_LINKS.map((link, idx) => (
                <motion.button
                  key={link.id}
                  type="button"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleLinkClick(link.id)}
                  className="flex items-center justify-between border-b border-white/10 pb-4 text-left"
                >
                  <span className="font-display text-2xl font-semibold text-white">
                    {link.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#12DDF5]">
                    0{idx + 1}
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="space-y-4">
              <p className="font-mono text-xs tracking-[0.12em] text-[#B8B8C8] uppercase">
                Neon Aurora — Future in motion.
              </p>
              <MagneticButton
                variant="primary"
                onClick={() => handleLinkClick('contact')}
                className="w-full"
              >
                <span>Let&apos;s Talk</span>
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

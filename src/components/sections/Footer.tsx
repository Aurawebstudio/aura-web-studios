import React from 'react';
import { SERVICES } from '../../data/studioData';
import type { ServiceItem } from '../../types';
import { AuraLogoMark } from '../ui/AuraLogoMark';

interface FooterProps {
  onNavigate: (id: string) => void;
  onSelectService?: (service: ServiceItem) => void;
}

const FOOTER_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Projects', id: 'projects' },
  { label: 'Contact', id: 'contact' },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectService }) => {
  return (
    <footer className="relative z-20 bg-[#080810] py-16">
      {/* Subtle Neon Aurora Top Hairline */}
      <div className="aurora-divider pointer-events-none absolute inset-x-0 top-0 h-px" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left"
            >
              <AuraLogoMark size={30} />
              <span className="font-display text-base font-bold tracking-[0.06em] text-white">
                Aura Web Studios
              </span>
            </button>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B8B8C8]">
              Where creativity meets intelligence, and technology becomes extraordinary.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-white uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-sm text-[#B8B8C8] transition-colors hover:text-[#12DDF5]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-white uppercase">
              Services
            </p>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectService ? onSelectService(service) : onNavigate('services')
                    }
                    className="text-left text-sm text-[#B8B8C8] transition-colors hover:text-[#12DDF5]"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-white uppercase">
              Connect
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B8C8]">
              <li>
                <a
                  href="mailto:aurawebstudio.team@gmail.com"
                  className="transition-colors hover:text-[#12DDF5]"
                >
                  aurawebstudio.team@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#F02A9B]"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#2878FF]"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#B52BDF]"
                >
                  X (Twitter)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#B8B8C8]/80 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Aura Web Studios. All rights reserved.</p>
          <p>Digital Innovation · 3D Engineering · Applied AI</p>
        </div>
      </div>
    </footer>
  );
};

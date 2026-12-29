import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, CheckCircle2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { SERVICES } from '../../data/studioData';
import { MagneticButton } from '../ui/MagneticButton';

interface ContactSectionProps {
  preselectedInterest?: string;
}

const BUDGET_TIERS = ['$10k – $25k', '$25k – $50k', '$50k – $100k', '$100k+'];

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedInterest,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedService, setSelectedService] = useState(SERVICES[0].title);
  const [budget, setBudget] = useState(BUDGET_TIERS[1]);
  const [brief, setBrief] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!preselectedInterest) return;
    const matched = SERVICES.find((s) => s.title === preselectedInterest);
    if (matched) {
      setSelectedService(matched.title);
    } else {
      setBrief((prev) =>
        prev.trim()
          ? prev
          : `Interested in a custom project inspired by ${preselectedInterest}.`
      );
    }
  }, [preselectedInterest]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !brief.trim()) {
      setError('Please complete your name, email address, and project vision.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid work email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#0D0D18] py-24 sm:py-32"
    >
      {/* Cinematic soft cyan, purple, and magenta ambient lighting */}
      <div className="bg-ambient-contact pointer-events-none absolute inset-0 animate-aurora-ambient" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Headline & Studio Contact Info */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase">
              05. Contact
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.028em] text-white"
            >
              LET&apos;S BUILD SOMETHING{' '}
              <span className="text-aurora-gradient">EXTRAORDINARY.</span>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#B8B8C8]">
              Share your product vision, timeline, and goals. Our directors will review
              your brief and follow up within one business day to schedule a discovery
              call.
            </p>

            <div className="mt-10 space-y-5 border-t border-white/10 pt-8">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#12DDF5]/35 bg-[#11111F]">
                  <Mail className="h-4 w-4 text-[#12DDF5]" />
                </span>
                <div>
                  <p className="text-xs text-[#B8B8C8]/75">Direct Email</p>
                  <a
                    href="mailto:aurawebstudio.team@gmail.com"
                    className="mt-0.5 block text-sm font-medium text-white hover:text-[#12DDF5] hover:underline"
                  >
                    aurawebstudio.team@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#762BEE]/45 bg-[#11111F]">
                  <MapPin className="h-4 w-4 text-[#B52BDF]" />
                </span>
                <div>
                  <p className="text-xs text-[#B8B8C8]/75">Global Reach</p>
                  <p className="mt-0.5 text-sm text-white/85">
                    Serving founders and brands worldwide
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F02A9B]/40 bg-[#11111F]">
                  <ShieldCheck className="h-4 w-4 text-[#F02A9B]" />
                </span>
                <div>
                  <p className="text-xs text-[#B8B8C8]/75">Confidentiality</p>
                  <p className="mt-0.5 text-sm text-white/85">
                    Mutual NDA available prior to technical discovery
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Functional Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="aurora-hairline rounded-2xl bg-[#11111F] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:p-10">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex min-h-[420px] flex-col items-center justify-center text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#12DDF5]/50 bg-gradient-to-br from-[#12DDF5]/20 via-[#762BEE]/20 to-[#F02A9B]/20">
                    <CheckCircle2 className="h-8 w-8 text-[#12DDF5]" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold text-white">
                    Enquiry Received
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B8B8C8]">
                    Thank you, <span className="text-white">{name}</span>. Your brief
                    for <span className="text-[#12DDF5]">{selectedService}</span> ({budget})
                    has been captured. You can also reach us directly at{' '}
                    <a
                      href="mailto:aurawebstudio.team@gmail.com"
                      className="text-[#12DDF5] underline"
                    >
                      aurawebstudio.team@gmail.com
                    </a>
                    .
                  </p>
                  <MagneticButton
                    variant="secondary"
                    onClick={() => {
                      setSubmitted(false);
                      setBrief('');
                    }}
                    className="mt-8"
                  >
                    <span>Send Another Enquiry</span>
                  </MagneticButton>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="aura-name"
                        className="mb-2 block text-xs font-medium text-[#B8B8C8]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="aura-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-white/12 bg-[#080810] px-4 py-3 text-sm text-white placeholder-[#B8B8C8]/40 transition-colors focus:border-[#12DDF5] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="aura-email"
                        className="mb-2 block text-xs font-medium text-[#B8B8C8]"
                      >
                        Work Email *
                      </label>
                      <input
                        id="aura-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-white/12 bg-[#080810] px-4 py-3 text-sm text-white placeholder-[#B8B8C8]/40 transition-colors focus:border-[#12DDF5] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="aura-company"
                        className="mb-2 block text-xs font-medium text-[#B8B8C8]"
                      >
                        Brand or Company
                      </label>
                      <input
                        id="aura-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company name"
                        className="w-full rounded-xl border border-white/12 bg-[#080810] px-4 py-3 text-sm text-white placeholder-[#B8B8C8]/40 transition-colors focus:border-[#762BEE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="aura-service"
                        className="mb-2 block text-xs font-medium text-[#B8B8C8]"
                      >
                        Service Interest
                      </label>
                      <select
                        id="aura-service"
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-[#080810] px-4 py-3 text-sm text-white transition-colors focus:border-[#762BEE] focus:outline-none"
                      >
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-medium text-[#B8B8C8]">
                      Estimated Budget
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {BUDGET_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setBudget(tier)}
                          className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium tabular-nums transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-[#12DDF5] ${
                            budget === tier
                              ? 'border-[#12DDF5]/70 bg-gradient-to-r from-[#12DDF5]/15 via-[#762BEE]/20 to-[#F02A9B]/15 text-white'
                              : 'border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-[#762BEE]/45 hover:text-white'
                          }`}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="aura-brief"
                      className="mb-2 block text-xs font-medium text-[#B8B8C8]"
                    >
                      Project Vision &amp; Timeline *
                    </label>
                    <textarea
                      id="aura-brief"
                      rows={4}
                      required
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Tell us about your goals, timeline, and desired 3D or AI deliverables..."
                      className="w-full resize-none rounded-xl border border-white/12 bg-[#080810] px-4 py-3 text-sm text-white placeholder-[#B8B8C8]/40 transition-colors focus:border-[#B52BDF] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-lg border border-[#F02A9B]/45 bg-[#F02A9B]/10 px-4 py-3 text-xs text-white"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#F02A9B]" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                    <span className="text-xs text-[#B8B8C8]/70">
                      Response within one business day
                    </span>
                    <MagneticButton
                      type="submit"
                      variant="primary"
                      className="w-full sm:w-auto"
                    >
                      <span>Send Project Enquiry</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

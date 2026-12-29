import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PORTFOLIO_PROJECTS } from '../../data/studioData';
import type { PortfolioFilter, PortfolioProject } from '../../types';
import { MagneticButton } from '../ui/MagneticButton';

interface ProjectsSectionProps {
  onStartWithProject: (projectTitle: string) => void;
}

const FILTERS: PortfolioFilter[] = [
  'All',
  'AI UGC',
  'Product Advertisements',
  'Beauty & Skincare',
  'Jewellery & Luxury',
  'Food & Lifestyle',
];

const ACCENT_FALLBACKS = ['#12DDF5', '#B52BDF', '#F02A9B', '#2878FF', '#762BEE'];

const matchesFilter = (project: PortfolioProject, filter: PortfolioFilter): boolean => {
  if (filter === 'All') return true;
  if (project.categories && project.categories.length > 0) {
    return project.categories.includes(filter);
  }
  return project.category === filter;
};

const ShowreelCard: React.FC<{
  project: PortfolioProject;
  index: number;
  onOpen: (project: PortfolioProject) => void;
}> = ({ project, index, onOpen }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const accent = project.accent || ACCENT_FALLBACKS[index % ACCENT_FALLBACKS.length];
  const reelNumber = String(index + 1).padStart(2, '0');
  const hasPoster = Boolean(project.posterUrl) && !posterFailed;
  const hasVisualFrame = hasPoster || videoReady;
  const previewVideoSrc = project.mediaUrl ? `${project.mediaUrl}#t=0.1` : '';

  // Lazy-load card preview media only when approaching the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
      rotateX: (0.5 - py) * 4.5,
      rotateY: (px - 0.5) * 5.5,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.035, 0.22),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1200 }}
    >
      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        aria-label={`Play ${project.title} video reel`}
        onClick={() => onOpen(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(project);
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: 'transform 0.2s ease-out',
        }}
        className="aurora-hairline group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#11111F] transition-all duration-300 hover:-translate-y-1 hover:border-[#762BEE]/65 hover:shadow-[0_26px_64px_-22px_rgba(118,43,238,0.38)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
      >
        {/* Subtle Pointer Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(420px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(18, 221, 245, 0.14), rgba(181, 43, 223, 0.1) 45%, transparent 72%)`,
          }}
        />

        {/* Consistent 4:5 Cinematic Showreel Frame */}
        <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-white/10 bg-[#080810]">
          {/* Atmospheric Backing (shown before preview loads or when MP4 is awaiting sync) */}
          <div
            aria-hidden="true"
            className="bg-architectural-grid absolute inset-0 opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              opacity: 0.75,
              background: `radial-gradient(circle at 30% 24%, ${accent}2B 0%, transparent 55%), radial-gradient(circle at 75% 78%, rgba(118, 43, 238, 0.26) 0%, transparent 60%)`,
            }}
          />

          {/* Top Gradient Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px opacity-70"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
            }}
          />

          {/* Fast Lazy-Loaded Real Poster Frame (avoids upfront MP4 downloads on page load) */}
          {hasPoster ? (
            <img
              src={project.posterUrl}
              alt={project.thumbnailAlt || `${project.title} video thumbnail`}
              loading="lazy"
              decoding="async"
              onError={() => setPosterFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            /* Automatic lazy HTML5 video frame fallback once missing MP4 files are added */
            inView &&
            previewVideoSrc &&
            !videoMissing && (
              <video
                src={previewVideoSrc}
                muted
                playsInline
                preload="metadata"
                tabIndex={-1}
                aria-hidden="true"
                onLoadedData={() => setVideoReady(true)}
                onError={() => setVideoMissing(true)}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )
          )}

          {/* Subtle Editorial Watermark Index When No Video Frame Is Active */}
          {!hasVisualFrame && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
            >
              <span className="font-display text-[clamp(3.25rem,5vw,4.5rem)] font-bold leading-none tracking-[-0.04em] text-white/[0.06] select-none">
                {reelNumber}
              </span>
            </div>
          )}

          {/* Dark Scrim for Clean Readability */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080810]/88 via-[#080810]/15 to-[#080810]/45" />

          {/* Top Metadata Bar */}
          <div className="absolute left-3.5 right-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#080810]/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase backdrop-blur-sm">
              <Film className="h-3 w-3 shrink-0" style={{ color: accent }} />
              {project.formatLabel || 'Showreel'}
            </span>
            <span className="rounded-md bg-[#080810]/70 px-2 py-0.5 font-mono text-[10px] tabular-nums text-white/90 backdrop-blur-sm">
              {project.duration || reelNumber}
            </span>
          </div>

          {/* Center Click-to-Play Trigger */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-[#080810]/68 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-[#080810]/88"
              style={{
                boxShadow: `0 0 0 1px ${accent}44, 0 14px 36px -12px rgba(0,0,0,0.85)`,
              }}
            >
              <Play className="ml-0.5 h-5 w-5 fill-white text-white transition-transform duration-300 group-hover:scale-105" />
            </span>
          </div>

          {/* Subtle Bottom Readiness Label when MP4 has not been synced yet */}
          {!hasPoster && videoMissing && (
            <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-center">
              <span className="rounded-md border border-white/12 bg-[#080810]/82 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[#B8B8C8] uppercase backdrop-blur-sm">
                MP4 Asset Pending
              </span>
            </div>
          )}
        </div>

        {/* Card Footer Details */}
        <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
          <div>
            <p
              className="font-mono text-[10px] font-medium tracking-[0.14em] uppercase"
              style={{ color: accent }}
            >
              {project.category}
            </p>
            <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-white transition-colors duration-250 group-hover:text-[#12DDF5]">
              {project.title}
            </h3>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#B8B8C8]/80 uppercase">
              Click to Watch
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 text-white/75 transition-all duration-250 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#12DDF5] group-hover:via-[#762BEE] group-hover:to-[#F02A9B] group-hover:text-white">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

interface ShowreelModalProps {
  project: PortfolioProject;
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
  onClose: () => void;
  onStartSimilar: (title: string) => void;
}

const ShowreelModal: React.FC<ShowreelModalProps> = ({
  project,
  projects,
  onSelectProject,
  onClose,
  onStartSimilar,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoError, setVideoError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const accent = project.accent || '#12DDF5';
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const hasMultiple = projects.length > 1;

  const handlePrev = () => {
    if (!hasMultiple || currentIndex < 0) return;
    const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
    onSelectProject(projects[prevIdx]);
  };

  const handleNext = () => {
    if (!hasMultiple || currentIndex < 0) return;
    const nextIdx = (currentIndex + 1) % projects.length;
    onSelectProject(projects[nextIdx]);
  };

  useEffect(() => {
    setVideoError(false);
    setIsMuted(false);
    setIsPlaying(false);
  }, [project.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple && currentIndex >= 0) {
        onSelectProject(projects[(currentIndex - 1 + projects.length) % projects.length]);
      }
      if (e.key === 'ArrowRight' && hasMultiple && currentIndex >= 0) {
        onSelectProject(projects[(currentIndex + 1) % projects.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, hasMultiple, onClose, onSelectProject, projects]);

  const handleTogglePlay = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused || videoEl.ended) {
      videoEl.play().catch(() => {
        // Ignore playback rejection if browser blocks programmatic play
      });
    } else {
      videoEl.pause();
    }
  };

  const handleToggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !videoEl.muted;
    videoEl.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleFullscreen = () => {
    const videoEl = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!videoEl) return;

    if (videoEl.requestFullscreen) {
      videoEl.requestFullscreen().catch(() => {
        // Ignore browser rejection if fullscreen is unavailable inside an embedded frame
      });
    } else if (typeof videoEl.webkitEnterFullscreen === 'function') {
      videoEl.webkitEnterFullscreen();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="showreel-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="aurora-hairline relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#11111F] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
      >
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#0D0D18] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
              <span style={{ color: accent }}>{project.category}</span>
              {project.formatLabel && (
                <>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#B8B8C8]">{project.formatLabel}</span>
                </>
              )}
              {currentIndex >= 0 && (
                <>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums text-[#B8B8C8]/75">
                    {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>
                </>
              )}
            </div>
            <h3
              id="showreel-modal-title"
              className="mt-0.5 truncate font-display text-lg font-semibold text-white sm:text-xl"
            >
              {project.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasMultiple && (
              <>
                <button
                  type="button"
                  aria-label="Previous video reel"
                  onClick={handlePrev}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080810] text-white/80 transition-colors hover:border-[#12DDF5] hover:text-[#12DDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next video reel"
                  onClick={handleNext}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080810] text-white/80 transition-colors hover:border-[#12DDF5] hover:text-[#12DDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              aria-label="Close video viewer"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#080810] text-white transition-colors hover:border-[#F02A9B] hover:text-[#F02A9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="overflow-y-auto">
          {/* Video Stage */}
          <div className="relative flex items-center justify-center border-b border-white/10 bg-[#080810] p-4 sm:p-6">
            {project.mediaUrl && !videoError ? (
              <div className="flex w-full flex-col items-center">
                <video
                  key={project.id}
                  ref={videoRef}
                  src={project.mediaUrl}
                  poster={project.posterUrl || undefined}
                  controls
                  controlsList="nodownload"
                  playsInline
                  preload="metadata"
                  muted={isMuted}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
                  onError={() => setVideoError(true)}
                  className="max-h-[60vh] w-auto max-w-full rounded-xl border border-white/12 bg-black object-contain shadow-[0_24px_64px_-16px_rgba(0,0,0,0.9)]"
                />

                {/* Supplementary Play/Pause, Sound & Fullscreen Action Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#12DDF5]/40 bg-[#11111F] px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-white uppercase transition-colors hover:border-[#12DDF5] hover:text-[#12DDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[#12DDF5]" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current text-[#12DDF5]" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#11111F] px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-white uppercase transition-colors hover:border-[#12DDF5]/60 hover:text-[#12DDF5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 text-[#F02A9B]" />
                        <span>Unmute</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-[#12DDF5]" />
                        <span>Sound On</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#11111F] px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-white uppercase transition-colors hover:border-[#B52BDF]/70 hover:text-[#B52BDF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Fullscreen</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex w-full max-w-md flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0D0D18] px-6 py-14 text-center">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl border bg-[#080810]"
                  style={{ borderColor: `${accent}55` }}
                >
                  <Film className="h-5 w-5" style={{ color: accent }} />
                </span>
                <p className="mt-4 font-display text-lg font-semibold text-white">
                  Ready for MP4 Upload
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#B8B8C8]">
                  This reel slot is wired and ready for click-to-play playback with
                  sound and fullscreen controls once the file is placed in{' '}
                  <code className="rounded bg-[#080810] px-1.5 py-0.5 font-mono text-xs text-[#12DDF5]">
                    public/videos/
                  </code>
                  .
                </p>
                {project.filename && (
                  <p className="mt-3 max-w-full break-all rounded-lg border border-white/10 bg-[#080810] px-3 py-2 font-mono text-[11px] text-[#B8B8C8]">
                    {project.filename}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer Details & CTA */}
          <div className="flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center sm:p-7">
            <div className="max-w-xl">
              <p className="text-sm leading-relaxed text-[#B8B8C8]">
                {project.description}
              </p>
              {project.categories && project.categories.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-md border border-white/12 bg-[#080810] px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#B8B8C8] uppercase"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <MagneticButton
              variant="primary"
              onClick={() => {
                const title = project.title;
                onClose();
                onStartSimilar(title);
              }}
            >
              <span>Start a Similar Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onStartWithProject,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<PortfolioFilter>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const visibleProjects = PORTFOLIO_PROJECTS.filter((project) =>
    matchesFilter(project, selectedFilter)
  );

  return (
    <section
      id="projects"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#080810] py-24 sm:py-32"
    >
      {/* Subtle Cyan, Violet & Pink Ambient Aura */}
      <div
        aria-hidden="true"
        className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-35"
      />
      <div
        aria-hidden="true"
        className="aurora-divider pointer-events-none absolute inset-x-0 top-0 h-px"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#12DDF5] uppercase">
                03. Portfolio
              </p>
              <h2
                style={{ textWrap: 'balance' }}
                className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.028em] text-white uppercase"
              >
                THE AURA <span className="text-aurora-gradient">SHOWREEL.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B8B8C8] sm:text-base">
                Cinematic product films, AI UGC campaigns, and luxury brand reels
                engineered for attention.
              </p>
            </div>

            <p className="shrink-0 font-mono text-xs tabular-nums tracking-[0.12em] text-[#B8B8C8] uppercase">
              {String(visibleProjects.length).padStart(2, '0')}{' '}
              {visibleProjects.length === 1 ? 'Reel' : 'Reels'}
            </p>
          </div>

          {/* 6-Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter showreel videos by category"
            className="flex w-full flex-wrap items-center gap-2 border-b border-white/10 pb-4"
          >
            {FILTERS.map((filter) => {
              const active = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(filter)}
                  className={`relative shrink-0 whitespace-nowrap rounded-lg px-4 py-2 font-display text-xs font-medium tracking-[0.04em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5] ${
                    active ? 'text-white' : 'text-[#B8B8C8] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="showreel-filter-active"
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#12DDF5] via-[#762BEE] to-[#F02A9B]"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Responsive Symmetrical Reel Grid (1 / 2 / 3 / 4 columns for 12 reels) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => (
              <ShowreelCard
                key={project.id}
                project={project}
                index={index}
                onOpen={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Fullscreen-Capable Click-to-Play Video Viewer */}
      <AnimatePresence>
        {selectedProject && (
          <ShowreelModal
            project={selectedProject}
            projects={visibleProjects}
            onSelectProject={setSelectedProject}
            onClose={() => setSelectedProject(null)}
            onStartSimilar={onStartWithProject}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import type { PointerState, ServiceItem } from './types';
import { supportsWebGL, usePrefersReducedMotion } from './utils/webgl';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { Preloader } from './components/ui/Preloader';
import { CustomCursor } from './components/ui/CustomCursor';
import { Navbar } from './components/ui/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { WhyAuraSection } from './components/sections/WhyAuraSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/sections/Footer';

const AdminPortfolioPage = lazy(() =>
  import('./components/admin/AdminPortfolioPage').then((mod) => ({
    default: mod.AdminPortfolioPage,
  }))
);

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function App() {
  const pointerRef = useRef<PointerState>({ x: 0, y: 0, dragX: 0, dragY: 0 });
  const scrollProgressRef = useRef<number>(0);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminPath(window.location.pathname) : false
  );
  const [webglEnabled, setWebglEnabled] = useState(false);
  const [preloaded, setPreloaded] = useState(false);
  const [preselectedInterest, setPreselectedInterest] = useState<string | undefined>(
    undefined
  );

  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    setWebglEnabled(supportsWebGL() && !prefersReducedMotion);
  }, [prefersReducedMotion]);

  // Zero-rerender pointer tracking & scroll depth for the 3D Aura logo
  useEffect(() => {
    if (isAdminRoute) return;
    const onMouseMove = (e: MouseEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isAdminRoute]);

  const handleBackToSite = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion]
  );

  const handleSelectService = useCallback(
    (service: ServiceItem) => {
      setPreselectedInterest(service.title);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleStartWithProject = useCallback(
    (projectTitle: string) => {
      setPreselectedInterest(projectTitle);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleWebGLFailure = useCallback(() => {
    setWebglEnabled(false);
  }, []);

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#080810] text-white">
                <p className="font-mono text-xs tracking-[0.16em] text-[#12DDF5] uppercase">
                  Loading admin console...
                </p>
              </div>
            }
          >
            <AdminPortfolioPage onBackToSite={handleBackToSite} />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen overflow-x-hidden bg-[#080810] text-white">
          {/* Ultra-minimal Scroll Progress Hairline */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#12DDF5] via-[#762BEE] to-[#F02A9B]"
          />

          {!preloaded && <Preloader onComplete={() => setPreloaded(true)} />}

          <CustomCursor />

          <Navbar onNavigate={scrollToSection} />

          <main>
            <HeroSection
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
              webglEnabled={webglEnabled}
              onWebGLFailure={handleWebGLFailure}
              onExplore={() => scrollToSection('projects')}
              onStartProject={() => scrollToSection('contact')}
            />

            <AboutSection pointerRef={pointerRef} webglEnabled={webglEnabled} />

            <ServicesSection onSelectService={handleSelectService} />

            <ProjectsSection onStartWithProject={handleStartWithProject} />

            <WhyAuraSection />

            <ContactSection preselectedInterest={preselectedInterest} />
          </main>

          <Footer onNavigate={scrollToSection} onSelectService={handleSelectService} />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;

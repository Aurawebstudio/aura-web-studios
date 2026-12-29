import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuraLogoMark } from './AuraLogoMark';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + (prev < 60 ? 18 : 12));
      });
    }, 24);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const t = window.setTimeout(() => {
        setVisible(false);
        onComplete();
      }, 180);
      return () => window.clearTimeout(t);
    }
  }, [progress, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#080810] px-6"
        >
          <div className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-75" />

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="relative flex flex-col items-center text-center"
          >
            <AuraLogoMark size={64} />

            <p className="mt-5 font-display text-sm font-semibold tracking-[0.26em] text-white">
              AURA WEB STUDIOS
            </p>

            <div className="mt-6 h-px w-48 overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-[#12DDF5] via-[#762BEE] to-[#F02A9B]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <span className="mt-2.5 font-mono text-[11px] tabular-nums text-[#B8B8C8]">
              {String(progress).padStart(3, '0')}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

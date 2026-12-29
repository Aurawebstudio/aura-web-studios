import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);

  const springConfig = { damping: 28, stiffness: 400, mass: 0.35 };
  const cursorX = useSpring(-100, springConfig);
  const cursorY = useSpring(-100, springConfig);

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hasFinePointer || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, input, textarea, select, [role="button"], [data-cursor="hover"]'
      );
      setHovered(Boolean(interactive));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden md:block"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: '-50%',
        translateY: '-50%',
      }}
    >
      <motion.div
        animate={{
          width: hovered ? 42 : 24,
          height: hovered ? 42 : 24,
          borderColor: hovered
            ? 'rgba(18, 221, 245, 0.92)'
            : 'rgba(118, 43, 238, 0.6)',
          backgroundColor: hovered ? 'rgba(18, 221, 245, 0.08)' : 'transparent',
        }}
        transition={{ duration: 0.16 }}
        className="flex items-center justify-center rounded-full border"
      >
        <div className="h-1 w-1 rounded-full bg-[#12DDF5]" />
      </motion.div>
    </motion.div>
  );
};

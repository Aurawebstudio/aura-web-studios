import React, { useRef, useState } from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  href,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  ariaLabel,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!ref.current || disabled) return;
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyles =
    'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap shrink-0 rounded-lg px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase transition-[transform,background-color,border-color,box-shadow,color] duration-250 ease-out select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080810]';

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] text-white shadow-[0_8px_24px_-8px_rgba(40,120,255,0.45)] hover:from-[#12DDF5] hover:via-[#762BEE] hover:to-[#F02A9B] hover:shadow-[0_12px_30px_-8px_rgba(181,43,223,0.48)]',
    secondary:
      'border border-[#12DDF5]/35 bg-[#11111F]/90 text-white hover:border-[#B52BDF]/70 hover:bg-[#17152c] hover:shadow-[0_8px_22px_-10px_rgba(18,221,245,0.3)]',
    ghost:
      'border border-white/15 bg-white/[0.03] text-white/90 hover:border-[#12DDF5]/55 hover:text-[#12DDF5]',
  }[variant];

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
  };

  const content = (
    <>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={style}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className={`${baseStyles} ${variantStyles} ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      {content}
    </button>
  );
};

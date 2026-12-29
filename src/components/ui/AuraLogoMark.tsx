import React from 'react';

interface AuraLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Clean vector emblem preserving the exact Aura Web Studios A symbol,
 * rainbow flowing ribbon, and blue network nodes (without wordmark).
 */
export const AuraLogoMark: React.FC<AuraLogoMarkProps> = ({
  size = 32,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="auraMarkRibbon" x1="8" y1="54" x2="54" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12DDF5" />
          <stop offset="26%" stopColor="#2878FF" />
          <stop offset="54%" stopColor="#762BEE" />
          <stop offset="78%" stopColor="#B52BDF" />
          <stop offset="100%" stopColor="#F02A9B" />
        </linearGradient>
        <linearGradient id="auraMarkNodeLine" x1="12" y1="52" x2="52" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#762BEE" />
          <stop offset="100%" stopColor="#12DDF5" />
        </linearGradient>
      </defs>

      {/* Stylized Capital A */}
      <path
        d="M11 54L32 8L53 54H42.5L32 29L21.5 54H11Z"
        fill="#111936"
        stroke="url(#auraMarkNodeLine)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Constellation Lines */}
      <path
        d="M32 8L27 21L38 30L49 54M32 8L38 30M27 21L15 39L11 54M38 30L48 34L53 54M48 34L36 44L53 54"
        stroke="url(#auraMarkNodeLine)"
        strokeWidth="1"
        strokeOpacity="0.85"
        strokeLinecap="round"
      />

      {/* Flowing Rainbow Ribbon */}
      <path
        d="M11.5 53.5C19 42 35 37 47 32C55 28.5 53 16 40 16C29 16 18 22 18 29C18 33 24 31 32 23"
        stroke="url(#auraMarkRibbon)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 52C20 43 34 39 46 33.5C52 30.8 51.5 20 41 18.5"
        stroke="#12DDF5"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />

      {/* Key Network Nodes */}
      <circle cx="32" cy="8" r="2.2" fill="#6485CF" />
      <circle cx="11" cy="54" r="2.2" fill="#7A5CC8" />
      <circle cx="53" cy="54" r="2.2" fill="#2DA8CF" />
      <circle cx="27" cy="21" r="1.6" fill="#5B82C7" />
      <circle cx="38" cy="30" r="1.8" fill="#4396CC" />
      <circle cx="15" cy="39" r="1.8" fill="#646BC2" />
      <circle cx="48" cy="34" r="1.8" fill="#2EB0D6" />
      <circle cx="36" cy="44" r="1.6" fill="#399EC9" />
    </svg>
  );
};

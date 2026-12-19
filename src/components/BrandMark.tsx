import React from 'react';
import type { IconStyleId } from '../utils/browserEngine';

interface BrandMarkProps {
  styleId?: IconStyleId;
  size?: number;
  className?: string;
}

/**
 * Minimal geometric macOS continuous squircle SVG app icon.
 * Supports all 4 open-source community icon styles:
 * Prism Slash (default), Kinetic Arc, Velo Monolith, Pure Aperture.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  styleId = 'prism-slash',
  size = 28,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="32" y1="2" x2="32" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#262933" />
          <stop offset="100%" stopColor="#101218" />
        </linearGradient>
        <linearGradient id={`rim-${uid}`} x1="32" y1="2" x2="32" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`planeA-${uid}`} x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.58" />
        </linearGradient>
        <linearGradient id={`planeB-${uid}`} x1="46" y1="14" x2="18" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      {/* macOS Sequoia continuous squircle container */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14.5"
        fill={`url(#bg-${uid})`}
        stroke={`url(#rim-${uid})`}
        strokeWidth="1.25"
      />

      {/* Subtle top specular rim highlight */}
      <path
        d="M16 3.5H48"
        stroke="#FFFFFF"
        strokeOpacity="0.34"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {styleId === 'prism-slash' && (
        <g>
          {/* Back diagonal translucent glass slash plane */}
          <path
            d="M36.5 14L49 14L27.5 50L15 50L36.5 14Z"
            fill={`url(#planeB-${uid})`}
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="0.75"
          />
          {/* Front overlapping diagonal translucent glass slash plane */}
          <path
            d="M27.5 14L40 14L24.5 50L12 50L27.5 14Z"
            fill={`url(#planeA-${uid})`}
          />
          {/* Precision refraction edge */}
          <path
            d="M39.6 14.5L24.3 49.5"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="0.9"
          />
        </g>
      )}

      {styleId === 'kinetic-arc' && (
        <g>
          <path
            d="M17 44C17 28.536 29.536 16 45 16"
            stroke={`url(#planeB-${uid})`}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M19 46C22.5 31.5 34.5 22 47 21"
            stroke={`url(#planeA-${uid})`}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="45" cy="43" r="4" fill="#FFFFFF" fillOpacity="0.82" />
        </g>
      )}

      {styleId === 'velo-monolith' && (
        <g>
          <path
            d="M19 16H31L45 48H33L19 16Z"
            fill={`url(#planeB-${uid})`}
            stroke="#FFFFFF"
            strokeOpacity="0.2"
            strokeWidth="0.75"
          />
          <path
            d="M33 16H45L31 48H19L33 16Z"
            fill={`url(#planeA-${uid})`}
          />
        </g>
      )}

      {styleId === 'pure-aperture' && (
        <g>
          <circle
            cx="32"
            cy="32"
            r="16"
            stroke={`url(#planeA-${uid})`}
            strokeWidth="3.25"
          />
          <path
            d="M24 22L40 42"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="5.5" fill={`url(#planeB-${uid})`} stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

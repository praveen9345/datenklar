import React from 'react';

interface BrandLogoProps {
  showWordmark?: boolean;
  className?: string;
}

/**
 * TabKlar "Raw-to-Pure Alignment" geometric vector logo mark (Concept 1):
 * Fragmented raw inputs on the left pass through a crisp alignment divider
 * and snap into clean cobalt & emerald verified table rows on the right.
 */
export function BrandLogo({ showWordmark = true, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="32"
        height="26"
        viewBox="0 0 36 28"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Left: fragmented raw input lines */}
        <rect x="1" y="3.5" width="6" height="3.2" rx="0.9" fill="#0F172A" />
        <rect x="8.2" y="3.5" width="3.8" height="3.2" rx="0.9" fill="#0F172A" />
        <rect x="3.2" y="9.4" width="8.8" height="3.2" rx="0.9" fill="#0F172A" />
        <rect x="1" y="15.3" width="4.4" height="3.2" rx="0.9" fill="#0F172A" />
        <rect x="6.6" y="15.3" width="5.4" height="3.2" rx="0.9" fill="#0F172A" />
        <rect x="4" y="21.2" width="8" height="3.2" rx="0.9" fill="#0F172A" />

        {/* Center: crisp vertical filter/alignment axis */}
        <rect x="14.5" y="1.5" width="2.4" height="25" rx="1.2" fill="#1D4ED8" />

        {/* Right: clean aligned output rows + emerald verified header/total bars */}
        <rect x="19.5" y="3.5" width="15" height="3.2" rx="0.9" fill="#10B981" />
        <rect x="19.5" y="9.4" width="15" height="3.2" rx="0.9" fill="#1D4ED8" />
        <rect x="19.5" y="15.3" width="15" height="3.2" rx="0.9" fill="#1D4ED8" />
        <rect x="19.5" y="21.2" width="15" height="3.2" rx="0.9" fill="#10B981" />
      </svg>

      {showWordmark && (
        <span className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">
          <span className="text-slate-950">Tab</span>
          <span className="text-blue-700">Klar</span>
        </span>
      )}
    </span>
  );
}

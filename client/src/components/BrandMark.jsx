import React from 'react';

const SIZES = {
  sm: 'h-9 w-9 text-[11px] rounded-xl',
  md: 'h-12 w-12 text-sm rounded-2xl',
  lg: 'h-16 w-16 text-lg rounded-2xl',
  xl: 'h-24 w-24 text-2xl rounded-[1.4rem]',
};

/**
 * Typographic monogram for a marque. We deliberately do not reproduce
 * trademarked manufacturer logos; each mark is a simple letterform tinted with
 * the brand accent colour.
 */
export default function BrandMark({ brand, size = 'md', className = '' }) {
  const monogram = brand?.monogram || (brand?.name ? brand.name.slice(0, 2).toUpperCase() : '—');
  const accent = brand?.accent || '#d8b87f';
  const pending = brand?.status === 'asset-pending';
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center border font-display tracking-[0.06em] ${SIZES[size] || SIZES.md} ${className}`}
      style={{
        color: accent,
        borderColor: pending ? 'rgba(255,255,255,0.14)' : `${accent}55`,
        background: pending
          ? 'rgba(255,255,255,0.03)'
          : `linear-gradient(145deg, ${accent}26, rgba(9,10,12,0.7) 65%)`,
        fontFamily: '"Bebas Neue", Impact, sans-serif',
      }}
      aria-hidden="true"
    >
      {monogram}
    </span>
  );
}

export function ApexLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#f23b31" />
      <path d="M11 28.5 20 10l9 18.5h-5.1L20 20.2l-3.9 8.3H11Z" fill="#fff" />
      <path d="M16.4 25.2h7.2l1.7 3.3h-10.6l1.7-3.3Z" fill="#fff" opacity=".85" />
    </svg>
  );
}

export function BrandWordmark({ compact = false }) {
  return (
    <span className="flex items-center gap-1.5 leading-none">
      <span className="font-display text-[1.7rem] tracking-[0.05em] text-bone-50">APEX</span>
      {!compact && (
        <span className="mt-0.5 font-mono text-[9px] font-medium uppercase tracking-wider3 text-bone-400">
          GARAGE
        </span>
      )}
    </span>
  );
}

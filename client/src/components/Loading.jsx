import React from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5', label = 'Loading' }) {
  return (
    <span className="inline-flex items-center gap-2 text-bone-300" role="status" aria-live="polite">
      <Loader2 className={`${className} animate-spin`} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoader({ label = 'Warming up the showroom…' }) {
  return (
    <div className="flex min-h-[62vh] flex-col items-center justify-center gap-5 px-6 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-white/10" />
        <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-rosso-500" />
        <span className="h-2 w-2 rounded-full bg-rosso-500" />
      </div>
      <p className="font-mono text-[11px] uppercase tracking-wider2 text-bone-400">{label}</p>
    </div>
  );
}

export function ErrorState({ title = 'Could not load this view', error, onRetry, className = '', as: Heading = 'h2' }) {
  const message = error?.message || 'The request failed unexpectedly.';
  return (
    <div className={`panel mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center ${className}`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-rosso-500/30 bg-rosso-500/10 text-rosso-400">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <Heading className="mt-5 font-display text-3xl tracking-wide text-bone-50">{title}</Heading>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-bone-400">{message}</p>
      {onRetry && (
        <button type="button" className="btn-secondary mt-6" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.05] ${className}`} aria-hidden="true" />;
}

export function CarCardSkeleton() {
  return (
    <div className="panel overflow-hidden">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </div>
    </div>
  );
}

export function CarGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading vehicles" role="status">
      {Array.from({ length: count }).map((_, i) => (
        <CarCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, intro, action, align = 'left', className = '' }) {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col gap-5 ${centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'} ${className}`}
    >
      <div className={`max-w-2xl ${centered ? 'mx-auto' : ''}`}>
        {eyebrow && (
          <div className={`flex items-center gap-2.5 ${centered ? 'justify-center' : ''}`}>
            <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
            <span className="label-mono text-rosso-400">{eyebrow}</span>
          </div>
        )}
        <h2 className="display-lg mt-3">{title}</h2>
        {intro && <p className="mt-4 text-[15px] leading-relaxed text-bone-400">{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatusChip({ tone = 'neutral', children, className = '' }) {
  const tones = {
    neutral: 'border-white/10 bg-white/[0.04] text-bone-300',
    verified: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    pending: 'border-champagne-400/30 bg-champagne-400/10 text-champagne-300',
    accent: 'border-rosso-500/30 bg-rosso-500/10 text-rosso-400',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

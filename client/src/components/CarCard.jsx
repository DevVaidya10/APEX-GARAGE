import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, BookmarkCheck, Plus, Check, Volume2, VolumeX, Armchair } from 'lucide-react';
import { formatNumber, formatSeconds } from '../lib/format.js';
import { useGarage } from '../lib/garage.jsx';

export default function CarCard({ car, className = '', compact = false }) {
  const { isSaved, toggleSaved, compare, toggleCompare } = useGarage();
  const [imgFailed, setImgFailed] = useState(false);
  const saved = isSaved(car.id);
  const inCompare = compare.includes(car.id);
  const compareFull = compare[0] && compare[1] && !inCompare;
  const image = car.heroImage || car.gallery?.find((g) => g.view === 'hero')?.src || car.gallery?.[0]?.src;

  return (
    <article
      data-testid="car-card"
      data-car-id={car.id}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/80 shadow-inset transition duration-500 hover:-translate-y-1 hover:border-white/20 hover:shadow-card ${className}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-ink-800 to-ink-950">
        {image && !imgFailed ? (
          <img
            src={image}
            alt={`${car.fullName} — three-quarter showroom render`}
            loading="lazy"
            decoding="async"
            width="1600"
            height="1000"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span
              className="font-display text-8xl tracking-wide opacity-30"
              style={{ color: car.accent || '#d8b87f' }}
              aria-hidden="true"
            >
              {car.brandName?.slice(0, 3).toUpperCase() || 'CAR'}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-ink-950/30" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-950/70 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-bone-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: car.accent || '#f23b31' }} aria-hidden="true" />
            {car.brandName} · {car.metrics?.modelYear ?? car.year}
          </span>
        </div>

        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleSaved(car.id, car.fullName)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
              saved
                ? 'border-rosso-500/60 bg-rosso-500 text-white'
                : 'border-white/15 bg-ink-950/60 text-bone-200 hover:border-white/35 hover:text-white'
            }`}
            aria-label={saved ? `Remove ${car.fullName} from your garage` : `Save ${car.fullName} to your garage`}
            aria-pressed={saved}
            title={saved ? 'Saved to your garage' : 'Save to garage'}
          >
            {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(car.id, car.fullName)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
              inCompare
                ? 'border-white/70 bg-white text-ink-950'
                : 'border-white/15 bg-ink-950/60 text-bone-200 hover:border-white/35 hover:text-white'
            }`}
            aria-label={
              inCompare
                ? `Remove ${car.fullName} from comparison`
                : `Add ${car.fullName} to comparison${compareFull ? ' (replaces vehicle B)' : ''}`
            }
            aria-pressed={inCompare}
            title={inCompare ? 'In comparison' : compareFull ? 'Add to comparison (replaces vehicle B)' : 'Add to comparison'}
          >
            {inCompare ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>

        <div className="absolute bottom-3 left-3.5 z-10 flex items-center gap-1.5">
          <span className="rounded-full border border-white/10 bg-ink-950/65 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-300 backdrop-blur-md">
            {car.category}
          </span>
          {car.interiorAvailable && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-champagne-400/30 bg-ink-950/65 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-champagne-300 backdrop-blur-md"
              title="Calibrated interior camera view available in the Inspection Studio"
            >
              <Armchair className="h-3 w-3" aria-hidden="true" /> Interior 3D
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 backdrop-blur-md ${
              car.audioAvailable
                ? 'border-emerald-400/25 bg-ink-950/65 text-emerald-300'
                : 'border-white/10 bg-ink-950/65 text-bone-500'
            }`}
            title={car.audioAvailable ? 'Licensed vehicle-specific recording available' : 'Authentic recording currently unavailable'}
          >
            {car.audioAvailable ? <Volume2 className="h-3 w-3" aria-hidden="true" /> : <VolumeX className="h-3 w-3" aria-hidden="true" />}
            {car.audioAvailable ? 'Audio' : 'No audio'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="label-mono" style={{ color: car.accent || undefined }}>
            {car.brandName}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">{car.modelYears}</span>
        </div>
        <h3 className="mt-2 font-display text-[2rem] leading-[0.95] tracking-wide text-bone-50">
          <Link
            to={`/cars/${car.id}`}
            className="outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-rosso-400"
          >
            {car.name}
          </Link>
        </h3>
        {!compact && <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-bone-400">{car.tagline}</p>}

        <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.07] border-t border-white/[0.07] pt-4">
          <div className="pr-3">
            <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Power</div>
            <div className="mt-1 font-display text-2xl leading-none text-bone-50">
              {formatNumber(car.metrics?.powerPs)}
              <span className="ml-1 font-sans text-[10px] font-semibold uppercase tracking-wider text-bone-400">PS</span>
            </div>
          </div>
          <div className="px-3">
            <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">0–100</div>
            <div className="mt-1 font-display text-2xl leading-none text-bone-50">{formatSeconds(car.metrics?.zeroTo100)}</div>
          </div>
          <div className="pl-3">
            <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">V-max</div>
            <div className="mt-1 font-display text-2xl leading-none text-bone-50">
              {car.metrics?.topSpeedKph ?? '—'}
              <span className="ml-1 font-sans text-[10px] font-semibold uppercase tracking-wider text-bone-400">km/h</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-medium text-bone-400">{car.engineSummary}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-wider2 text-bone-200 transition group-hover:text-rosso-400">
            Explore <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Clock3, MapPin, CalendarDays, Volume2, ShieldAlert } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import BrandMark from '../components/BrandMark.jsx';
import { ErrorState, PageLoader, StatusChip } from '../components/Loading.jsx';

const FILTERS = [
  { id: 'all', label: 'All marques' },
  { id: 'verified', label: 'Verified' },
  { id: 'pending', label: 'Asset pending' },
];

export default function Manufacturers() {
  usePageTitle('Manufacturers');
  const brandsReq = useApi((signal) => api.brands({ signal }), []);
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const [filter, setFilter] = useState('all');

  const brands = brandsReq.data?.data || [];
  const cars = carsReq.data?.data || [];
  const verified = brands.filter((b) => b.status === 'verified');
  const pending = brands.filter((b) => b.status === 'asset-pending');

  const carsByBrand = useMemo(() => {
    const map = {};
    for (const c of cars) {
      if (!map[c.brandId]) map[c.brandId] = [];
      map[c.brandId].push(c);
    }
    return map;
  }, [cars]);

  const showVerified = filter === 'all' || filter === 'verified';
  const showPending = filter === 'all' || filter === 'pending';
  const loading = brandsReq.loading && !brandsReq.data;

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="grid gap-8 border-b border-white/[0.07] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Manufacturers</span>
            </div>
            <h1 className="display-xl mt-4">THE MARQUES.</h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone-400">
              Ten marques are mapped in the archive. Four have vehicles that passed every verification gate — real
              production car, named creator, traceable source, commercial-use licence and stored checksum. The other
              six are visibly marked <span className="text-champagne-300">asset-pending</span>, each with the exact
              reason and what we still need. We never pad the grid with placeholders.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] px-5 py-4">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <div className="mt-2 font-display text-5xl leading-none tracking-wide text-bone-50">{brandsReq.data?.verifiedCount ?? '—'}</div>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider2 text-emerald-300/90">Verified marques</div>
            </div>
            <div className="rounded-2xl border border-champagne-400/20 bg-champagne-400/[0.05] px-5 py-4">
              <ShieldAlert className="h-4 w-4 text-champagne-300" aria-hidden="true" />
              <div className="mt-2 font-display text-5xl leading-none tracking-wide text-bone-50">{brandsReq.data?.pendingCount ?? '—'}</div>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider2 text-champagne-300/90">Asset pending</div>
            </div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter manufacturers">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              const count = f.id === 'all' ? brands.length : f.id === 'verified' ? verified.length : pending.length;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  data-testid={`brand-filter-${f.id}`}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-wider2 transition ${
                    active
                      ? 'border-transparent bg-white text-ink-950'
                      : 'border-white/12 bg-white/[0.03] text-bone-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {f.label}
                  <span className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] ${active ? 'bg-ink-950/10 text-ink-950' : 'bg-white/10 text-bone-300'}`}>
                    {brands.length ? count : '·'}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
            {cars.length} verified vehicles across {verified.length} marques
          </span>
        </div>

        {loading && <PageLoader label="Loading the marques…" />}
        {brandsReq.error && !brandsReq.data && (
          <div className="mt-12">
            <ErrorState title="Could not load manufacturers" error={brandsReq.error} onRetry={brandsReq.retry} />
          </div>
        )}

        {/* Verified marques */}
        {showVerified && verified.length > 0 && (
          <section className="mt-10" aria-label="Verified marques">
            <div className="grid gap-6 lg:grid-cols-2">
              {verified.map((brand) => {
                const brandCars = carsByBrand[brand.id] || [];
                return (
                  <article
                    key={brand.id}
                    data-testid="brand-card-verified"
                    data-brand-id={brand.id}
                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/80 shadow-inset transition duration-500 hover:border-white/20 hover:shadow-card"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-[0.14]"
                      style={{ background: `radial-gradient(120% 100% at 15% 0%, ${brand.accent} 0%, transparent 70%)` }}
                      aria-hidden="true"
                    />
                    <div className="relative flex flex-1 flex-col p-6 sm:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <BrandMark brand={brand} size="lg" />
                          <div>
                            <h2 className="font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">{brand.name}</h2>
                            <div className="mt-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">{brand.legalName}</div>
                          </div>
                        </div>
                        <StatusChip tone="verified">Verified</StatusChip>
                      </div>

                      <p className="mt-5 font-display text-2xl leading-tight tracking-wide" style={{ color: brand.accent }}>
                        {brand.tagline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-bone-400">{brand.description}</p>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {brand.focus.map((f) => (
                          <span key={f} className="chip !py-1 !text-[10px]">{f}</span>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] pt-4 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3 w-3 text-bone-500" aria-hidden="true" /> {brand.headquarters}</span>
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3 w-3 text-bone-500" aria-hidden="true" /> Founded {brand.founded}</span>
                      </div>

                      {/* Vehicle thumbnails */}
                      {brandCars.length > 0 && (
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                          {brandCars.map((car) => (
                            <Link
                              key={car.id}
                              to={`/cars/${car.id}`}
                              className="group/car relative overflow-hidden rounded-2xl border border-white/10 bg-ink-950/60 transition hover:border-white/25"
                            >
                              <div className="aspect-[16/10] overflow-hidden">
                                <img
                                  src={car.heroImage}
                                  alt={`${car.fullName} showroom render`}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition duration-700 group-hover/car:scale-105"
                                />
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-3">
                                <div className="truncate font-display text-lg leading-none tracking-wide text-bone-50">{car.name}</div>
                                <div className="mt-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-300">
                                  {car.metrics?.powerPs} PS · {car.audioAvailable ? 'Audio' : 'No audio'}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
                          <span className="inline-flex items-center gap-1.5 text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {brand.verifiedModelCount} verified {brand.verifiedModelCount === 1 ? 'model' : 'models'}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Volume2 className="h-3 w-3 text-bone-500" aria-hidden="true" /> {brand.audioArchiveCount} audio {brand.audioArchiveCount === 1 ? 'archive' : 'archives'}
                          </span>
                        </div>
                        <Link to={`/manufacturers/${brand.id}`} className="btn-secondary !px-4 !py-2.5" data-testid={`brand-link-${brand.id}`}>
                          Explore {brand.name} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Pending marques */}
        {showPending && pending.length > 0 && (
          <section className="mt-14" aria-label="Asset-pending marques">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="label-mono text-champagne-400">No verified model yet</div>
                <h2 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">ASSET-PENDING MARQUES</h2>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-bone-400">
                A marque is marked asset-pending when no 3D model and vehicle-specific recording have passed our
                verification gate. Each card states the reason — no generic or mismatched car is ever substituted.
              </p>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {pending.map((brand) => (
                <article
                  key={brand.id}
                  data-testid="brand-card-pending"
                  data-brand-id={brand.id}
                  className="flex flex-col rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-5 transition hover:border-champagne-400/35 hover:bg-white/[0.035] sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BrandMark brand={brand} size="md" />
                      <div>
                        <h3 className="font-display text-3xl leading-none tracking-wide text-bone-50">{brand.name}</h3>
                        <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          {brand.country} · est. {brand.founded}
                        </div>
                      </div>
                    </div>
                    <StatusChip tone="pending"><Clock3 className="h-3 w-3" aria-hidden="true" /> Pending</StatusChip>
                  </div>
                  <p className="mt-4 line-clamp-4 text-[13px] leading-relaxed text-bone-400">{brand.pendingReason}</p>
                  {brand.targetModels?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {brand.targetModels.slice(0, 3).map((m) => (
                        <span key={m} className="rounded-full border border-white/10 bg-ink-950/50 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-5 flex-1" />
                  <Link
                    to={`/manufacturers/${brand.id}`}
                    data-testid={`brand-link-${brand.id}`}
                    className="inline-flex items-center justify-between gap-2 border-t border-white/[0.07] pt-4 text-[11px] font-bold uppercase tracking-wider2 text-champagne-300 transition hover:text-champagne-200"
                  >
                    Why {brand.name} is pending
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

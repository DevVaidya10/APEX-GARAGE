import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, SlidersHorizontal, ArrowUpRight, Armchair, Volume2, VolumeX, RotateCcw, CircleDot } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import CarCard from '../components/CarCard.jsx';
import { CarGridSkeleton, ErrorState } from '../components/Loading.jsx';

const SORT_LABELS = {
  featured: 'Featured order',
  'power-desc': 'Power: high → low',
  'power-asc': 'Power: low → high',
  'zeroTo100-asc': '0–100 km/h: quickest first',
  'weight-asc': 'Weight: lightest first',
  'topSpeed-desc': 'Top speed: highest first',
  newest: 'Newest first',
  oldest: 'Oldest first',
  'name-asc': 'Name: A → Z',
  'name-desc': 'Name: Z → A',
};

const INDUCTION_OPTIONS = [
  { value: '', label: 'Any induction' },
  { value: 'naturally aspirated', label: 'Naturally aspirated' },
  { value: 'twin-turbo', label: 'Twin-turbo' },
  { value: 'plug-in hybrid', label: 'Plug-in hybrid' },
];

const AUDIO_OPTIONS = [
  { value: '', label: 'Any audio' },
  { value: 'available', label: 'Recording available' },
  { value: 'unavailable', label: 'Recording unavailable' },
];

function Select({ id, label, value, onChange, children, testId }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <select
        id={id}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none rounded-full border border-white/12 bg-ink-950/70 py-2.5 pl-4 pr-9 text-[12px] font-semibold text-bone-100 outline-none transition hover:border-white/25 focus:border-rosso-500"
      >
        {children}
      </select>
      <svg className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-bone-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 1 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

export default function Collection() {
  usePageTitle('Vehicle Collection');
  const [params, setParams] = useSearchParams();
  const brandsReq = useApi((signal) => api.brands({ signal }), []);
  const brands = brandsReq.data?.data || [];
  const verifiedBrands = brands.filter((b) => b.status === 'verified');

  const qParam = params.get('q') || '';
  const brand = params.get('brand') || '';
  const category = params.get('category') || '';
  const induction = params.get('induction') || '';
  const audio = params.get('audio') || '';
  const interior = params.get('interior') || '';
  const sort = params.get('sort') || 'featured';

  const [searchInput, setSearchInput] = useState(qParam);
  const lastPushedQ = useRef(qParam);

  // Keep the input in sync when filters are cleared or a link changes ?q=.
  useEffect(() => {
    if (qParam !== lastPushedQ.current) {
      lastPushedQ.current = qParam;
      setSearchInput(qParam);
    }
  }, [qParam]);

  // Debounced search → URL.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === qParam) return undefined;
    const t = setTimeout(() => {
      lastPushedQ.current = trimmed;
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) next.set('q', trimmed);
          else next.delete('q');
          return next;
        },
        { replace: true }
      );
    }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const updateParam = useCallback(
    (key, value) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value === null || value === undefined || value === '') next.delete(key);
          else next.set(key, value);
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const apiParams = useMemo(() => {
    const obj = {};
    if (qParam) obj.q = qParam;
    if (brand) obj.brand = brand;
    if (category) obj.category = category;
    if (induction) obj.induction = induction;
    if (audio) obj.audio = audio;
    if (interior) obj.interior = interior;
    if (sort && sort !== 'featured') obj.sort = sort;
    return obj;
  }, [qParam, brand, category, induction, audio, interior, sort]);
  const apiKey = JSON.stringify(apiParams);

  const carsReq = useApi((signal) => api.cars(JSON.parse(apiKey), { signal }), [apiKey]);
  const cars = carsReq.data?.data || [];
  const total = carsReq.data?.total ?? 0;
  const filterMeta = carsReq.data?.meta?.filters || { categories: [], inductions: [], brands: [], sorts: [] };

  const activeFilters = [
    qParam && { key: 'q', label: `Search: “${qParam}”` },
    brand && { key: 'brand', label: `Brand: ${brands.find((b) => b.id === brand)?.name || brand}` },
    category && { key: 'category', label: `Category: ${category}` },
    induction && { key: 'induction', label: `Induction: ${INDUCTION_OPTIONS.find((o) => o.value === induction)?.label || induction}` },
    audio && { key: 'audio', label: audio === 'available' ? 'Recording available' : 'Recording unavailable' },
    interior && { key: 'interior', label: 'Interior 3D only' },
  ].filter(Boolean);

  const resetAll = () => {
    lastPushedQ.current = '';
    setSearchInput('');
    const next = new URLSearchParams();
    if (sort && sort !== 'featured') next.set('sort', sort);
    setParams(next, { replace: true });
  };

  const brandCounts = useMemo(() => {
    const map = {};
    for (const c of cars) map[c.brandId] = (map[c.brandId] || 0) + 1;
    return map;
  }, [cars]);

  const showSkeleton = carsReq.loading && !carsReq.data;

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-8 border-b border-white/[0.07] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Vehicle Collection</span>
            </div>
            <h1 className="display-xl mt-4">THE COLLECTION.</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-bone-400">
              Every verified production car in the showroom, filterable by marque, body style, powertrain, audio archive
              and 3D interior. Sort by the numbers that matter — and open any car for its sourced specification sheet.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-6">
            <div>
              <div className="font-display text-6xl leading-none tracking-wide text-bone-50" data-testid="collection-total">
                {carsReq.data ? String(carsReq.data.count).padStart(2, '0') : '—'}
                <span className="text-2xl text-bone-500"> / {total ? String(total).padStart(2, '0') : '—'}</span>
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">Vehicles shown / verified total</div>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <section className="mt-8" aria-label="Filter vehicles">
          <div className="panel p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-500" aria-hidden="true" />
                <label htmlFor="collection-search" className="sr-only">Search vehicles</label>
                <input
                  id="collection-search"
                  data-testid="collection-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by model, engine, drivetrain…"
                  autoComplete="off"
                  className="w-full rounded-full border border-white/12 bg-ink-950/70 py-2.5 pl-11 pr-10 text-sm text-bone-50 placeholder:text-bone-500 outline-none transition focus:border-rosso-500"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-bone-500 transition hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:items-center">
                <Select id="filter-category" label="Category" value={category} onChange={(v) => updateParam('category', v)} testId="filter-category">
                  <option value="">All categories</option>
                  {(filterMeta.categories || []).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
                <Select id="filter-induction" label="Induction" value={induction} onChange={(v) => updateParam('induction', v)} testId="filter-induction">
                  {INDUCTION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
                <Select id="filter-audio" label="Audio" value={audio} onChange={(v) => updateParam('audio', v)} testId="filter-audio">
                  {AUDIO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
                <Select id="filter-sort" label="Sort" value={sort} onChange={(v) => updateParam('sort', v === 'featured' ? '' : v)} testId="filter-sort">
                  {(filterMeta.sorts?.length ? filterMeta.sorts : Object.keys(SORT_LABELS)).map((s) => (
                    <option key={s} value={s}>{SORT_LABELS[s] || s}</option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Brand chips + interior toggle */}
            <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.07] pt-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by brand">
                <button
                  type="button"
                  onClick={() => updateParam('brand', '')}
                  aria-pressed={!brand}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider2 transition ${
                    !brand ? 'border-transparent bg-white text-ink-950' : 'border-white/12 bg-white/[0.03] text-bone-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  All brands
                </button>
                {verifiedBrands.map((b) => {
                  const active = brand === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => updateParam('brand', active ? '' : b.id)}
                      aria-pressed={active}
                      data-testid={`brand-chip-${b.id}`}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider2 transition ${
                        active ? 'border-transparent text-ink-950' : 'border-white/12 bg-white/[0.03] text-bone-300 hover:border-white/30 hover:text-white'
                      }`}
                      style={active ? { background: b.accent } : undefined}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: active ? '#090a0c' : b.accent }} aria-hidden="true" />
                      {b.name}
                      <span className={active ? 'text-ink-950/60' : 'text-bone-500'}>{b.verifiedModelCount}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateParam('interior', interior ? '' : '1')}
                  aria-pressed={Boolean(interior)}
                  data-testid="filter-interior"
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[10px] font-medium uppercase tracking-wider2 transition ${
                    interior
                      ? 'border-champagne-400/50 bg-champagne-400/15 text-champagne-200'
                      : 'border-white/12 bg-white/[0.03] text-bone-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <Armchair className="h-3.5 w-3.5" aria-hidden="true" /> Interior 3D only
                </button>
              </div>
            </div>

            {/* Active filters */}
            {activeFilters.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
                  <SlidersHorizontal className="h-3 w-3" aria-hidden="true" /> Active
                </span>
                {activeFilters.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => {
                      if (f.key === 'q') setSearchInput('');
                      updateParam(f.key, '');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-bone-100 transition hover:border-rosso-500/50 hover:bg-rosso-500/10"
                  >
                    {f.label}
                    <X className="h-3 w-3 text-bone-400" aria-hidden="true" />
                  </button>
                ))}
                <button type="button" onClick={resetAll} className="ml-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-rosso-400 transition hover:text-rosso-300">
                  <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset all
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Results */}
        <section className="mt-10" aria-live="polite">
          {carsReq.error && !carsReq.data ? (
            <ErrorState title="Could not load the collection" error={carsReq.error} onRetry={carsReq.retry} />
          ) : showSkeleton ? (
            <CarGridSkeleton count={6} />
          ) : cars.length === 0 ? (
            <div className="panel flex flex-col items-center px-6 py-16 text-center" data-testid="collection-empty">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-bone-400">
                <Search className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-4xl tracking-wide text-bone-50">NO CARS MATCH THOSE FILTERS</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-bone-400">
                We only list verified production vehicles, so the grid is deliberately small. Try removing a filter or
                searching for a broader term.
              </p>
              <button type="button" onClick={resetAll} className="btn-primary mt-6">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset all filters
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500" data-testid="collection-summary">
                  Showing {cars.length} of {total} verified {total === 1 ? 'vehicle' : 'vehicles'}
                  {carsReq.loading && <span className="ml-2 text-rosso-400">updating…</span>}
                </p>
                <p className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-500 sm:flex">
                  <CircleDot className="h-3 w-3 text-emerald-400" aria-hidden="true" /> Every model downloaded &amp; checksummed
                </p>
              </div>
              <div
                className={`grid gap-6 transition-opacity duration-300 md:grid-cols-2 xl:grid-cols-3 ${carsReq.loading ? 'opacity-60' : 'opacity-100'}`}
                data-testid="collection-grid"
              >
                {cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            </>
          )}
        </section>

        {/* Cross links */}
        <div className="mt-16 grid gap-4 md:grid-cols-2">
          <Link to="/studio" className="group panel flex items-center justify-between gap-4 p-6 transition hover:border-white/25">
            <div>
              <div className="label-mono text-rosso-400">Inspection Studio</div>
              <div className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">ORBIT THEM IN 3D</div>
              <p className="mt-2 text-sm text-bone-400">Every car here has a verified model, hotspots and camera presets.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
          </Link>
          <Link to="/compare" className="group panel flex items-center justify-between gap-4 p-6 transition hover:border-white/25">
            <div>
              <div className="label-mono text-rosso-400">Comparison</div>
              <div className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">PUT TWO SIDE BY SIDE</div>
              <p className="mt-2 text-sm text-bone-400">Charts, percentile profile and a row-by-row sourced spec table.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

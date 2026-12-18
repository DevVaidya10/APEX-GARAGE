import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  History,
  ArrowLeftRight,
  ArrowRight,
  Trash2,
  Repeat2,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { useGarage } from '../lib/garage.jsx';
import { formatNumber, formatSeconds } from '../lib/format.js';
import CarCard from '../components/CarCard.jsx';
import { CarGridSkeleton, ErrorState, PageLoader, SectionHeading, StatusChip } from '../components/Loading.jsx';

const STARTER_IDS = ['ferrari-458-italia', 'lamborghini-temerario', 'bmw-m3-g80'];

function CompareSlot({ index, carId, cars, otherId, onChange }) {
  const label = index === 0 ? 'Vehicle A' : 'Vehicle B';
  const car = cars.find((c) => c.id === carId) || null;
  return (
    <div className="relative flex-1 rounded-2xl border border-white/10 bg-ink-950/55 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-wider2 text-rosso-400">{label}</span>
        {car && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500 transition hover:text-white"
          >
            Clear
          </button>
        )}
      </div>
      <label className="sr-only" htmlFor={`compare-slot-${index}`}>
        Choose {label}
      </label>
      <select
        id={`compare-slot-${index}`}
        data-testid={`garage-compare-slot-${index}`}
        value={carId || ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="mt-3 w-full cursor-pointer rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm font-semibold text-bone-50 outline-none transition focus:border-rosso-500"
      >
        <option value="">Select a vehicle…</option>
        {cars.map((c) => (
          <option key={c.id} value={c.id} disabled={c.id === otherId}>
            {c.fullName}
          </option>
        ))}
      </select>
      {car ? (
        <div className="mt-4 flex items-center gap-3">
          <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-ink-900">
            <img src={car.heroImage} alt="" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-xl leading-none tracking-wide text-bone-50">{car.name}</div>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">
              <span>{formatNumber(car.metrics?.powerPs)} PS</span>
              <span>{formatSeconds(car.metrics?.zeroTo100)} 0–100</span>
              <span>{car.metrics?.topSpeedKph ?? '—'} km/h</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex h-16 items-center justify-center rounded-xl border border-dashed border-white/10 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
          Empty slot
        </div>
      )}
    </div>
  );
}

export default function VirtualGarage() {
  usePageTitle('Virtual Garage');
  const garage = useGarage();
  const { saved, recent, compare, setCompareSlot, clearCompare, clearRecent } = garage;
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const cars = carsReq.data?.data || [];
  const total = carsReq.data?.total ?? cars.length;

  const byId = useMemo(() => Object.fromEntries(cars.map((c) => [c.id, c])), [cars]);
  const savedCars = useMemo(() => saved.map((id) => byId[id]).filter(Boolean), [saved, byId]);
  const recentCars = useMemo(
    () =>
      recent
        .map((id) => byId[id])
        .filter(Boolean)
        .filter((c) => !saved.includes(c.id)),
    [recent, byId, saved]
  );
  const starters = useMemo(() => STARTER_IDS.map((id) => byId[id]).filter(Boolean), [byId]);
  const ready = Boolean(compare[0] && compare[1] && compare[0] !== compare[1]);

  const swap = () => {
    setCompareSlot(0, compare[1]);
    setCompareSlot(1, compare[0]);
  };

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-8 border-b border-white/[0.07] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Virtual Garage</span>
            </div>
            <h1 className="display-xl mt-4">YOUR PRIVATE COLLECTION.</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-bone-400">
              Bookmark the cars you want to return to, pick two for a head-to-head comparison and retrace your recent
              inspections. Your garage lives only in this browser — no account, no tracking, no server-side profile.
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-3">
            {[
              { value: saved.length, label: 'Saved', icon: Bookmark },
              { value: recent.length, label: 'Recent', icon: History },
              { value: [compare[0], compare[1]].filter(Boolean).length, label: 'In compare', icon: ArrowLeftRight },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-ink-850/70 px-4 py-3.5">
                <s.icon className="h-3.5 w-3.5 text-rosso-400" aria-hidden="true" />
                <div className="mt-2 font-display text-4xl leading-none tracking-wide text-bone-50">{s.value}</div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {carsReq.loading && !carsReq.data && <PageLoader label="Opening your garage…" />}
        {carsReq.error && (
          <div className="mt-12">
            <ErrorState title="Garage temporarily locked" error={carsReq.error} onRetry={carsReq.retry} />
          </div>
        )}

        {cars.length > 0 && (
          <>
            {/* Saved */}
            <section className="pt-12 sm:pt-16" aria-labelledby="saved-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label-mono text-rosso-400">Saved vehicles</div>
                  <h2 id="saved-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                    BOOKMARKED CARS
                  </h2>
                </div>
                {savedCars.length > 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
                    {savedCars.length} of {total} vehicles
                  </span>
                )}
              </div>

              {savedCars.length === 0 ? (
                <div className="panel mt-6 flex flex-col items-center px-6 py-12 text-center sm:py-14">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-rosso-400">
                    <Bookmark className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-3xl tracking-wide text-bone-50">NOTHING SAVED YET</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-bone-400">
                    Tap the bookmark icon on any vehicle card or detail page and it will appear here for your next
                    visit.
                  </p>
                  <Link to="/collection" className="btn-primary mt-6">
                    Browse the collection <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3" data-testid="saved-grid">
                  {savedCars.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              )}
            </section>

            {/* Compare builder */}
            <section className="mt-16 sm:mt-20" aria-labelledby="compare-builder-heading">
              <div className="panel relative overflow-hidden p-6 sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-rosso-500/15 blur-3xl" aria-hidden="true" />
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="label-mono text-rosso-400">Head-to-head builder</div>
                    <h2 id="compare-builder-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                      PICK TWO. WE DO THE MATH.
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-bone-400">
                      Choose any two verified vehicles. Wins are awarded only where both cars have a sourced value, and
                      missing data is shown as “Not available” rather than guessed.
                    </p>
                  </div>
                  {ready && (
                    <Link
                      to={`/compare?first=${compare[0]}&second=${compare[1]}`}
                      className="btn-primary shrink-0"
                      data-testid="garage-open-compare"
                    >
                      <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Open comparison
                    </Link>
                  )}
                </div>

                <div className="relative mt-7 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
                  <CompareSlot index={0} carId={compare[0]} otherId={compare[1]} cars={cars} onChange={(id) => setCompareSlot(0, id)} />
                  <div className="flex items-center justify-center gap-2 lg:flex-col">
                    <button
                      type="button"
                      onClick={swap}
                      disabled={!compare[0] && !compare[1]}
                      className="icon-btn h-10 w-10 disabled:opacity-30"
                      aria-label="Swap vehicles A and B"
                      title="Swap vehicles"
                      data-testid="garage-swap"
                    >
                      <Repeat2 className="h-4 w-4 rotate-90 lg:rotate-0" aria-hidden="true" />
                    </button>
                    <span className="rounded-full border border-white/10 bg-ink-950/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">
                      vs
                    </span>
                  </div>
                  <CompareSlot index={1} carId={compare[1]} otherId={compare[0]} cars={cars} onChange={(id) => setCompareSlot(1, id)} />
                </div>

                <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
                    {ready
                      ? 'Both slots filled — ready to compare'
                      : compare[0] || compare[1]
                        ? 'Fill the second slot to unlock the comparison'
                        : 'Pick a vehicle for each slot'}
                  </span>
                  <button
                    type="button"
                    onClick={clearCompare}
                    disabled={!compare[0] && !compare[1]}
                    className="btn-ghost disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear selection
                  </button>
                </div>
              </div>
            </section>

            {/* Recent */}
            <section className="mt-16 sm:mt-20" aria-labelledby="recent-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label-mono text-rosso-400">Recently inspected</div>
                  <h2 id="recent-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                    BACK ON THE LIFT
                  </h2>
                </div>
                {recent.length > 0 && (
                  <button type="button" onClick={clearRecent} className="btn-ghost">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear history
                  </button>
                )}
              </div>

              {recentCars.length === 0 ? (
                <div className="panel mt-6 flex flex-col items-start gap-2 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 text-bone-400">
                    <Clock className="h-4 w-4 text-bone-500" aria-hidden="true" />
                    <p className="text-sm">
                      {recent.length > 0
                        ? 'Every car you have viewed recently is already saved in your garage.'
                        : 'Vehicles you open in the studio or collection will appear here.'}
                    </p>
                  </div>
                  <Link to="/collection" className="btn-ghost shrink-0">
                    Find a car <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="recent-list">
                  {recentCars.map((car) => (
                    <Link
                      key={car.id}
                      to={`/cars/${car.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-850/70 p-3 transition hover:border-white/25 hover:bg-ink-800/80"
                    >
                      <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-ink-900">
                        <img src={car.heroImage} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="label-mono" style={{ color: car.accent || undefined }}>{car.brandName}</div>
                        <div className="mt-0.5 truncate font-display text-2xl leading-none tracking-wide text-bone-50">{car.name}</div>
                        <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          {formatNumber(car.metrics?.powerPs)} PS · {car.modelYears}
                        </div>
                      </div>
                      <ArrowRight className="mr-2 h-4 w-4 shrink-0 text-bone-600 transition group-hover:translate-x-0.5 group-hover:text-rosso-400" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Starters */}
            {savedCars.length === 0 && starters.length > 0 && (
              <section className="mt-16 sm:mt-20">
                <SectionHeading
                  eyebrow="Good places to start"
                  title="THREE WORTH BOOKMARKING"
                  intro="New here? These three show the range of the collection — a naturally aspirated V8 icon, a 920 PS hybrid V8 and a 530 PS twin-turbo inline-six."
                />
                <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {starters.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              </section>
            )}

            {/* Trust note */}
            <div className="mt-16 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-bone-400">
                  <span className="font-semibold text-bone-200">Stored locally.</span> Saved cars, recent views and
                  comparison slots are kept in <code className="font-mono text-bone-300">localStorage</code> on this device
                  only. Clearing your browser data resets the garage.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusChip tone="verified"><Sparkles className="h-3 w-3" aria-hidden="true" /> No account needed</StatusChip>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

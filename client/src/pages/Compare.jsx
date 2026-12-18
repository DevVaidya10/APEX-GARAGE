import React, { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Repeat2,
  Check,
  Minus,
  Info,
  ArrowUpRight,
  ShieldCheck,
  BarChart3,
  ListChecks,
  Trophy,
  CircleDot,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { useGarage } from '../lib/garage.jsx';
import { formatNumber, formatSeconds, isMissing } from '../lib/format.js';
import CompareCharts, { pickCompareColors } from '../components/CompareCharts.jsx';
import { ErrorState, PageLoader, StatusChip } from '../components/Loading.jsx';

const DEFAULT_PAIR = ['ferrari-458-italia', 'bmw-m4-competition'];

function VehicleSelect({ slot, value, other, cars, onChange }) {
  const label = slot === 0 ? 'Vehicle A' : 'Vehicle B';
  const summary = cars.find((c) => c.id === value);
  return (
    <div className="relative flex-1 rounded-3xl border border-white/10 bg-ink-950/55 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-wider2 text-rosso-400">{label}</span>
        {summary && (
          <Link
            to={`/cars/${summary.id}`}
            className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-500 transition hover:text-white"
          >
            Vehicle page <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        )}
      </div>
      <label className="sr-only" htmlFor={`compare-select-${slot}`}>Choose {label}</label>
      <select
        id={`compare-select-${slot}`}
        data-testid={`compare-select-${slot}`}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-3 w-full cursor-pointer rounded-2xl border border-white/12 bg-ink-900 px-4 py-3 text-sm font-semibold text-bone-50 outline-none transition focus:border-rosso-500"
      >
        {!value && <option value="">Select a vehicle…</option>}
        {cars.map((c) => (
          <option key={c.id} value={c.id} disabled={c.id === other}>
            {c.fullName}
          </option>
        ))}
        {value && !summary && <option value={value}>{value}</option>}
      </select>

      {summary ? (
        <div className="mt-4 flex items-center gap-4">
          <div className="h-20 w-32 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-ink-900 sm:h-24 sm:w-40">
            <img src={summary.heroImage} alt={`${summary.fullName} showroom render`} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="label-mono" style={{ color: summary.accent }}>{summary.brandName}</div>
            <div className="mt-1 font-display text-2xl leading-[0.95] tracking-wide text-bone-50 sm:text-3xl">{summary.name}</div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
              <span>{formatNumber(summary.metrics?.powerPs)} PS</span>
              <span>{formatSeconds(summary.metrics?.zeroTo100)} 0–100</span>
              <span>{summary.metrics?.topSpeedKph ?? '—'} km/h</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex h-20 items-center justify-center rounded-2xl border border-dashed border-white/10 font-mono text-[10px] uppercase tracking-wider2 text-bone-500 sm:h-24">
          {value ? 'Loading vehicle…' : 'Empty slot'}
        </div>
      )}
    </div>
  );
}

function ValueCell({ value, winner, accent, label }) {
  const missing = isMissing(value);
  return (
    <div
      className={`flex items-center gap-1.5 px-4 py-3 text-[13px] sm:px-5 ${
        winner ? 'bg-emerald-400/[0.07] font-semibold text-emerald-200' : missing ? 'italic text-bone-500' : 'text-bone-100'
      }`}
    >
      {winner && (
        <span
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300"
          title={`${label} wins this row`}
        >
          <Check className="h-2.5 w-2.5" aria-hidden="true" />
        </span>
      )}
      <span className={winner ? '' : ''}>{value}</span>
    </div>
  );
}

export default function Compare() {
  usePageTitle('Compare Vehicles');
  const [searchParams, setSearchParams] = useSearchParams();
  const { compare: garageCompare } = useGarage();
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const cars = carsReq.data?.data || [];

  const firstParam = searchParams.get('first');
  const secondParam = searchParams.get('second');

  const pair = useMemo(() => {
    if (firstParam && secondParam) return [firstParam, secondParam];
    if (firstParam && !secondParam) return [firstParam, firstParam === DEFAULT_PAIR[0] ? DEFAULT_PAIR[1] : DEFAULT_PAIR[0]];
    if (!firstParam && secondParam) return [secondParam === DEFAULT_PAIR[0] ? DEFAULT_PAIR[1] : DEFAULT_PAIR[0], secondParam];
    if (garageCompare[0] && garageCompare[1] && garageCompare[0] !== garageCompare[1]) return [garageCompare[0], garageCompare[1]];
    return DEFAULT_PAIR;
  }, [firstParam, secondParam, garageCompare]);

  const [first, second] = pair;
  const same = first === second;

  // Keep the URL shareable: reflect the effective pair in the address bar.
  useEffect(() => {
    if (same && !firstParam && !secondParam) return;
    if (firstParam !== first || secondParam !== second) {
      setSearchParams({ first, second }, { replace: true });
    }
  }, [first, second, firstParam, secondParam, same, setSearchParams]);

  const compareReq = useApi(
    (signal) => api.compare(first, second, { signal }),
    [first, second],
    { enabled: Boolean(first && second && !same) }
  );
  const result = compareReq.data;
  const colors = useMemo(() => (result ? pickCompareColors(result.first, result.second) : null), [result]);

  const setSlot = (slot, id) => {
    if (slot === 0) setSearchParams({ first: id, second });
    else setSearchParams({ first, second: id });
  };
  const swap = () => setSearchParams({ first: second, second: first });
  const resetPair = () => setSearchParams({ first: DEFAULT_PAIR[0], second: DEFAULT_PAIR[1] });

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-8 border-b border-white/[0.07] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Comparison</span>
            </div>
            <h1 className="display-xl mt-4">HEAD TO HEAD.</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-bone-400">
              Two verified vehicles, one consistent method. Wins are awarded only where both cars have a sourced
              value, charts put the numbers in context, and anything missing is shown as “Not available” rather than
              guessed.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <StatusChip tone="verified"><ShieldCheck className="h-3 w-3" aria-hidden="true" /> Sourced values only</StatusChip>
            <StatusChip><Info className="h-3 w-3" aria-hidden="true" /> Missing data never wins</StatusChip>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          <VehicleSelect slot={0} value={first} other={second} cars={cars} onChange={(id) => setSlot(0, id)} />
          <div className="flex items-center justify-center gap-2 lg:flex-col">
            <button
              type="button"
              onClick={swap}
              className="icon-btn h-11 w-11"
              aria-label="Swap vehicles A and B"
              title="Swap vehicles"
              data-testid="compare-swap"
            >
              <Repeat2 className="h-4 w-4 rotate-90 lg:rotate-0" aria-hidden="true" />
            </button>
            <span className="rounded-full border border-white/10 bg-ink-950/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">vs</span>
          </div>
          <VehicleSelect slot={1} value={second} other={first} cars={cars} onChange={(id) => setSlot(1, id)} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
            {same ? 'Same vehicle selected in both slots — pick a different car in slot B.' : 'Selections are stored in the URL — copy the address to share this comparison.'}
          </p>
          <button type="button" onClick={resetPair} className="btn-ghost !py-2">
            <RotateCcwIcon /> Reset to 458 Italia vs M4 Competition
          </button>
        </div>

        {/* Body */}
        {same ? (
          <div className="panel mt-10 flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-rosso-400">
              <ArrowLeftRight className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-4xl tracking-wide text-bone-50">TWO DIFFERENT CARS, PLEASE</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-bone-400">
              Comparing a car with itself is not very revealing. Choose another vehicle in slot B — or reset to our
              default pairing.
            </p>
            <button type="button" onClick={resetPair} className="btn-primary mt-6">
              Reset pairing
            </button>
          </div>
        ) : compareReq.loading && !result ? (
          <PageLoader label="Running the numbers…" />
        ) : compareReq.error && !result ? (
          <div className="mt-10">
            <ErrorState
              title={compareReq.error?.status === 404 ? 'One of these vehicles was not found' : 'Could not build this comparison'}
              error={compareReq.error}
              onRetry={compareReq.retry}
            />
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={resetPair} className="btn-secondary">Reset to default pairing</button>
            </div>
          </div>
        ) : result ? (
          <div className={`mt-10 space-y-12 ${compareReq.loading ? 'opacity-60 transition-opacity' : ''}`}>
            {/* Verdict */}
            <section aria-label="Verdict summary" data-testid="compare-verdict">
              <div className="panel relative overflow-hidden p-6 sm:p-8">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1"
                  style={{ background: `linear-gradient(90deg, ${colors.first}, rgba(255,255,255,0.12), ${colors.second})` }}
                  aria-hidden="true"
                />
                <div className="grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
                  {[
                    { car: result.first, count: result.winSummary.firstCount, wins: result.winSummary.first, color: colors.first, side: 'first' },
                    { car: result.second, count: result.winSummary.secondCount, wins: result.winSummary.second, color: colors.second, side: 'second' },
                  ].map((entry, idx) => (
                    <React.Fragment key={entry.side}>
                      {idx === 1 && (
                        <div className="order-1 flex flex-col items-center gap-2 self-center lg:order-none">
                          <Trophy className="h-4 w-4 text-champagne-400" aria-hidden="true" />
                          <span className="rounded-full border border-white/15 bg-ink-950/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider2 text-bone-300">
                            {result.winSummary.ties.length} {result.winSummary.ties.length === 1 ? 'tie' : 'ties'}
                          </span>
                        </div>
                      )}
                      <div className={`${idx === 1 ? 'order-2 lg:order-none' : ''}`}>
                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider2" style={{ color: entry.color }}>
                          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} aria-hidden="true" />
                          Vehicle {idx === 0 ? 'A' : 'B'} · {entry.car.brandName}
                        </div>
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <Link to={`/cars/${entry.car.id}`} className="font-display text-4xl leading-none tracking-wide text-bone-50 transition hover:text-white sm:text-5xl">
                            {entry.car.fullName}
                          </Link>
                          <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">{entry.car.modelYears}</span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-bone-400">{entry.car.engineSummary}</p>
                        <div className="mt-5 flex items-baseline gap-3">
                          <span className="font-display text-6xl leading-none tracking-wide text-bone-50" data-testid={`wins-${entry.side}`}>{entry.count}</span>
                          <span className="max-w-[120px] font-mono text-[10px] uppercase leading-snug tracking-wider2 text-bone-400">
                            {entry.count === 1 ? 'category won' : 'categories won'}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.wins.length ? (
                            entry.wins.map((w) => (
                              <span key={w} className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-emerald-300">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" /> {w}
                              </span>
                            ))
                          ) : (
                            <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">No category wins</span>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {(result.winSummary.ties.length > 0 || result.winSummary.notCompared.length > 0) && (
                  <div className="mt-7 grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                    {result.winSummary.ties.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          <Minus className="h-3 w-3" aria-hidden="true" /> Tied categories
                        </div>
                        <p className="mt-1.5 text-[13px] text-bone-300">{result.winSummary.ties.join(' · ')}</p>
                      </div>
                    )}
                    {result.winSummary.notCompared.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          <Info className="h-3 w-3" aria-hidden="true" /> Not compared — missing verified data
                        </div>
                        <p className="mt-1.5 text-[13px] text-bone-300">{result.winSummary.notCompared.join(' · ')}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Charts */}
            <section aria-label="Charts">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                    <span className="label-mono text-rosso-400">Charts</span>
                  </div>
                  <h2 className="display-lg mt-3">THE SHAPE OF THE DIFFERENCE.</h2>
                </div>
                <BarChart3 className="hidden h-6 w-6 text-bone-600 sm:block" aria-hidden="true" />
              </div>
              <CompareCharts result={result} colors={colors} />
            </section>

            {/* Table */}
            <section aria-label="Specification comparison" data-testid="compare-table">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                    <span className="label-mono text-rosso-400">Specification table</span>
                  </div>
                  <h2 className="display-lg mt-3">EVERY ROW, SIDE BY SIDE.</h2>
                </div>
                <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
                  <span className="inline-flex items-center gap-1.5"><span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300"><Check className="h-2.5 w-2.5" aria-hidden="true" /></span> Category winner</span>
                  <span className="inline-flex items-center gap-1.5"><span className="italic normal-case tracking-normal text-bone-500">Not available</span> Unverified</span>
                </div>
              </div>

              <div className="space-y-6">
                {result.groups.map((group) => {
                  const rows = result.rows.filter((r) => r.group === group);
                  if (!rows.length) return null;
                  const firstWins = rows.filter((r) => r.winner === 'first').length;
                  const secondWins = rows.filter((r) => r.winner === 'second').length;
                  return (
                    <div key={group} className="panel overflow-hidden" data-testid={`compare-group-${group.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
                      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-4 sm:px-6">
                        <h3 className="font-display text-2xl leading-none tracking-wide text-bone-50 sm:text-3xl">{group}</h3>
                        <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          {firstWins} won by A · {secondWins} won by B
                        </span>
                      </header>

                      {/* Column headers (desktop) */}
                      <div className="hidden border-b border-white/[0.07] bg-white/[0.02] md:grid md:grid-cols-[1.05fr_1fr_1fr]">
                        <div className="px-5 py-3 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Specification</div>
                        {[
                          { car: result.first, color: colors.first, side: 'A' },
                          { car: result.second, color: colors.second, side: 'B' },
                        ].map((h) => (
                          <div key={h.side} className="flex items-center gap-2 px-5 py-3">
                            <span className="h-2 w-2 rounded-full" style={{ background: h.color }} aria-hidden="true" />
                            <span className="truncate font-mono text-[10px] font-medium uppercase tracking-wider2 text-bone-200">
                              {h.side} · {h.car.fullName}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="divide-y divide-white/[0.05]">
                        {rows.map((row) => (
                          <div key={row.id} className="grid md:grid-cols-[1.05fr_1fr_1fr]" data-testid={`compare-row-${row.id}`}>
                            <div className="px-4 pb-1 pt-3.5 sm:px-5 md:py-3">
                              <div className="text-[13px] font-medium text-bone-200">{row.label}</div>
                              {row.kind === 'numeric' && row.better && (
                                <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                                  {row.better === 'higher' ? 'Higher is better' : 'Lower is better'}
                                  {row.winner === 'tie' ? ' · tie' : ''}
                                </div>
                              )}
                              {row.note && <div className="mt-1 text-[11px] leading-relaxed text-bone-500">{row.note}</div>}
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 md:contents">
                              <div className={`border-l-0 md:border-l md:border-white/[0.05] ${row.winner === 'first' ? 'bg-emerald-400/[0.07]' : ''}`}>
                                <ValueCell value={row.first.display} winner={row.winner === 'first'} label={result.first.fullName} />
                              </div>
                              <div className={`border-l border-white/[0.05] ${row.winner === 'second' ? 'bg-emerald-400/[0.07]' : ''}`}>
                                <ValueCell value={row.second.display} winner={row.winner === 'second'} label={result.second.fullName} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-bone-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  A winner is declared only on numeric rows where both vehicles have a verified value; text rows are
                  information only. Weight bases follow each manufacturer’s headline figure (dry or DIN kerb), and
                  power-to-weight inherits that basis — compare those rows with care. Prices are historical launch
                  figures shown for context, not like-for-like.
                </span>
              </p>
            </section>

            {/* Footer verification links */}
            <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
                <CircleDot className="h-3 w-3 text-emerald-400" aria-hidden="true" /> Compare each spec sheet
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/cars/${result.first.id}#specifications`} className="btn-ghost">
                  {result.first.name} specs <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link to={`/cars/${result.second.id}#specifications`} className="btn-ghost">
                  {result.second.name} specs <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function RotateCcwIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

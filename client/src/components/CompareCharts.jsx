import React, { useMemo } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { Info, Check, TrendingUp, TrendingDown } from 'lucide-react';
import { formatNumber } from '../lib/format.js';

const FALLBACK_SECOND = '#4da3ff';

function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim());
  if (!m) return [128, 128, 128];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

function colorDistance(a, b) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

export function pickCompareColors(first, second) {
  const a = first?.accent || '#ff5a4f';
  let b = second?.accent || '#d8b87f';
  // Two cars from the same marque can share a near-identical accent; keep the
  // series distinguishable in charts.
  if (colorDistance(a, b) < 100) b = FALLBACK_SECOND;
  return { first: a, second: b };
}

function fmtValue(value, unit, digits = 0) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return 'Not available';
  return `${Number(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${unit ? ` ${unit}` : ''}`;
}

function RadarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-2xl border border-white/15 bg-ink-900/95 px-4 py-3 text-xs shadow-card backdrop-blur-xl">
      <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{row.metric}</div>
      <div className="mt-2 space-y-1.5">
        {payload.map((entry) => {
          const raw = entry.dataKey === 'first' ? row.firstRaw : row.secondRaw;
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-2 text-bone-300">
                <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} aria-hidden="true" />
                {row[`${entry.dataKey}Name`]}
              </span>
              <span className="font-mono text-bone-50">{raw === null || raw === undefined ? 'n/a' : `P${raw}`}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MetricDuel({ chart, colors, result }) {
  const a = chart.data[0];
  const b = chart.data[1];
  const av = typeof a.value === 'number' && Number.isFinite(a.value) ? a.value : null;
  const bv = typeof b.value === 'number' && Number.isFinite(b.value) ? b.value : null;
  const hasBoth = av !== null && bv !== null;
  const any = av !== null || bv !== null;
  const max = Math.max(av ?? 0, bv ?? 0) || 1;
  const barData = [{ name: chart.label, first: av, second: bv }];

  const valueOf = (v) => (v === null ? 'Not available' : `${formatNumber(v, chart.digits || 0)} ${chart.unit}`);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-ink-950/45 p-4 sm:p-5" data-testid={`compare-chart-${chart.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-display text-2xl leading-none tracking-wide text-bone-50">{chart.label}</div>
          <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
            {chart.unit} · {chart.lowerIsBetter ? 'lower is better' : 'higher is better'}
          </div>
        </div>
        {chart.winner === 'tie' && (
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">Tie</span>
        )}
      </div>

      {/* Explicit values for legibility (and screen readers) */}
      <div className="mt-4 space-y-2">
        {[
          { key: 'first', name: result.first.name, value: av, color: colors.first, win: chart.winner === 'first' },
          { key: 'second', name: result.second.name, value: bv, color: colors.second, win: chart.winner === 'second' },
        ].map((row) => (
          <div key={row.key} className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex min-w-0 items-center gap-2 text-bone-300">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: row.color }} aria-hidden="true" />
              <span className="truncate">{row.name}</span>
            </span>
            <span className={`flex shrink-0 items-center gap-1.5 font-mono text-xs ${row.value === null ? 'italic text-bone-500' : row.win ? 'font-medium text-emerald-300' : 'text-bone-100'}`}>
              {row.win && <Check className="h-3 w-3" aria-hidden="true" />}
              {valueOf(row.value)}
            </span>
          </div>
        ))}
      </div>

      {/* Bars */}
      <div className="mt-3 h-[72px] w-full" aria-hidden="true">
        {any ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={barData} margin={{ top: 4, right: 6, bottom: 4, left: 6 }} barGap={6}>
              <XAxis type="number" hide domain={[0, max * 1.02]} />
              <YAxis type="category" dataKey="name" hide width={1} />
              <Bar dataKey="first" barSize={16} radius={[0, 8, 8, 0]} isAnimationActive={false} fill={colors.first} background={{ fill: 'rgba(255,255,255,0.045)', radius: 8 }}>
                <Cell fill={colors.first} />
              </Bar>
              <Bar dataKey="second" barSize={16} radius={[0, 8, 8, 0]} isAnimationActive={false} fill={colors.second} background={{ fill: 'rgba(255,255,255,0.045)', radius: 8 }}>
                <Cell fill={colors.second} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
            Not verified for either vehicle
          </div>
        )}
      </div>
      {any && !hasBoth && (
        <p className="mt-2 text-[11px] leading-relaxed text-bone-500">
          No winner awarded — a verified value is missing for one of the two cars.
        </p>
      )}
    </div>
  );
}

export default function CompareCharts({ result, colors }) {
  const series = colors || pickCompareColors(result.first, result.second);

  const radarData = useMemo(
    () =>
      (result.profile || []).map((p) => ({
        metric: p.label,
        first: p.first ?? 0,
        second: p.second ?? 0,
        firstRaw: p.first,
        secondRaw: p.second,
        firstName: result.first.name,
        secondName: result.second.name,
      })),
    [result]
  );

  return (
    <div className="space-y-6">
      {/* Radar profile */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="panel p-5 sm:p-7" data-testid="compare-radar">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="label-mono text-rosso-400">Percentile profile</div>
              <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">WHERE EACH CAR SITS IN THE COLLECTION</h3>
            </div>
            <div className="flex flex-col gap-1.5">
              {[
                { name: result.first.fullName, color: series.first },
                { name: result.second.fullName, color: series.second },
              ].map((s) => (
                <span key={s.name} className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-300">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-2 h-[340px] w-full sm:h-[380px]" data-testid="compare-radar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="70%" margin={{ top: 18, right: 24, bottom: 12, left: 24 }}>
                <PolarGrid stroke="rgba(255,255,255,0.12)" radialLines />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fill: '#b9b3a9', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} tickCount={5} />
                <Tooltip content={<RadarTooltip />} />
                <Radar
                  name={result.first.fullName}
                  dataKey="first"
                  stroke={series.first}
                  fill={series.first}
                  fillOpacity={0.22}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
                <Radar
                  name={result.second.fullName}
                  dataKey="second"
                  stroke={series.second}
                  fill={series.second}
                  fillOpacity={0.16}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-bone-500">
            <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{result.profileNote}</span>
          </p>
        </div>

        {/* Percentile table */}
        <div className="panel flex flex-col p-5 sm:p-7">
          <div className="label-mono text-rosso-400">Profile breakdown</div>
          <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">SEVEN NORMALISED AXES</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-bone-400">
            Each axis ranks the car against every verified vehicle in the collection — 100 is the strongest for that
            metric, 0 the weakest. Missing values are never plotted as zero.
          </p>
          <div className="mt-5 flex-1 space-y-3.5">
            {result.profile.map((p) => {
              const fw = p.first === null ? null : p.first >= p.second || p.second === null ? 'first' : p.second > p.first ? 'second' : 'tie';
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between gap-3 text-[12px]">
                    <span className="font-medium text-bone-200">{p.label}</span>
                    <span className="font-mono text-[10px] text-bone-400">
                      {p.lowerIsBetter ? 'lower is better' : 'higher is better'}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {[
                      { key: 'first', v: p.first, color: series.first },
                      { key: 'second', v: p.second, color: series.second },
                    ].map((row) => (
                      <div key={row.key} className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full transition-[width] duration-700"
                            style={{ width: `${row.v === null ? 0 : Math.max(2, row.v)}%`, background: row.color }}
                          />
                        </div>
                        <span className={`w-10 text-right font-mono text-[10px] tabular-nums ${row.v === null ? 'italic text-bone-600' : 'text-bone-200'}`}>
                          {row.v === null ? 'n/a' : `P${row.v}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Metric duels */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="label-mono text-rosso-400">Metric by metric</div>
            <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">SIX HEADLINE MEASURES</h3>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">Bars scaled to the larger value in each pair</span>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result.charts.map((chart) => (
            <MetricDuel key={chart.id} chart={chart} colors={series} result={result} />
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-bone-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Power-to-weight uses each manufacturer’s headline weight and states its basis in the table below. Weight is
            shown on its own bar as a lower-is-better figure, but remember dry weights and DIN kerb weights are not
            measured identically.
          </span>
        </p>
      </div>
    </div>
  );
}

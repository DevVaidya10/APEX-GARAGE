import React from 'react';
import { ArrowUpRight, ExternalLink, Info, MousePointerClick, Armchair } from 'lucide-react';
import { displayValue, isMissing, pad2 } from '../lib/format.js';

export default function ComponentExplorer({ car, activeId, onSelect, onEnterInterior, className = '' }) {
  const components = car.components || [];
  const activeIndex = components.findIndex((c) => c.id === activeId);
  const active = activeIndex >= 0 ? components[activeIndex] : null;
  const sourcesById = Object.fromEntries((car.sources || []).map((s) => [s.id, s]));
  const accent = car.accent || '#f23b31';
  const interiorLocked = (c) => c.category === 'Interior' && !car.viewer?.interiorAvailable;

  return (
    <div className={`flex h-full flex-col ${className}`} data-testid="component-explorer">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="label-mono text-rosso-400">Component explorer</span>
          <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">UNDER THE SKIN</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">
          {components.length} parts
        </span>
      </div>

      {/* Selector */}
      <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Vehicle components">
        {components.map((c, i) => {
          const selected = c.id === activeId;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-testid={`component-tab-${c.id}`}
              onClick={() => onSelect(c.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] transition ${
                selected
                  ? 'border-transparent text-white'
                  : 'border-white/10 bg-white/[0.025] text-bone-300 hover:border-white/25 hover:text-white'
              }`}
              style={selected ? { background: accent } : undefined}
            >
              <span className={selected ? 'text-white/70' : 'text-bone-500'}>{pad2(i + 1)}</span>
              {c.shortName}
            </button>
          );
        })}
      </div>

      {/* Detail / overview */}
      <div className="mt-5 flex-1">
        {active ? (
          <div className="animate-fade-up rounded-2xl border border-white/10 bg-ink-950/55 p-5" data-testid="component-detail">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-ink-950"
                style={{ background: accent }}
              >
                {pad2(activeIndex + 1)} · {active.category}
              </span>
              {interiorLocked(active) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-champagne-400/25 bg-champagne-400/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-champagne-300">
                  Interior view not calibrated
                </span>
              )}
            </div>
            <h4 className="mt-3 font-display text-[1.9rem] leading-[0.98] tracking-wide text-bone-50">{active.name}</h4>
            <p className="mt-3 text-sm leading-relaxed text-bone-300">{active.summary}</p>

            <dl className="mt-5 overflow-hidden rounded-xl border border-white/[0.08]">
              {active.specs.map((s, i) => (
                <div
                  key={`${s.label}-${i}`}
                  className={`flex items-start justify-between gap-4 px-4 py-2.5 text-[13px] ${
                    i % 2 === 0 ? 'bg-white/[0.025]' : 'bg-transparent'
                  }`}
                >
                  <dt className="text-bone-400">{s.label}</dt>
                  <dd className={`text-right font-medium ${isMissing(s.value) ? 'italic text-bone-500' : 'text-bone-100'}`}>
                    {displayValue(s.value)}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
              {active.sourceIds?.map((sid) => {
                const src = sourcesById[sid];
                if (!src) return null;
                return (
                  <a
                    key={sid}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-bone-400 underline decoration-white/20 underline-offset-2 transition hover:text-rosso-400"
                    title={`${src.publisher} — ${src.title}`}
                  >
                    {src.publisher} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                );
              })}
              {active.category === 'Interior' && car.viewer?.interiorAvailable && onEnterInterior && (
                <button
                  type="button"
                  onClick={onEnterInterior}
                  className="inline-flex items-center gap-1.5 rounded-full border border-champagne-400/30 bg-champagne-400/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider2 text-champagne-300 transition hover:bg-champagne-400/20"
                >
                  <Armchair className="h-3 w-3" aria-hidden="true" /> Enter interior view
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/12 bg-ink-950/40 p-5">
            <div className="flex items-center gap-2 text-bone-300">
              <MousePointerClick className="h-4 w-4 text-rosso-400" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-wider2">Select a hotspot on the car</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-bone-400">
              Numbered pins are anchored to the real model — mesh-bound where the glTF exposes usable nodes, otherwise
              calibrated absolute coordinates. Pick one on the 3D car or from the list:
            </p>
            <ul className="mt-4 divide-y divide-white/[0.06]">
              {components.map((c, i) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(c.id)}
                    className="group flex w-full items-center gap-3 py-2.5 text-left"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-ink-950/70 font-mono text-[9px] text-bone-300">
                      {pad2(i + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-bone-100 group-hover:text-white">{c.shortName}</span>
                      <span className="block truncate font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{c.category}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-bone-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Hotspot positions are calibrated to the verified model. {car.viewer?.interiorAvailable ? 'Interior view is available for this car because its in-cabin camera rig is calibrated and verified.' : 'Interior camera view is disabled for this car because no in-cabin camera rig has been calibrated and verified for the model.'}
        </span>
      </p>
    </div>
  );
}

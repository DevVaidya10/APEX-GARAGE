import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, X, ArrowRight, ArrowLeftRight, Trash2 } from 'lucide-react';
import { useGarage } from '../lib/garage.jsx';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';

export function Toast() {
  const { toast, dismissToast } = useGarage();
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 sm:bottom-8">
      <div
        role="status"
        aria-live="polite"
        className="glass pointer-events-auto flex items-center gap-3 rounded-full py-2.5 pl-3 pr-2.5 text-sm text-bone-100 shadow-card animate-fade-up"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="pr-2">{toast.message}</span>
        <button type="button" className="icon-btn h-7 w-7" onClick={dismissToast} aria-label="Dismiss notification">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function CompareTray() {
  const { pathname } = useLocation();
  const { compare, setCompareSlot, clearCompare } = useGarage();
  const active = Boolean(compare[0] || compare[1]);
  const hidden = pathname === '/compare' || pathname.startsWith('/studio/') || pathname === '/';
  const { data } = useApi((signal) => api.cars({}, { signal }), [], { enabled: active && !hidden });
  const cars = data?.data || [];
  const byId = (id) => cars.find((c) => c.id === id);

  if (!active || hidden) return null;
  const ready = compare[0] && compare[1];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="glass pointer-events-auto flex w-full max-w-2xl flex-col gap-2 rounded-3xl p-3 shadow-card sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2">
          {[0, 1].map((i) => {
            const id = compare[i];
            const car = id ? byId(id) : null;
            return (
              <React.Fragment key={i}>
                {i === 1 && (
                  <span className="shrink-0 rounded-full border border-white/10 bg-ink-950/70 px-2 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">
                    vs
                  </span>
                )}
                <div
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-2xl border px-3 py-2 ${
                    id ? 'border-white/10 bg-white/[0.04]' : 'border-dashed border-white/15 bg-transparent'
                  }`}
                >
                  <span className="font-mono text-[9px] uppercase tracking-wider2 text-rosso-400">{i === 0 ? 'A' : 'B'}</span>
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-bone-100">
                    {car ? car.fullName : id ? 'Loading…' : 'Pick a vehicle in the collection'}
                  </span>
                  {id && (
                    <button
                      type="button"
                      onClick={() => setCompareSlot(i, null)}
                      className="text-bone-500 transition hover:text-white"
                      aria-label={`Remove vehicle ${i === 0 ? 'A' : 'B'} from comparison`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 sm:shrink-0">
          {ready ? (
            <Link to={`/compare?first=${compare[0]}&second=${compare[1]}`} className="btn-primary flex-1 !px-4 !py-2.5 sm:flex-none">
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" /> Compare
            </Link>
          ) : (
            <Link to="/collection" className="btn-secondary flex-1 !px-4 !py-2.5 sm:flex-none">
              Choose vehicle <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <button type="button" className="icon-btn h-9 w-9" onClick={clearCompare} aria-label="Clear comparison selection" title="Clear selection">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

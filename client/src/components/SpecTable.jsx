import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { displayValue, isMissing } from '../lib/format.js';

export default function SpecTable({ sections = [], sources = [], className = '' }) {
  const byId = Object.fromEntries(sources.map((s) => [s.id, s]));
  return (
    <div className={`space-y-5 ${className}`}>
      <div className="grid gap-5 lg:grid-cols-2">
        {sections.map((section) => (
          <section
            key={section.id}
            id={`spec-${section.id}`}
            className="panel overflow-hidden"
            data-testid={`spec-section-${section.id}`}
          >
            <header className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5 sm:px-6">
              <h3 className="font-display text-2xl leading-none tracking-wide text-bone-50">{section.title}</h3>
              <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{section.items.length} data points</span>
            </header>
            <dl className="divide-y divide-white/[0.05] px-5 sm:px-6">
              {section.items.map((item, i) => {
                const missing = isMissing(item.value);
                const src = item.sourceId ? byId[item.sourceId] : null;
                return (
                  <div key={`${item.label}-${i}`} className="flex items-start justify-between gap-4 py-3 text-[13px]">
                    <dt className="max-w-[48%] text-bone-400">
                      {item.label}
                      {item.note && <span className="mt-1 block text-[11px] leading-snug text-bone-500">{item.note}</span>}
                    </dt>
                    <dd className="flex max-w-[52%] flex-wrap items-center justify-end gap-x-2 gap-y-1 text-right">
                      <span
                        className={missing ? 'italic text-bone-500' : 'font-medium text-bone-100'}
                        title={missing ? 'This value could not be verified in our sources.' : undefined}
                      >
                        {displayValue(item.value)}
                      </span>
                      {src && (
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex text-bone-500 transition hover:text-rosso-400"
                          aria-label={`Source for ${item.label}: ${src.publisher} — ${src.title}`}
                          title={`Source: ${src.publisher} — ${src.title}`}
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>
      <p className="flex items-start gap-2 text-xs leading-relaxed text-bone-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Values we could not verify are stored as <code className="font-mono text-[11px] text-bone-400">null</code> in the
          dataset and shown as <span className="italic">Not available</span> — never estimated. Click the arrow beside a
          value to open the cited source.
        </span>
      </p>
    </div>
  );
}

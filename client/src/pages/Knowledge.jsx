import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Clock, Search, BookMarked } from 'lucide-react';
import { usePageTitle } from '../lib/useApi.js';
import { ARTICLES, GLOSSARY } from '../data/articles.js';
import ArticleCard from '../components/ArticleCard.jsx';

const CATEGORIES = ['All', ...new Set(ARTICLES.map((a) => a.category))];

export default function Knowledge() {
  usePageTitle('Knowledge Centre');
  const [category, setCategory] = useState('All');
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filtered = useMemo(
    () => (category === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === category)),
    [category]
  );
  const glossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter((g) => `${g.term} ${g.definition}`.toLowerCase().includes(q));
  }, [glossaryQuery]);

  const featured = ARTICLES[0];
  const totalMinutes = ARTICLES.reduce((n, a) => n + a.readMinutes, 0);

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="grid gap-8 border-b border-white/[0.07] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Knowledge Centre</span>
            </div>
            <h1 className="display-xl mt-4">READ THE NUMBERS PROPERLY.</h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone-400">
              Plain-English explainers on the things that make car specifications confusing — power units, weight
              bases, induction, gearboxes — plus a transparent look at how every model, recording and figure on APEX
              GARAGE was verified and licensed.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-ink-850/70 px-5 py-4">
              <BookOpen className="h-4 w-4 text-rosso-400" aria-hidden="true" />
              <div className="mt-2 font-display text-5xl leading-none tracking-wide text-bone-50">{ARTICLES.length}</div>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">In-depth articles</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink-850/70 px-5 py-4">
              <Clock className="h-4 w-4 text-champagne-400" aria-hidden="true" />
              <div className="mt-2 font-display text-5xl leading-none tracking-wide text-bone-50">{totalMinutes}</div>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">Minutes of reading</div>
            </div>
          </div>
        </div>

        {/* Featured article */}
        <section className="pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter articles by category">
              {CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c)}
                    className={`rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-wider2 transition ${
                      active
                        ? 'border-transparent bg-white text-ink-950'
                        : 'border-white/12 bg-white/[0.03] text-bone-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
              {filtered.length} {filtered.length === 1 ? 'article' : 'articles'} · updated Dec 2026
            </span>
          </div>

          {category === 'All' && (
            <div className="mt-8">
              <ArticleCard article={featured} featured className="border-white/15 bg-gradient-to-br from-ink-850 to-ink-900" />
            </div>
          )}

          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered
              .filter((a) => !(category === 'All' && a.id === featured.id))
              .map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
          </div>
        </section>

        {/* Glossary */}
        <section className="mt-20" aria-labelledby="glossary-heading">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">Pit-wall glossary</span>
              </div>
              <h2 id="glossary-heading" className="display-lg mt-3">THE VOCABULARY.</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-bone-400">
                Short, precise definitions for the terms you will meet across the collection, comparison tool and
                specification sheets.
              </p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-500" aria-hidden="true" />
              <label htmlFor="glossary-search" className="sr-only">Search glossary</label>
              <input
                id="glossary-search"
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Search terms…"
                className="w-full rounded-full border border-white/12 bg-ink-950/70 py-2.5 pl-11 pr-4 text-sm text-bone-50 placeholder:text-bone-500 outline-none transition focus:border-rosso-500"
              />
            </div>
          </div>

          {glossary.length === 0 ? (
            <p className="panel mt-8 p-6 text-sm text-bone-400">
              No glossary term matches “{glossaryQuery}”. Try a broader search.
            </p>
          ) : (
            <dl className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {glossary.map((g) => (
                <div key={g.term} className="rounded-2xl border border-white/10 bg-ink-850/70 p-5">
                  <dt className="flex items-center gap-2 text-sm font-semibold text-bone-50">
                    <BookMarked className="h-3.5 w-3.5 shrink-0 text-rosso-400" aria-hidden="true" />
                    {g.term}
                  </dt>
                  <dd className="mt-2 text-[13px] leading-relaxed text-bone-400">{g.definition}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Footer band */}
        <div className="mt-16 flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <div className="label-mono text-rosso-400">See it applied</div>
            <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50 sm:text-4xl">
              THEORY IS BETTER WITH A 9,000 RPM V8 BESIDE IT.
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-bone-400">
              Open the comparison tool to see PS, kW, power-to-weight and percentile profiles in action on two real
              verified cars.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/compare" className="btn-primary">
              Open comparison <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/credits" className="btn-secondary">Credits</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

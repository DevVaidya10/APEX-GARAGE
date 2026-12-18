import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Clock,
  CalendarDays,
  ListChecks,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { usePageTitle } from '../lib/useApi.js';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import { ARTICLES } from '../data/articles.js';
import ArticleCard from '../components/ArticleCard.jsx';
import { ErrorState } from '../components/Loading.jsx';

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function ArticleBody({ body }) {
  const headings = body.filter((b) => b.type === 'h2');
  let headingIndex = -1;
  return (
    <>
      {body.map((block, i) => {
        if (block.type === 'h2') {
          headingIndex += 1;
          return (
            <h2
              key={i}
              id={`section-${slugify(block.text)}`}
              className="mt-11 scroll-mt-32 font-display text-3xl leading-none tracking-wide text-bone-50 sm:text-4xl"
            >
              <span className="mr-3 font-mono text-sm text-rosso-400">{String(headingIndex + 1).padStart(2, '0')}</span>
              {block.text}
            </h2>
          );
        }
        if (block.type === 'p') {
          return (
            <p key={i} className="mt-5 text-[16px] leading-[1.8] text-bone-200">
              {block.text}
            </p>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={i} className="mt-5 space-y-3">
              {block.items.map((item, j) => (
                <li key={j} className="flex gap-3 text-[15px] leading-[1.75] text-bone-200">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-rosso-500" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'table') {
          return (
            <div key={i} className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-ink-950/50">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03]">
                      {block.headers.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-wider2 text-bone-400">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="border-b border-white/[0.05] last:border-0">
                        {row.map((cell, c) => (
                          <td key={c} className={`px-4 py-3 align-top leading-relaxed ${c === 0 ? 'font-semibold text-bone-50' : 'text-bone-300'}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

export default function Article() {
  const { articleId } = useParams();
  const article = ARTICLES.find((a) => a.slug === articleId || a.id === articleId);
  usePageTitle(article?.title || 'Article not found');
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const cars = carsReq.data?.data || [];

  const headings = useMemo(() => (article ? article.body.filter((b) => b.type === 'h2') : []), [article]);
  const relatedCars = useMemo(
    () => (article ? article.relatedCars.map((id) => cars.find((c) => c.id === id)).filter(Boolean) : []),
    [article, cars]
  );

  if (!article) {
    return (
      <div className="container-x pb-24 pt-32">
        <ErrorState
          as="h1"
          title="Article not found"
          error={{ message: `No Knowledge Centre article matches “${articleId}”. It may have been renamed.` }}
        />
        <div className="mt-6 flex justify-center">
          <Link to="/knowledge" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the Knowledge Centre
          </Link>
        </div>
      </div>
    );
  }

  const idx = ARTICLES.findIndex((a) => a.id === article.id);
  const next = ARTICLES[(idx + 1) % ARTICLES.length];
  const otherArticles = ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <article className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500" aria-label="Breadcrumb">
          <Link to="/knowledge" className="transition hover:text-white">Knowledge Centre</Link>
          <span aria-hidden="true">/</span>
          <span style={{ color: article.accent }}>{article.category}</span>
        </nav>

        {/* Article header */}
        <header className="relative mt-6 max-w-4xl">
          <div
            className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-20 blur-3xl"
            style={{ background: article.accent }}
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
              <span className="inline-flex items-center gap-1.5" style={{ color: article.accent }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: article.accent }} aria-hidden="true" />
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3 w-3" aria-hidden="true" /> 16 December 2026</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3 w-3" aria-hidden="true" /> {article.readMinutes} min read</span>
            </div>
            <h1 className="mt-5 font-display text-5xl leading-[0.9] tracking-wide text-bone-50 sm:text-6xl lg:text-7xl">
              {article.title.toUpperCase()}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-bone-300 sm:text-xl">{article.dek}</p>
          </div>
        </header>

        {/* Key takeaways */}
        <div className="mt-9 max-w-4xl rounded-3xl border border-white/10 bg-ink-850/70 p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-wider2" style={{ color: article.accent }}>
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" /> Key takeaways
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {article.takeaways.map((t, i) => (
              <li key={i} className="text-[13px] leading-relaxed text-bone-200">
                <span className="mr-1.5 font-mono text-[10px]" style={{ color: article.accent }}>{String(i + 1).padStart(2, '0')}</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Body + sidebar */}
        <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
          <div className="min-w-0 max-w-3xl">
            <ArticleBody body={article.body} />

            {/* Sources */}
            <section className="mt-12 rounded-3xl border border-white/10 bg-ink-850/60 p-5 sm:p-6" aria-label="Sources">
              <h2 className="font-display text-2xl leading-none tracking-wide text-bone-50">SOURCES &amp; FURTHER READING</h2>
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {article.sources.map((s, i) => (
                  <li key={i} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-bone-100">{s.title}</div>
                      <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{s.publisher}</div>
                    </div>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 shrink-0 text-bone-400 transition hover:text-rosso-400" aria-label={`Open source: ${s.title}`}>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] leading-relaxed text-bone-500">
                Numerical claims in this article are drawn from the verified APEX GARAGE dataset and the manufacturer
                or reference pages above. Where a figure could not be verified it is omitted rather than estimated.
              </p>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
            {headings.length > 0 && (
              <div className="panel p-5">
                <div className="label-mono text-bone-500">In this article</div>
                <ul className="mt-3 space-y-1.5">
                  {headings.map((h, i) => (
                    <li key={h.text}>
                      <a
                        href={`#section-${slugify(h.text)}`}
                        className="group flex items-baseline gap-2.5 rounded-lg px-2 py-1.5 text-[13px] leading-snug text-bone-300 transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <span className="font-mono text-[9px] text-bone-500">{String(i + 1).padStart(2, '0')}</span>
                        <span className="flex-1">{h.text}</span>
                        <ChevronRight className="h-3 w-3 shrink-0 text-bone-600 transition group-hover:translate-x-0.5 group-hover:text-rosso-400" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedCars.length > 0 && (
              <div className="panel p-5">
                <div className="label-mono text-bone-500">Vehicles in this article</div>
                <ul className="mt-3 space-y-2">
                  {relatedCars.map((car) => (
                    <li key={car.id}>
                      <Link
                        to={`/cars/${car.id}`}
                        className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-ink-950/45 p-2.5 transition hover:border-white/20 hover:bg-ink-950/70"
                      >
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-ink-900">
                          <img src={car.heroImage} alt="" loading="lazy" className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] font-semibold text-bone-100">{car.name}</div>
                          <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{car.metrics?.powerPs} PS · {car.brandName}</div>
                        </div>
                        <ArrowUpRight className="mr-1 h-3.5 w-3.5 shrink-0 text-bone-600 transition group-hover:text-rosso-400" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              to={`/knowledge/${next.slug}`}
              className="group block rounded-3xl border border-white/10 bg-ink-850/70 p-5 transition hover:border-white/25"
            >
              <div className="label-mono text-rosso-400">Read next</div>
              <div className="mt-2 font-display text-2xl leading-[1.02] tracking-wide text-bone-50">{next.title}</div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider2 text-bone-300 transition group-hover:text-rosso-400">
                Continue reading <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </aside>
        </div>

        {/* More articles */}
        <section className="mt-20 border-t border-white/[0.07] pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="label-mono text-rosso-400">More from the Knowledge Centre</div>
              <h2 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">KEEP READING.</h2>
            </div>
            <Link to="/knowledge" className="btn-ghost">
              All articles <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {otherArticles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

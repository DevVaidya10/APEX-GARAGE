import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock } from 'lucide-react';

export default function ArticleCard({ article, className = '', featured = false }) {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/80 p-6 shadow-inset transition duration-500 hover:-translate-y-1 hover:border-white/20 hover:shadow-card sm:p-7 ${className}`}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-20 blur-3xl transition duration-700 group-hover:opacity-35"
        style={{ background: article.accent || '#f23b31' }}
        aria-hidden="true"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="label-mono" style={{ color: article.accent || '#ff5a4f' }}>
          {article.category}
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
          <Clock className="h-3 w-3" aria-hidden="true" /> {article.readMinutes} min read
        </span>
      </div>
      <h3
        className={`mt-4 font-display leading-[0.98] tracking-wide text-bone-50 ${
          featured ? 'text-4xl sm:text-5xl' : 'text-3xl'
        }`}
      >
        <Link
          to={`/knowledge/${article.slug}`}
          className="outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-rosso-400"
        >
          {article.title}
        </Link>
      </h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-bone-400">{article.dek}</p>
      <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
        <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
          {new Date(article.published).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider2 text-bone-200 transition group-hover:text-rosso-400">
          Read <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

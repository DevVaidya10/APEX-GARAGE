import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Expand, Camera } from 'lucide-react';

const VIEW_LABELS = {
  hero: 'Three-quarter hero',
  front: 'Front elevation',
  side: 'Side profile',
  rear: 'Rear three-quarter',
  interior: 'Interior cockpit',
};

export default function Gallery({ images = [], carName = 'Vehicle', className = '', id }) {
  const [openIndex, setOpenIndex] = useState(null);
  const count = images.length;
  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (dir) => {
      setOpenIndex((i) => (i === null ? null : (i + dir + count) % count));
    },
    [count]
  );

  useEffect(() => {
    if (openIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [openIndex, close, step]);

  if (!count) return null;
  const current = openIndex !== null ? images[openIndex] : null;

  return (
    <div id={id} className={className}>
      <div className={`grid gap-3 sm:gap-4 ${count >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2'}`}>
        {images.map((img, i) => {
          const isHero = i === 0 && count >= 4;
          return (
            <button
              key={img.view}
              type="button"
              onClick={() => setOpenIndex(i)}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900 text-left transition hover:border-white/25 focus-visible:outline-none ${
                isHero ? 'sm:col-span-2 sm:row-span-2' : ''
              }`}
              aria-label={`Open ${VIEW_LABELS[img.view] || img.view} image in lightbox`}
            >
              <div className={`relative w-full overflow-hidden ${isHero ? 'aspect-[16/10] sm:aspect-[16/13]' : 'aspect-[16/10]'}`}>
                <img
                  src={img.src}
                  alt={img.alt || `${carName} — ${img.view}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-transparent to-transparent opacity-80 transition group-hover:opacity-95" />
                <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-ink-950/65 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-200 backdrop-blur-md">
                  <Camera className="mr-1 inline h-3 w-3 -translate-y-px" aria-hidden="true" />
                  {img.view}
                </span>
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-ink-950/60 text-bone-200 opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="absolute inset-x-3 bottom-3 font-mono text-[10px] uppercase tracking-wider2 text-bone-200">
                  {VIEW_LABELS[img.view] || img.view}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {current && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${carName} gallery`}
          onClick={close}
        >
          <button
            type="button"
            className="icon-btn absolute right-4 top-4 z-10 sm:right-8 sm:top-8"
            onClick={close}
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                className="icon-btn absolute left-3 top-1/2 z-10 -translate-y-1/2 sm:left-6"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn absolute right-3 top-1/2 z-10 -translate-y-1/2 sm:right-6"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
          <figure className="flex max-h-full w-full max-w-6xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={current.src}
              alt={current.alt || `${carName} — ${current.view}`}
              className="max-h-[76vh] w-auto max-w-full rounded-2xl border border-white/10 bg-ink-900 object-contain shadow-card"
            />
            <figcaption className="mt-4 max-w-2xl text-center">
              <div className="font-mono text-[10px] uppercase tracking-wider2 text-rosso-400">
                {VIEW_LABELS[current.view] || current.view} · {openIndex + 1} / {count}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-bone-400">{current.caption}</p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

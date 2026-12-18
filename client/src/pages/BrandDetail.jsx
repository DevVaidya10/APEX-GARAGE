import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  CheckCircle2,
  Clock3,
  MapPin,
  CalendarDays,
  Building2,
  ShieldAlert,
  Volume2,
  ListChecks,
  Target,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import BrandMark from '../components/BrandMark.jsx';
import CarCard from '../components/CarCard.jsx';
import { ErrorState, PageLoader, StatusChip } from '../components/Loading.jsx';

export default function BrandDetail() {
  const { brandId } = useParams();
  const req = useApi((signal) => api.brand(brandId, { signal }), [brandId]);
  const brand = req.data;
  usePageTitle(brand?.name || (req.error?.status === 404 ? 'Manufacturer not found' : 'Manufacturer'));

  if (req.loading && !brand) return <div className="pt-28"><PageLoader label="Loading marque…" /></div>;

  if (req.error) {
    const notFound = req.error?.status === 404;
    return (
      <div className="container-x pb-24 pt-32">
        <ErrorState
          as="h1"
          title={notFound ? 'Marque not found' : 'Could not load this marque'}
          error={notFound ? { message: `No manufacturer matches “${brandId}”. It may have been renamed or removed from the archive.` } : req.error}
          onRetry={notFound ? undefined : req.retry}
        />
        {notFound && (
          <div className="mt-6 flex justify-center">
            <Link to="/manufacturers" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All manufacturers
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (!brand) return null;
  const pending = brand.status === 'asset-pending';
  const accent = brand.accent || '#d8b87f';

  return (
    <div className="pb-24">
      {/* Hero band */}
      <section className="relative overflow-hidden border-b border-white/[0.07] pb-12 pt-28 sm:pb-14 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{ background: `radial-gradient(70% 90% at 12% 0%, ${accent} 0%, transparent 62%), linear-gradient(180deg, rgba(5,6,7,0) 40%, #050607 100%)` }}
          aria-hidden="true"
        />
        <div className="container-x relative">
          <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500" aria-label="Breadcrumb">
            <Link to="/manufacturers" className="transition hover:text-white">Manufacturers</Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone-200">{brand.name}</span>
          </nav>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-4">
                <BrandMark brand={brand} size="xl" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-mono" style={{ color: accent }}>{brand.country}</span>
                    <span className="text-bone-600">·</span>
                    <span className="label-mono text-bone-500">Est. {brand.founded}</span>
                    {pending ? (
                      <StatusChip tone="pending" className="ml-1"><Clock3 className="h-3 w-3" aria-hidden="true" /> Asset pending</StatusChip>
                    ) : (
                      <StatusChip tone="verified" className="ml-1"><CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Verified vehicles</StatusChip>
                    )}
                  </div>
                  <h1 className="mt-2.5 font-display text-6xl leading-[0.86] tracking-wide text-bone-50 sm:text-7xl lg:text-8xl">
                    {brand.name.toUpperCase()}
                  </h1>
                </div>
              </div>
              <p className="mt-6 font-display text-3xl leading-tight tracking-wide" style={{ color: accent }}>
                {brand.tagline}
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-bone-300">{brand.description}</p>

              {brand.focus?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {brand.focus.map((f) => (
                    <span key={f} className="chip !py-1">{f}</span>
                  ))}
                </div>
              )}
            </div>

            <dl className="grid w-full shrink-0 grid-cols-2 gap-3 lg:w-[340px]">
              {[
                { icon: Building2, label: 'Legal entity', value: brand.legalName },
                { icon: MapPin, label: 'Headquarters', value: brand.headquarters },
                { icon: CalendarDays, label: 'Road cars since', value: brand.roadCarsSince ?? 'Not available' },
                { icon: pending ? ShieldAlert : CheckCircle2, label: 'Archive status', value: pending ? 'Asset pending' : `${brand.carCount} verified ${brand.carCount === 1 ? 'vehicle' : 'vehicles'}` },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-ink-950/50 p-4">
                  <item.icon className="h-3.5 w-3.5 text-bone-500" aria-hidden="true" />
                  <dt className="mt-2.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{item.label}</dt>
                  <dd className="mt-1 text-[13px] font-semibold leading-snug text-bone-100">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="container-x pt-12 sm:pt-16">
        {pending ? (
          /* ------------------------------------------------ Pending state */
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <section className="panel relative overflow-hidden p-6 sm:p-9">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-champagne-400/15 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <div className="flex items-center gap-2 text-champagne-300">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span className="label-mono text-champagne-300">Asset pending {brand.pendingSince ? `· since ${brand.pendingSince}` : ''}</span>
                </div>
                <h2 className="mt-3 font-display text-5xl leading-[0.9] tracking-wide text-bone-50 sm:text-6xl">
                  NO VERIFIED CAR YET.
                  <br />
                  <span className="text-champagne-300">AND WE WON’T FAKE ONE.</span>
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-bone-300">{brand.pendingReason}</p>

                <div className="mt-7 rounded-2xl border border-white/10 bg-ink-950/55 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> Our commitment
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-bone-400">
                    {brand.name} will appear in the showroom the moment a production model passes verification of
                    identity, creator, source URL, commercial-use licence and checksum. Until then, there is no 3D
                    viewer, no borrowed engine recording and no placeholder vehicle card for this marque.
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/collection" className="btn-primary">
                    Browse verified vehicles <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link to="/about" className="btn-secondary">
                    Read the verification policy
                  </Link>
                </div>
              </div>
            </section>

            <div className="space-y-6">
              <section className="panel p-6 sm:p-7">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-rosso-400" aria-hidden="true" />
                  <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">WHAT WE STILL NEED</h2>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {(brand.whatWeNeed || []).map((item, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-bone-300">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-champagne-400/30 bg-champagne-400/10 font-mono text-[9px] text-champagne-300">
                        {i + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {brand.targetModels?.length > 0 && (
                <section className="panel p-6 sm:p-7">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-champagne-400" aria-hidden="true" />
                    <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">TARGET MODELS</h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-bone-500">
                    Models we are actively looking for verified models and recordings for. Listed for transparency —
                    not as a promise of coverage.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {brand.targetModels.map((m) => (
                      <span key={m} className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-bone-200">
                        {m}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        ) : (
          /* ------------------------------------------------ Verified state */
          <>
            <section>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label-mono" style={{ color: accent }}>Verified vehicles</div>
                  <h2 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                    IN THE SHOWROOM
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {brand.verifiedModelCount} verified {brand.verifiedModelCount === 1 ? 'model' : 'models'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="h-3 w-3 text-bone-500" aria-hidden="true" /> {brand.audioArchiveCount} audio {brand.audioArchiveCount === 1 ? 'archive' : 'archives'}
                  </span>
                </div>
              </div>
              <div className="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {(brand.cars || []).map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            </section>

            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              <section className="panel p-6 sm:p-8">
                <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">WHY THESE CARS PASSED</h2>
                <ul className="mt-5 space-y-3.5">
                  {[
                    'Each model is a verified production vehicle with a named creator and a traceable source page.',
                    'All 3D models are CC BY 4.0 — commercial use permitted with attribution, credited on every vehicle page and in the credit roll.',
                    'Specifications are cross-checked against manufacturer material and reference sources, with a citation next to every value.',
                    'Engine audio is included only where a vehicle-specific recording with a verified licence exists; gaps stay visibly unavailable.',
                  ].map((t) => (
                    <li key={t} className="flex gap-3 text-sm leading-relaxed text-bone-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/credits" className="btn-ghost">Asset &amp; audio credits <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                  <Link to="/about" className="btn-ghost">Editorial policy <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                </div>
              </section>

              <section className="panel p-6 sm:p-8">
                <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">SOURCES FOR THIS MARQUE</h2>
                <p className="mt-2 text-xs leading-relaxed text-bone-500">
                  Reference pages used to compile and verify {brand.name} information.
                </p>
                <ul className="mt-5 divide-y divide-white/[0.06]">
                  {(brand.sources || []).map((s, i) => (
                    <li key={`${s.url}-${i}`} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-bone-100">{s.title}</div>
                        <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                          {s.publisher} · {s.type} · accessed {s.accessed}
                        </div>
                      </div>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 shrink-0 text-bone-400 transition hover:text-rosso-400"
                        aria-label={`Open source: ${s.title}`}
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-8">
          <Link to="/manufacturers" className="btn-ghost">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All manufacturers
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
            Independent enthusiast platform · not affiliated with {brand.legalName}
          </span>
        </div>
      </div>
    </div>
  );
}

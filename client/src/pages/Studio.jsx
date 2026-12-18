import React, { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CircleDot,
  Volume2,
  VolumeX,
  Armchair,
  Layers,
  MousePointerClick,
  Maximize2,
  Gauge,
  Info,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { useGarage } from '../lib/garage.jsx';
import { displayValue, formatNumber } from '../lib/format.js';
import ViewerExperience from '../components/ViewerExperience.jsx';
import AudioConsole from '../components/AudioConsole.jsx';
import BrandMark from '../components/BrandMark.jsx';
import { ErrorState, PageLoader } from '../components/Loading.jsx';

function StudioPicker({ cars, loading, error, onRetry }) {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        <div className="grid gap-8 border-b border-white/[0.07] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">3D Inspection Studio</span>
            </div>
            <h1 className="display-xl mt-4">
              PICK A CAR.
              <br />
              TAKE IT APART WITH YOUR EYES.
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone-400">
              Choose one of the verified production cars below to open it in the real-time showroom. Orbit and zoom
              freely, jump between camera presets, follow the numbered hotspots to the engineering underneath, and
              listen to its licensed recording where one exists.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {[
              { icon: Layers, title: '4–5 camera presets', text: 'Hero, front, side, rear, plus an interior view only where a calibrated, verified cabin camera exists' },
              { icon: MousePointerClick, title: 'Calibrated hotspots', text: 'Mesh-anchored or verified coordinates' },
              { icon: Gauge, title: 'Lite quality mode', text: 'Automatic on low-power devices, toggleable anytime' },
              { icon: Maximize2, title: 'Fullscreen stage', text: 'Focus mode with one click or tap' },
            ].map((f) => (
              <li key={f.title} className="rounded-2xl border border-white/10 bg-ink-850/70 p-4">
                <f.icon className="h-4 w-4 text-rosso-400" aria-hidden="true" />
                <div className="mt-2.5 text-[13px] font-semibold text-bone-100">{f.title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-bone-500">{f.text}</div>
              </li>
            ))}
          </ul>
        </div>

        {loading && !cars.length && <PageLoader label="Preparing the studio floor…" />}
        {error && !cars.length && (
          <div className="mt-12">
            <ErrorState title="Studio is temporarily closed" error={error} onRetry={onRetry} />
          </div>
        )}

        {cars.length > 0 && (
          <section className="pt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="label-mono text-rosso-400">Verified showroom models</div>
                <h2 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">CHOOSE YOUR SUBJECT</h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">{cars.length} cars · CC BY 4.0 models</span>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {cars.map((car) => (
                <Link
                  key={car.id}
                  to={`/studio/${car.id}`}
                  data-testid={`studio-pick-${car.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/80 shadow-inset transition duration-500 hover:-translate-y-1 hover:border-white/25 hover:shadow-card"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-ink-900">
                    <img
                      src={car.heroImage}
                      alt={`${car.fullName} in the 3D showroom`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full border border-white/10 bg-ink-950/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 backdrop-blur-md" style={{ color: car.accent }}>
                        {car.brandName}
                      </span>
                    </div>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-rosso-500 px-3 py-1.5 font-mono text-[9px] font-medium uppercase tracking-wider2 text-white opacity-0 transition duration-300 group-hover:opacity-100">
                      <CircleDot className="h-3 w-3" aria-hidden="true" /> Open in studio
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-3xl leading-none tracking-wide text-bone-50">{car.name}</h3>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-bone-400">{car.tagline}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.07] pt-4 font-mono text-[9px] uppercase tracking-wider2">
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-bone-300">{formatNumber(car.metrics?.powerPs)} PS</span>
                      {car.interiorAvailable && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-champagne-400/30 bg-champagne-400/10 px-2.5 py-1 text-champagne-300">
                          <Armchair className="h-3 w-3" aria-hidden="true" /> Interior 3D
                        </span>
                      )}
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${car.audioAvailable ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' : 'border-white/10 bg-white/[0.03] text-bone-500'}`}>
                        {car.audioAvailable ? <Volume2 className="h-3 w-3" aria-hidden="true" /> : <VolumeX className="h-3 w-3" aria-hidden="true" />}
                        {car.audioAvailable ? 'Audio' : 'No audio'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function Studio() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focus = searchParams.get('focus');
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const cars = carsReq.data?.data || [];
  const carReq = useApi((signal) => api.car(carId, { signal }), [carId], { enabled: Boolean(carId) });
  const audioReq = useApi((signal) => api.audio(carId, { signal }), [carId], { enabled: Boolean(carId) });
  const { isSaved, toggleSaved, compare, toggleCompare, addRecent } = useGarage();
  const car = carId ? carReq.data : null;
  usePageTitle(car ? `${car.fullName} · Studio` : carReq.error?.status === 404 ? 'Vehicle not found · Studio' : '3D Inspection Studio');

  const resolvedId = car?.id;
  useEffect(() => {
    if (resolvedId) addRecent(resolvedId);
  }, [resolvedId, addRecent]);

  const audioData = useMemo(() => {
    if (!car) return null;
    if (audioReq.data) return { ...audioReq.data, carId: car.id };
    if (audioReq.loading) return null;
    return {
      carId: car.id,
      available: false,
      unavailableMessage: 'Authentic recording currently unavailable.',
      cues: [],
      reason: 'The audio archive could not be loaded right now. Check your connection and try again.',
    };
  }, [audioReq.data, audioReq.loading, car]);

  if (!carId) {
    return <StudioPicker cars={cars} loading={carsReq.loading} error={carsReq.error} onRetry={carsReq.retry} />;
  }

  if (carReq.loading && !car) {
    return (
      <div className="pt-28">
        <PageLoader label="Wheeling the car into the studio…" />
      </div>
    );
  }

  if (carReq.error || !car) {
    const notFound = carReq.error?.status === 404;
    return (
      <div className="container-x pb-24 pt-32">
        <ErrorState
          as="h1"
          title={notFound ? 'That car is not in the studio' : 'The studio could not load this car'}
          error={notFound ? { message: `No verified vehicle matches “${carId}”. Pick one of the verified models instead.` } : carReq.error}
          onRetry={notFound ? undefined : carReq.retry}
        />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/studio" className="btn-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Choose a vehicle
          </Link>
          <Link to="/collection" className="btn-secondary">
            Browse the collection
          </Link>
        </div>
      </div>
    );
  }

  const accent = car.accent || '#f23b31';
  const m = car.metrics || {};
  const saved = isSaved(car.id);
  const inCompare = compare.includes(car.id);
  const otherSlot = compare.find((id) => id && id !== car.id);
  const compareHref = otherSlot ? `/compare?first=${car.id}&second=${otherSlot}` : `/compare?first=${car.id}`;
  const audioAvailable = Boolean(audioReq.data?.available ?? car.audioAvailable);

  const metrics = [
    { label: 'Max power', value: formatNumber(m.powerPs), unit: 'PS' },
    { label: 'Max torque', value: formatNumber(m.torqueNm), unit: 'Nm' },
    { label: '0–100 km/h', value: m.zeroTo100 !== null && m.zeroTo100 !== undefined ? Number(m.zeroTo100).toFixed(1) : 'Not available', unit: m.zeroTo100 !== null && m.zeroTo100 !== undefined ? 's' : '' },
    { label: 'Top speed', value: m.topSpeedKph ?? 'Not available', unit: m.topSpeedKph ? 'km/h' : '' },
    { label: 'Weight', value: m.weightKg ? formatNumber(m.weightKg) : 'Not available', unit: m.weightKg ? 'kg' : '' },
    { label: 'Specific output', value: m.specificOutputPsPerL ? Number(m.specificOutputPsPerL).toFixed(1) : 'Not available', unit: m.specificOutputPsPerL ? 'PS/L' : '' },
  ];

  return (
    <div className="pb-20 pt-24 sm:pt-28">
      <div className="container-x">
        {/* Studio toolbar */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500" aria-label="Breadcrumb">
              <Link to="/studio" className="transition hover:text-white">Studio</Link>
              <span aria-hidden="true">/</span>
              <span style={{ color: accent }}>{car.brandName}</span>
              <span aria-hidden="true">/</span>
              <span className="text-bone-200">{car.name}</span>
            </nav>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-5xl leading-[0.9] tracking-wide text-bone-50 sm:text-6xl">{car.fullName.toUpperCase()}</h1>
              <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-500">{car.modelYears} · {car.category}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <label htmlFor="studio-switch" className="sr-only">Switch vehicle</label>
              <select
                id="studio-switch"
                data-testid="studio-switch"
                value={car.id}
                onChange={(e) => navigate(`/studio/${e.target.value}`)}
                className="cursor-pointer appearance-none rounded-full border border-white/12 bg-ink-950/70 py-2.5 pl-4 pr-9 text-[12px] font-semibold text-bone-100 outline-none transition hover:border-white/25 focus:border-rosso-500"
              >
                {cars.length === 0 && <option value={car.id}>{car.fullName}</option>}
                {cars.map((c) => (
                  <option key={c.id} value={c.id}>{c.fullName}</option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-bone-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 1 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
              </svg>
            </div>
            <button
              type="button"
              onClick={() => toggleSaved(car.id, car.fullName)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider2 transition ${
                saved ? 'border-rosso-500/60 bg-rosso-500/15 text-white' : 'border-white/12 bg-white/[0.04] text-bone-200 hover:border-white/30 hover:text-white'
              }`}
              aria-pressed={saved}
            >
              {saved ? <BookmarkCheck className="h-3.5 w-3.5 text-rosso-400" aria-hidden="true" /> : <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
              {saved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(car.id, car.fullName)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider2 transition ${
                inCompare ? 'border-transparent bg-white text-ink-950' : 'border-white/12 bg-white/[0.04] text-bone-200 hover:border-white/30 hover:text-white'
              }`}
              aria-pressed={inCompare}
            >
              {inCompare ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />}
              {inCompare ? 'In compare' : 'Compare'}
            </button>
            <Link to={`/cars/${car.id}`} className="btn-primary !px-4 !py-2.5">
              Full details <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* The stage + explorer */}
        <div className="mt-6">
          <ViewerExperience car={car} initialHotspot={focus} tall />
        </div>

        {/* Key numbers */}
        <section className="mt-8" aria-label="Key figures">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {metrics.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/[0.08] bg-ink-850/70 px-4 py-3.5">
                <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{item.label}</div>
                <div className={`mt-1.5 font-display leading-none tracking-wide text-bone-50 ${String(item.value).length > 6 ? 'text-2xl' : 'text-4xl'}`}>
                  {item.value}
                  {item.unit && <span className="ml-1.5 font-sans text-[10px] font-bold uppercase tracking-wider text-bone-400">{item.unit}</span>}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-bone-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Headline figures as published by the manufacturer; weight basis is {displayValue(m.weightBasis).toLowerCase()}.
              Values we could not verify read “Not available”. Full sourced tables live on the{' '}
              <Link to={`/cars/${car.id}#specifications`} className="text-bone-300 underline decoration-white/20 underline-offset-2 hover:text-white">vehicle page</Link>.
            </span>
          </p>
        </section>

        {/* Audio */}
        <section className="mt-12" aria-labelledby="studio-audio-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">Sound check</span>
              </div>
              <h2 id="studio-audio-heading" className="display-lg mt-3">HEAR IT FROM THE DRIVER’S SEAT.</h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-bone-400">
              {audioAvailable
                ? 'Six excerpts from one continuous, vehicle-specific recording, licensed for reuse with attribution. Every cue starts only when you press it.'
                : 'We have no licensed, vehicle-specific recording for this car yet, so the console stays honestly silent rather than borrowing another car’s voice.'}
            </p>
          </div>
          <div className="mt-7">
            {audioData ? (
              <AudioConsole audio={audioData} accent={accent} />
            ) : (
              <div className="panel flex h-56 items-center justify-center text-sm text-bone-500">Loading audio archive…</div>
            )}
          </div>
        </section>

        {/* Bottom band */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Link to={`/cars/${car.id}#specifications`} className="group panel flex items-center justify-between gap-4 p-6 transition hover:border-white/25">
            <div>
              <div className="label-mono text-rosso-400">Specifications</div>
              <div className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">EVERY SOURCED VALUE</div>
              <p className="mt-2 text-sm text-bone-400">Five sections, {car.unknownSpecCount} unverified values marked “Not available”.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
          </Link>
          <Link to={`/cars/${car.id}#gallery`} className="group panel flex items-center justify-between gap-4 p-6 transition hover:border-white/25">
            <div>
              <div className="label-mono text-rosso-400">Gallery</div>
              <div className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">VERIFIED RENDERS</div>
              <p className="mt-2 text-sm text-bone-400">Front, side, rear{car.interiorAvailable ? ', interior' : ''} and hero captures from this exact model.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
          </Link>
          <Link to={compareHref} className="group panel flex items-center justify-between gap-4 p-6 transition hover:border-white/25">
            <div>
              <div className="label-mono text-rosso-400">Comparison</div>
              <div className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">PUT IT HEAD-TO-HEAD</div>
              <p className="mt-2 text-sm text-bone-400">
                {otherSlot ? 'Your second comparison car is already waiting.' : 'Pick an opponent and compare charts, specs and wins.'}
              </p>
            </div>
            <ArrowLeftRight className="h-5 w-5 shrink-0 text-bone-500 transition group-hover:text-rosso-400" aria-hidden="true" />
          </Link>
        </div>

        {/* Provenance strip */}
        <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs leading-relaxed text-bone-500">
          <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-400">Model credit</span>
          <span>“{car.assets?.model?.title}” by {car.assets?.model?.creator}, licensed {car.assets?.model?.license}.</span>
          <a href={car.assets?.model?.sourcePage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-bone-300 underline decoration-white/20 underline-offset-2 transition hover:text-white">
            Source page <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <Link to="/credits" className="text-bone-300 underline decoration-white/20 underline-offset-2 transition hover:text-white">All credits</Link>
        </p>
      </div>
    </div>
  );
}

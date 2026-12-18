import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ArrowLeftRight,
  Check,
  CircleDot,
  Armchair,
  Volume2,
  VolumeX,
  Gauge,
  Weight,
  Timer,
  Zap,
  ExternalLink,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Info,
  Fuel,
  Cog,
  BadgeDollarSign,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { useGarage } from '../lib/garage.jsx';
import { displayValue, formatBytes, formatNumber, formatPrice, formatSeconds } from '../lib/format.js';
import ViewerExperience from '../components/ViewerExperience.jsx';
import AudioConsole from '../components/AudioConsole.jsx';
import SpecTable from '../components/SpecTable.jsx';
import Gallery from '../components/Gallery.jsx';
import CarCard from '../components/CarCard.jsx';
import { ErrorState, PageLoader, StatusChip } from '../components/Loading.jsx';

const QUICK_NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'studio', label: '3D Studio' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'audio', label: 'Audio' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'provenance', label: 'Provenance' },
];

function MetricTile({ icon: Icon, label, value, unit, accent }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
      <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
        <Icon className="h-3 w-3" style={{ color: accent }} aria-hidden="true" /> {label}
      </div>
      <div className="mt-2 font-display text-4xl leading-none tracking-wide text-bone-50">
        {value}
        {unit && <span className="ml-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-bone-400">{unit}</span>}
      </div>
    </div>
  );
}

export default function CarDetail() {
  const { carId } = useParams();
  const { hash } = useLocation();
  const [searchParams] = useSearchParams();
  const focus = searchParams.get('focus');
  const carReq = useApi((signal) => api.car(carId, { signal }), [carId]);
  const audioReq = useApi((signal) => api.audio(carId, { signal }), [carId]);
  const { isSaved, toggleSaved, compare, toggleCompare, setCompareSlot, addRecent } = useGarage();
  const car = carReq.data;
  usePageTitle(car?.fullName || (carReq.error?.status === 404 ? 'Vehicle not found' : 'Vehicle'));

  const carIdResolved = car?.id;
  useEffect(() => {
    if (carIdResolved) addRecent(carIdResolved);
  }, [carIdResolved, addRecent]);

  // Deep-link hash support (?focus= or #audio from other pages) once data is in.
  useEffect(() => {
    if (!car) return undefined;
    const target = hash ? hash.slice(1) : null;
    if (!target) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 160);
    return () => clearTimeout(t);
  }, [car, hash]);

  if (carReq.loading && !car) {
    return (
      <div className="pt-28">
        <PageLoader label="Rolling the car into the light…" />
      </div>
    );
  }

  if (carReq.error || !car) {
    const notFound = carReq.error?.status === 404;
    return (
      <div className="container-x pb-24 pt-32">
        <ErrorState
          as="h1"
          title={notFound ? 'Vehicle not found' : 'Could not load this vehicle'}
          error={notFound ? { message: `No verified vehicle matches “${carId}”. It may not be in the collection.` } : carReq.error}
          onRetry={notFound ? undefined : carReq.retry}
        />
        {notFound && (
          <div className="mt-6 flex justify-center">
            <Link to="/collection" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the collection
            </Link>
          </div>
        )}
      </div>
    );
  }

  const accent = car.accent || '#f23b31';
  const m = car.metrics || {};
  const saved = isSaved(car.id);
  const inCompare = compare.includes(car.id);
  const compareFull = compare[0] && compare[1] && !inCompare;
  const priceText = formatPrice(car.price);
  const galleryImages = car.assets?.gallery || [];
  const audioData =
    audioReq.data ||
    (audioReq.loading
      ? null
      : {
          carId: car.id,
          available: false,
          unavailableMessage: 'Authentic recording currently unavailable.',
          cues: [],
          reason: 'The audio archive could not be loaded right now. Check your connection and try again.',
        });

  const handleCompareClick = () => {
    if (toggleCompare && (inCompare || !compareFull)) toggleCompare(car.id, car.fullName);
    else toggleCompare(car.id, car.fullName);
  };

  const scrollToGallery = () => {
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-24">
      {/* ------------------------------------------------ Hero header */}
      <section className="relative overflow-hidden border-b border-white/[0.07] pb-10 pt-24 sm:pt-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ background: `radial-gradient(65% 80% at 85% 0%, ${accent} 0%, transparent 60%), linear-gradient(180deg, transparent 30%, #050607 100%)` }}
          aria-hidden="true"
        />
        <div className="container-x relative">
          <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-500" aria-label="Breadcrumb">
            <Link to="/collection" className="transition hover:text-white">Collection</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/manufacturers/${car.brandId}`} className="transition hover:text-white">{car.brandName}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone-200">{car.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} aria-hidden="true" />
                <span className="label-mono" style={{ color: accent }}>{car.brandName}</span>
                <span className="text-bone-600">·</span>
                <span className="label-mono text-bone-500">{car.modelYears}</span>
              </div>
              <h1 className="mt-3 font-display text-6xl leading-[0.86] tracking-wide text-bone-50 sm:text-7xl xl:text-[5.6rem]">
                {car.fullName.toUpperCase()}
              </h1>
              <p className="mt-5 max-w-2xl font-display text-2xl leading-tight tracking-wide text-bone-100 sm:text-3xl">
                {car.tagline}
              </p>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-bone-400">{car.summary}</p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="chip !py-1">{car.category}</span>
                <span className="chip !py-1">{car.bodyStyle}</span>
                <span className="chip !py-1">{car.induction}</span>
                {car.interiorAvailable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-400/30 bg-champagne-400/10 px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-champagne-300">
                    <Armchair className="h-3 w-3" aria-hidden="true" /> Interior camera verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-bone-500" title="This verified model has no calibrated in-cabin camera view.">
                    <Armchair className="h-3 w-3" aria-hidden="true" /> Interior view locked
                  </span>
                )}
                {car.audioAvailable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-emerald-300">
                    <Volume2 className="h-3 w-3" aria-hidden="true" /> Licensed audio
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-wider2 text-bone-500" title="Authentic recording currently unavailable.">
                    <VolumeX className="h-3 w-3" aria-hidden="true" /> Audio unavailable
                  </span>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <Link to={`/studio/${car.id}`} className="btn-primary" data-testid="open-studio">
                  <CircleDot className="h-4 w-4" aria-hidden="true" /> Inspect in 3D Studio
                </Link>
                <button
                  type="button"
                  onClick={() => toggleSaved(car.id, car.fullName)}
                  className={`btn-secondary ${saved ? '!border-rosso-500/60 !bg-rosso-500/15 !text-white' : ''}`}
                  aria-pressed={saved}
                  data-testid="detail-save"
                >
                  {saved ? <BookmarkCheck className="h-4 w-4 text-rosso-400" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                  {saved ? 'Saved to garage' : 'Save to garage'}
                </button>
                <button
                  type="button"
                  onClick={handleCompareClick}
                  className={`btn-secondary ${inCompare ? '!border-white/60 !bg-white !text-ink-950' : ''}`}
                  aria-pressed={inCompare}
                  data-testid="detail-compare"
                  title={inCompare ? 'Remove from comparison' : compareFull ? 'Add to comparison (replaces vehicle B)' : 'Add to comparison'}
                >
                  {inCompare ? <Check className="h-4 w-4" aria-hidden="true" /> : <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                  {inCompare ? 'In comparison' : 'Compare'}
                </button>
              </div>
            </div>

            {/* At a glance */}
            <div className="panel relative p-5 sm:p-6" data-testid="detail-glance">
              <div className="flex items-center justify-between">
                <span className="label-mono" style={{ color: accent }}>At a glance</span>
                <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Sourced figures</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <MetricTile icon={Zap} label="Max power" value={formatNumber(m.powerPs)} unit="PS" accent={accent} />
                <MetricTile icon={Gauge} label="Max torque" value={formatNumber(m.torqueNm)} unit="Nm" accent={accent} />
                <MetricTile icon={Timer} label="0–100 km/h" value={m.zeroTo100 !== null && m.zeroTo100 !== undefined ? Number(m.zeroTo100).toFixed(1) : '—'} unit="s" accent={accent} />
                <MetricTile icon={Gauge} label="Top speed" value={m.topSpeedKph ?? '—'} unit="km/h" accent={accent} />
              </div>
              <dl className="mt-4 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-ink-950/40 px-4 text-[13px]">
                {[
                  { icon: Fuel, label: 'Engine', value: car.engineSummary },
                  { icon: Cog, label: 'Drivetrain', value: car.drivetrainSummary },
                  { icon: Weight, label: 'Weight', value: m.weightKg ? `${formatNumber(m.weightKg)} kg (${displayValue(m.weightBasis).toLowerCase()})` : null },
                  { icon: BadgeDollarSign, label: 'Price when new', value: priceText },
                ].map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="flex shrink-0 items-center gap-2 text-bone-500">
                      <row.icon className="h-3.5 w-3.5" aria-hidden="true" /> {row.label}
                    </dt>
                    <dd className={`text-right font-medium ${row.value ? 'text-bone-100' : 'italic text-bone-500'}`}>{displayValue(row.value)}</dd>
                  </div>
                ))}
              </dl>
              {!priceText && car.price?.note && (
                <p className="mt-3 text-[11px] leading-relaxed text-bone-500">{car.price.note}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section nav */}
      <div className="sticky top-[72px] z-30 border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl">
        <div className="container-x flex items-center gap-1 overflow-x-auto py-2 no-scrollbar" role="navigation" aria-label="On this page">
          {QUICK_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider2 text-bone-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 pl-4 font-mono text-[9px] uppercase tracking-wider2 text-bone-500 md:flex">
            <ShieldCheck className="h-3 w-3 text-emerald-400" aria-hidden="true" /> {car.unknownSpecCount} unverified {car.unknownSpecCount === 1 ? 'value' : 'values'} marked “Not available”
          </span>
        </div>
      </div>

      <div className="container-x">
        {/* ------------------------------------------------ Overview & highlights */}
        <section id="overview" className="scroll-mt-32 pt-14 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
            <div>
              <div className="label-mono text-rosso-400">Overview</div>
              <h2 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">THE FULL PICTURE</h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-bone-300">
                {(car.overview || []).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
            <aside className="panel h-fit p-6 sm:p-7">
              <div className="label-mono text-champagne-400">Why it matters</div>
              <h3 className="mt-1.5 font-display text-3xl leading-none tracking-wide text-bone-50">KEY HIGHLIGHTS</h3>
              <ul className="mt-5 space-y-3.5">
                {(car.highlights || []).map((h) => (
                  <li key={h} className="flex gap-3 text-sm leading-relaxed text-bone-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
                <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                  <CircleDot className="h-3 w-3" style={{ color: accent }} aria-hidden="true" /> Verified 3D finish
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-bone-300">{car.finish?.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-bone-500">{car.viewer?.finishNote || 'Finish as authored by the model creator.'}</p>
              </div>
            </aside>
          </div>
        </section>

        {/* ------------------------------------------------ 3D Studio */}
        <section id="studio" className="scroll-mt-32 pt-16 sm:pt-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">3D Inspection Studio</span>
              </div>
              <h2 className="display-lg mt-3">EXAMINE IT IN REAL TIME.</h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-bone-400">
                Drag to orbit, scroll or pinch to zoom, and switch camera presets. Numbered pins are anchored to the
                verified model — select one on the car or from the component list to read what sits behind it.
              </p>
            </div>
            <Link to={`/studio/${car.id}`} className="btn-secondary shrink-0">
              Open full-screen studio <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8">
            <ViewerExperience car={car} initialHotspot={focus} onFallback={scrollToGallery} />
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-bone-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {car.interiorAvailable
                ? 'Interior camera is enabled because this car’s in-cabin camera rig is calibrated and verified for the model. Paint configuration is not offered; the finish is the one authored by the creator.'
                : 'Interior camera is locked for this car because no in-cabin camera view has been calibrated and verified for the model. We do not fake an interior view.'}{' '}
              Model: {car.assets?.model?.title} by {car.assets?.model?.creator}, licensed {car.assets?.model?.license}.
            </span>
          </p>
        </section>

        {/* ------------------------------------------------ Specifications */}
        <section id="specifications" className="scroll-mt-32 pt-16 sm:pt-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">Specifications</span>
              </div>
              <h2 className="display-lg mt-3">THE NUMBERS, WITH RECEIPTS.</h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-bone-400">
                Manufacturer headline figures and reference specifications for the {car.fullName}. Every value carries
                its source; anything we could not verify is stored as <code className="font-mono text-[13px] text-bone-300">null</code> and shown as “Not available”.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <StatusChip tone="verified"><ShieldCheck className="h-3 w-3" aria-hidden="true" /> {car.specifications.reduce((n, s) => n + s.items.filter((i) => i.value !== null && i.value !== undefined).length, 0)} sourced values</StatusChip>
              {car.unknownSpecCount > 0 && (
                <StatusChip><Info className="h-3 w-3" aria-hidden="true" /> {car.unknownSpecCount} marked “Not available”</StatusChip>
              )}
            </div>
          </div>

          <div className="mt-8">
            <SpecTable sections={car.specifications} sources={car.sources} />
          </div>

          {/* Sources */}
          <div className="panel mt-6 p-6 sm:p-7" data-testid="detail-sources">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-rosso-400" aria-hidden="true" />
              <h3 className="font-display text-3xl leading-none tracking-wide text-bone-50">SOURCES FOR THIS VEHICLE</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-bone-500">
              Official manufacturer material is preferred; reference encyclopedias and government registries are used
              only to cross-check or supplement. All pages accessed 16 December 2026.
            </p>
            <ul className="mt-5 grid gap-x-8 gap-y-0 divide-y divide-white/[0.06] md:grid-cols-2 md:divide-y-0">
              {(car.sources || []).map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-3">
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
          </div>
        </section>

        {/* ------------------------------------------------ Audio */}
        <section id="audio" className="scroll-mt-32 pt-16 sm:pt-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">Engine &amp; exhaust audio</span>
              </div>
              <h2 className="display-lg mt-3">HOW IT SOUNDS.</h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-bone-400">
              {car.audioAvailable
                ? 'Six separate cue excerpts cut from one continuous, vehicle-specific recording. Playback starts only when you press a cue.'
                : 'No licensed, vehicle-specific recording exists for this car in the archive yet. Borrowing another car’s sound or synthesising one would be dishonest, so the console says so plainly.'}
            </p>
          </div>
          <div className="mt-8">
            {audioData ? (
              <AudioConsole audio={{ ...audioData, carId: car.id }} accent={accent} />
            ) : (
              <div className="panel flex h-64 items-center justify-center text-sm text-bone-500">Loading audio archive…</div>
            )}
          </div>
        </section>

        {/* ------------------------------------------------ Gallery */}
        <section id="gallery" className="scroll-mt-32 pt-16 sm:pt-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                <span className="label-mono text-rosso-400">Gallery</span>
              </div>
              <h2 className="display-lg mt-3">RENDERED FROM THE VERIFIED MODEL.</h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-bone-400">
                Every image below was captured from this car’s verified GLB in the APEX GARAGE showroom — not stock
                photography. Select any view to open the lightbox.
              </p>
            </div>
          </div>
          <div className="mt-8">
            <Gallery images={galleryImages} carName={car.fullName} />
          </div>
        </section>

        {/* ------------------------------------------------ Provenance */}
        <section id="provenance" className="scroll-mt-32 pt-16 sm:pt-20">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="panel p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">MODEL PROVENANCE</h2>
                </div>
                <StatusChip tone="verified">CC BY 4.0</StatusChip>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-bone-500">{car.assets?.viewerNote}</p>
              <dl className="mt-5 grid gap-x-8 gap-y-0 text-[13px] sm:grid-cols-2">
                {[
                  { label: 'Title', value: car.assets?.model?.title },
                  { label: 'Creator', value: car.assets?.model?.creator },
                  { label: 'Source platform', value: car.assets?.model?.sourcePlatform },
                  { label: 'Format', value: car.assets?.model?.format },
                  { label: 'File size', value: formatBytes(car.assets?.model?.bytes) },
                  { label: 'License', value: car.assets?.model?.license },
                ].map((row) => (
                  <div key={row.label} className="border-b border-white/[0.06] py-3">
                    <dt className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{row.label}</dt>
                    <dd className="mt-1 font-medium text-bone-100">{displayValue(row.value)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
                <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Stored file · SHA-256</div>
                <code className="mt-1.5 block break-all font-mono text-[11px] leading-relaxed text-bone-300">{car.assets?.model?.sha256}</code>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-bone-400">
                <span className="font-semibold text-bone-200">Modifications:</span> {displayValue(car.assets?.model?.modifications)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {car.assets?.model?.sourcePage && (
                  <a href={car.assets.model.sourcePage} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Source page
                  </a>
                )}
                {car.assets?.model?.downloadUrl && (
                  <a href={car.assets.model.downloadUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Download location
                  </a>
                )}
                <Link to="/credits" className="btn-ghost">
                  Full credit roll <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="panel p-6 sm:p-8">
              <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">HOW WE VERIFIED IT</h2>
              <ul className="mt-5 space-y-3.5">
                {(car.assets?.model?.verification || []).map((v, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed text-bone-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
              {car.assets?.model?.licenseEvidence && (
                <p className="mt-5 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4 text-xs leading-relaxed text-bone-400">
                  <span className="font-semibold text-bone-200">Licence evidence: </span>
                  {car.assets.model.licenseEvidence}
                </p>
              )}
              <Link to="/about" className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider2 text-bone-200 transition hover:text-rosso-400">
                Read the full verification policy <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ Related */}
        {car.related?.length > 0 && (
          <section className="pt-16 sm:pt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
                  <span className="label-mono text-rosso-400">Keep exploring</span>
                </div>
                <h2 className="display-lg mt-3">RELATED MACHINES.</h2>
              </div>
              <Link to="/collection" className="btn-ghost">
                Full collection <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {car.related.map((rc) => (
                <CarCard key={rc.id} car={rc} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

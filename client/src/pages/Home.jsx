import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Pause,
  Volume2,
  Layers,
  MousePointerClick,
  Armchair,
  ShieldCheck,
  FileText,
  CircleDot,
  Scale,
  Gauge,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { usePrefersReducedMotion } from '../lib/useMedia.js';
import { formatNumber } from '../lib/format.js';
import CarCard from '../components/CarCard.jsx';
import BrandMark from '../components/BrandMark.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import { SectionHeading } from '../components/Loading.jsx';
import { ARTICLES } from '../data/articles.js';

const HERO_IDS = ['ferrari-sf90-xx', 'lamborghini-temerario', 'ferrari-458-italia', 'bmw-m3-g80'];
const FEATURED_IDS = ['ferrari-458-italia', 'ferrari-sf90-xx', 'lamborghini-temerario'];
const HERO_FALLBACK = {
  'ferrari-sf90-xx': { fullName: 'Ferrari SF90 XX Stradale', brandName: 'Ferrari', tagline: '1,030 PS of hybrid V8 and a fixed rear wing — the first road-legal XX car.', accent: '#ff5a36' },
  'lamborghini-temerario': { fullName: 'Lamborghini Temerario', brandName: 'Lamborghini', tagline: 'A 10,000 rpm twin-turbo V8, three electric motors and 920 PS.', accent: '#f2c230' },
  'ferrari-458-italia': { fullName: 'Ferrari 458 Italia', brandName: 'Ferrari', tagline: 'The last great naturally aspirated mid-engine V8 berlinetta of its era.', accent: '#e0312b' },
  'bmw-m3-g80': { fullName: 'BMW M3 Competition (G80)', brandName: 'BMW M', tagline: 'Four doors, five seats, M xDrive and 530 PS of S58 inline-six.', accent: '#3fa9f5' },
};

function Hero({ cars }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (paused || reduced) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % HERO_IDS.length), 6500);
    return () => clearInterval(t);
  }, [paused, reduced]);

  const byId = (id) => cars?.find((c) => c.id === id);
  const slideInfo = (id) => byId(id) || HERO_FALLBACK[id] || { fullName: id, brandName: '', tagline: '' };
  const current = slideInfo(HERO_IDS[index]);

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden" aria-label="Featured vehicles">
      {/* Backdrop slideshow */}
      <div className="absolute inset-0">
        {HERO_IDS.map((id, i) => (
          <div
            key={id}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden="true"
          >
            <img
              src={`/images/cars/${id}/hero.webp`}
              alt=""
              className={`h-full w-full object-cover object-[68%_center] transition-transform duration-[8000ms] ease-out ${
                i === index ? 'scale-[1.04]' : 'scale-100'
              }`}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-ink-950/70" />
      </div>

      <div className="container-x relative z-10 flex flex-1 flex-col justify-end pb-10 pt-32 sm:pb-14">
        <div className="max-w-3xl animate-fade-up">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink-950/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-200 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rosso-500" aria-hidden="true" />
              Verified automotive exploration
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-wider2 text-bone-400 sm:inline">
              Real 3D · licensed sound · sourced specs
            </span>
          </div>

          <h1 className="display-hero mt-6">
            THE MACHINE,
            <br />
            <span className="text-rosso-500">EXAMINED.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-bone-200 sm:text-lg">
            Orbit verified production cars in an interactive 3D showroom, listen to licensed engine recordings and
            compare real specifications — with every source named and every gap admitted.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/studio/ferrari-458-italia" className="btn-primary !px-6 !py-3.5">
              <CircleDot className="h-4 w-4" aria-hidden="true" /> Enter the studio
            </Link>
            <Link to="/collection" className="btn-secondary !px-6 !py-3.5">
              Browse the collection <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Slide caption + controls */}
        <div className="mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider2" style={{ color: current.accent || '#ff5a4f' }}>
              <span>{String(index + 1).padStart(2, '0')} / {String(HERO_IDS.length).padStart(2, '0')}</span>
              <span className="text-bone-500">·</span>
              <span className="truncate">{current.brandName}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <Link to={`/cars/${HERO_IDS[index]}`} className="font-display text-3xl leading-none tracking-wide text-bone-50 transition hover:text-rosso-400 sm:text-4xl">
                {current.fullName}
              </Link>
              {current.tagline && <span className="max-w-md text-xs leading-relaxed text-bone-400 sm:text-sm">{current.tagline}</span>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {HERO_IDS.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show ${slideInfo(id).fullName}`}
                aria-current={i === index}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-rosso-500' : 'w-5 bg-white/25 hover:bg-white/50'}`}
              />
            ))}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-ink-950/50 text-bone-200 backdrop-blur-md transition hover:border-white/35 hover:text-white"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle(null);
  const carsReq = useApi((signal) => api.cars({}, { signal }), []);
  const brandsReq = useApi((signal) => api.brands({ signal }), []);
  const audioReq = useApi((signal) => api.audio('ferrari-458-italia', { signal }), []);

  const cars = carsReq.data?.data || [];
  const brands = brandsReq.data?.data || [];
  const verifiedBrands = brands.filter((b) => b.status === 'verified');
  const pendingBrands = brands.filter((b) => b.status === 'asset-pending');
  const audioCars = cars.filter((c) => c.audioAvailable);
  const noAudioCars = cars.filter((c) => !c.audioAvailable);

  const featured = useMemo(() => {
    const order = [...FEATURED_IDS, ...cars.map((c) => c.id)];
    const unique = [...new Set(order)];
    return unique.map((id) => cars.find((c) => c.id === id)).filter(Boolean).slice(0, 3);
  }, [cars]);

  const stats = useMemo(() => {
    const cues = cars.reduce((n, c) => n + (c.audioAvailable ? 6 : 0), 0);
    return [
      { value: cars.length || '9', label: 'Verified vehicles', sub: 'every model downloaded & checksummed' },
      { value: verifiedBrands.length || '4', label: 'Marques with keys', sub: `${pendingBrands.length || 6} honestly asset-pending` },
      { value: '100%', label: 'Licensed 3D models', sub: 'CC BY 4.0 · creators credited' },
      { value: audioCars.length || '6', label: 'Audio archives', sub: `${cues || 36} real excerpt cues` },
    ];
  }, [cars, verifiedBrands.length, pendingBrands.length, audioCars.length]);

  const peaks = audioReq.data?.available ? audioReq.data.cues[0]?.peaks || [] : [];
  const audioHref = useMemo(() => {
    const first = cars.find((c) => c.audioAvailable) || { id: 'ferrari-458-italia' };
    return `/cars/${first.id}#audio`;
  }, [cars]);
  const audioCarName = useMemo(() => {
    const first = cars.find((c) => c.audioAvailable);
    return first?.fullName || 'Ferrari 458 Italia';
  }, [cars]);

  return (
    <>
      <Hero cars={cars} />

      {/* Stats band */}
      <section className="border-y border-white/[0.07] bg-ink-900/60" aria-label="Collection at a glance">
        <div className="container-x grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:gap-x-8 lg:py-12">
          {stats.map((s) => (
            <div key={s.label} className="lg:border-l lg:border-white/[0.08] lg:pl-7 lg:first:border-l-0 lg:first:pl-0">
              <div className="font-display text-5xl leading-none tracking-wide text-bone-50 sm:text-6xl">{s.value}</div>
              <div className="mt-2 font-mono text-[10px] font-medium uppercase tracking-wider2 text-rosso-400">{s.label}</div>
              <div className="mt-1 text-xs leading-relaxed text-bone-500">{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured collection */}
      <section className="section-pad">
        <div className="container-x">
          <SectionHeading
            eyebrow="Curated grid"
            title="FRESH FROM THE SHOWROOM"
            intro="Nine production cars, each with a verified CC BY 4.0 model, full specifications with sources and — where a licensed recording exists — six real audio cues."
            action={
              <Link to="/collection" className="btn-secondary">
                View all {cars.length || 9} vehicles <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          {featured.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {FEATURED_IDS.map((id) => (
                <div key={id} className="panel aspect-[4/3] animate-pulse" aria-hidden="true" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Marques */}
      <section className="border-y border-white/[0.07] bg-ink-900/40 py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="The marques"
            title="TEN MARQUES. NO PADDING."
            intro="Four marques have vehicles that passed our verification gate. The other six are mapped and visibly marked asset-pending — with the exact reason and what we still need, rather than a placeholder car."
            action={
              <Link to="/manufacturers" className="btn-ghost">
                All manufacturers <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {brands.length
              ? brands.map((b) => {
                  const pending = b.status === 'asset-pending';
                  return (
                    <Link
                      key={b.id}
                      to={`/manufacturers/${b.id}`}
                      className={`group relative flex flex-col justify-between gap-5 rounded-2xl border p-4 transition duration-300 sm:p-5 ${
                        pending
                          ? 'border-dashed border-white/12 bg-transparent hover:border-white/25 hover:bg-white/[0.03]'
                          : 'border-white/10 bg-ink-850/80 hover:-translate-y-0.5 hover:border-white/25 hover:bg-ink-800/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <BrandMark brand={b} size="md" />
                        <ArrowUpRight className="h-4 w-4 text-bone-600 transition group-hover:text-rosso-400" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="font-display text-2xl leading-none tracking-wide text-bone-50">{b.name}</div>
                        <div className="mt-1 text-[11px] text-bone-500">
                          {b.country} · est. {b.founded}
                        </div>
                        <div className={`mt-3 font-mono text-[9px] uppercase tracking-wider2 ${pending ? 'text-champagne-400' : 'text-emerald-300'}`}>
                          {pending ? 'Asset pending' : `${b.carCount} verified ${b.carCount === 1 ? 'car' : 'cars'}`}
                        </div>
                      </div>
                    </Link>
                  );
                })
              : Array.from({ length: 10 }).map((_, i) => <div key={i} className="panel h-40 animate-pulse" aria-hidden="true" />)}
          </div>
        </div>
      </section>

      {/* Inspection Studio */}
      <section className="section-pad">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
          <div className="relative">
            <div className="panel relative overflow-hidden">
              <img
                src="/images/cars/ferrari-458-italia/interior.webp"
                alt="In-cabin view of the Ferrari 458 Italia rendered from its verified 3D model"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-champagne-400/30 bg-ink-950/70 px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider2 text-champagne-300 backdrop-blur-md">
                  Real interior view · Ferrari 458 Italia
                </span>
                <span className="rounded-full border border-white/10 bg-ink-950/70 px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-300 backdrop-blur-md">
                  Rendered from verified GLB
                </span>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 hidden rounded-2xl border border-white/10 bg-ink-900/95 px-4 py-3 shadow-card backdrop-blur-xl sm:block lg:-right-6">
              <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Interior camera</div>
              <div className="mt-1 flex items-center gap-2 font-display text-2xl tracking-wide text-bone-50">
                <Armchair className="h-4 w-4 text-champagne-400" aria-hidden="true" /> Enabled where modelled
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">3D Inspection Studio</span>
            </div>
            <h2 className="display-lg mt-3">
              LOOK CLOSER.
              <br />
              THEN LOOK AGAIN.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-bone-400">
              A real-time showroom with orbit, zoom and camera presets. Numbered hotspots are anchored to the actual
              model geometry and open vetted component notes — the engine, the gearbox, the aerodynamics, the cabin.
            </p>
            <ul className="mt-7 space-y-4">
              {[
                { icon: Layers, title: '4–5 camera presets per car', text: 'Hero, front, side and rear on every model, plus a calibrated interior view where a verified cabin camera exists (currently the Ferrari 458 Italia).' },
                { icon: MousePointerClick, title: 'Mesh-anchored hotspots', text: 'Pins resolve against real glTF nodes where available; elsewhere they use calibrated showroom coordinates.' },
                { icon: Gauge, title: 'Built for every device', text: 'Lite quality on low-power hardware, auto-rotate toggle, fullscreen, and a clean 2D fallback when WebGL is missing.' },
              ].map((f) => (
                <li key={f.title} className="flex gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-rosso-400">
                    <f.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-bone-100">{f.title}</div>
                    <div className="mt-0.5 text-[13px] leading-relaxed text-bone-400">{f.text}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/studio" className="btn-primary">
                Open the studio <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/studio/ferrari-458-italia" className="btn-secondary">
                Inspect the 458 Italia
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Audio archive */}
      <section className="border-y border-white/[0.07] bg-ink-900/40 py-20 sm:py-24">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="order-2 lg:order-1">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Sound archive</span>
            </div>
            <h2 className="display-lg mt-3">
              SIX CUES.
              <br />
              ONE REAL RECORDING.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-bone-400">
              Each audio console plays excerpts from a single, vehicle-specific recording licensed under CC BY 3.0.
              Start engine, idle, rev, acceleration, exhaust and racing sound are separate, user-triggered controls with
              waveform, seek and volume. Nothing is synthesised, borrowed from another car or auto-played.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-ink-950/50 p-4">
              <div className="mb-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-wider2 text-emerald-300">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> Recordings available
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(audioCars.length ? audioCars.map((c) => c.name) : ['458 Italia', 'Aventador', 'Temerario', '570S', 'M4 Competition', 'M3 Competition']).map((n) => (
                  <Link key={n} to="/collection?audio=available" className="chip transition hover:border-white/30 hover:text-white">
                    {n}
                  </Link>
                ))}
              </div>
              <div className="mb-3 mt-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-wider2 text-bone-500">
                <Pause className="h-3 w-3" aria-hidden="true" /> Honest gaps — authentic recording currently unavailable
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(noAudioCars.length ? noAudioCars.map((c) => c.name) : ['SF90 XX Stradale', '12Cilindri', 'Artura']).map((n) => (
                  <span key={n} className="chip !border-dashed !text-bone-500">
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-7">
              <Link to={audioHref} className="btn-primary">
                Hear the {audioCarName} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="panel relative overflow-hidden p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-rosso-500/25 blur-3xl" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <div className="label-mono text-rosso-400">Now in the archive</div>
                  <div className="mt-1 font-display text-3xl leading-none tracking-wide text-bone-50">{audioCarName}</div>
                </div>
                <span className="chip !border-emerald-400/25 !bg-emerald-400/10 !text-emerald-300">CC BY 3.0</span>
              </div>
              <div className="relative mt-8 flex h-36 items-center gap-[3px] sm:h-44" aria-hidden="true">
                {(peaks.length ? peaks : Array.from({ length: 72 }, (_, i) => 0.15 + 0.7 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)))).map((p, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-full"
                    style={{
                      height: `${Math.max(8, Math.min(100, Math.round(p * 100)))}%`,
                      background: i < 9 ? '#f23b31' : i < 24 ? 'rgba(255,90,79,0.55)' : 'rgba(243,239,232,0.2)',
                    }}
                  />
                ))}
              </div>
              <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-5 text-center font-mono text-[9px] uppercase tracking-wider2 text-bone-400 sm:grid-cols-6">
                {['Start', 'Idle', 'Rev', 'Accel', 'Exhaust', 'Racing'].map((l) => (
                  <span key={l} className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1.5">{l}</span>
                ))}
              </div>
              <p className="relative mt-5 text-xs leading-relaxed text-bone-500">
                Excerpts trimmed, faded and loudness-normalised from one continuous Wikimedia Commons recording.
                Aftermarket exhaust fitments are disclosed on every console — the 458 recording, for example, features
                a FiExhaust Valvetronic system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Compare + integrity */}
      <section className="section-pad">
        <div className="container-x">
          <div className="panel relative overflow-hidden p-6 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-rosso-500/15 blur-3xl" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
              {[
                { id: 'ferrari-458-italia', name: 'Ferrari 458 Italia', stat: '570 PS · 9,000 rpm V8', accent: '#e0312b' },
                { id: 'bmw-m4-competition', name: 'BMW M4 Competition', stat: '510 PS · S58 inline-six', accent: '#e0c21c' },
              ].map((car, i) => (
                <React.Fragment key={car.id}>
                  {i === 1 && (
                    <div className="order-1 flex flex-col items-center gap-3 lg:order-none">
                      <div className="hidden h-40 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent lg:block" aria-hidden="true" />
                      <span className="rounded-full border border-white/15 bg-ink-950/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider2 text-bone-300">vs</span>
                      <div className="hidden h-40 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent lg:block" aria-hidden="true" />
                    </div>
                  )}
                  <Link
                    to={`/cars/${car.id}`}
                    className={`group block overflow-hidden rounded-2xl border border-white/10 bg-ink-950/50 transition hover:border-white/25 ${i === 1 ? 'order-2 lg:order-none' : ''}`}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <img src={`/images/cars/${car.id}/hero.webp`} alt={`${car.name} showroom render`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent" />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-4">
                      <div>
                        <div className="font-display text-2xl leading-none tracking-wide text-bone-50">{car.name}</div>
                        <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">{car.stat}</div>
                      </div>
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: car.accent }} aria-hidden="true" />
                    </div>
                  </Link>
                </React.Fragment>
              ))}
            </div>
            <div className="relative mt-8 flex flex-col items-start justify-between gap-5 border-t border-white/[0.07] pt-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="label-mono text-rosso-400">Head-to-head</div>
                <h3 className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50">COMPARE WITHOUT THE GUESSWORK</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-bone-400">
                  Side-by-side specifications, win markers only where both cars have a verified value, bar charts, a
                  percentile profile within the collection — and “Not available” exactly where data is missing.
                </p>
              </div>
              <Link to="/compare?first=ferrari-458-italia&second=bmw-m4-competition" className="btn-primary shrink-0">
                <Scale className="h-4 w-4" aria-hidden="true" /> Open comparison
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: 'Verified 3D models', text: 'Nine production cars with creator, source URL, CC BY 4.0 license and stored SHA-256 checksum.' },
              { icon: Volume2, title: 'Licensed audio only', text: 'Vehicle-specific CC BY 3.0 recordings from Wikimedia Commons; gaps stay visibly unavailable.' },
              { icon: FileText, title: 'Specs with receipts', text: 'Each specification links to its manufacturer, government or reference source. Unknowns are stored as null.' },
              { icon: CircleDot, title: 'No invented coverage', text: 'Six of ten marques are asset-pending with a written explanation — no placeholder or generic cars.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-ink-850/60 p-5">
                <item.icon className="h-4 w-4 text-champagne-400" aria-hidden="true" />
                <div className="mt-3 text-sm font-semibold text-bone-100">{item.title}</div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-bone-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Knowledge Centre */}
      <section className="border-t border-white/[0.07] py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Knowledge Centre"
            title="READ THE NUMBERS PROPERLY"
            intro="Plain-English explainers on power units, weight bases, powertrain layouts and how every asset in this showroom was verified and licensed."
            action={
              <Link to="/knowledge" className="btn-ghost">
                All articles <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ARTICLES.slice(0, 3).map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

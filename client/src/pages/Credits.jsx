import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Volume2,
  VolumeX,
  ExternalLink,
  Copy,
  Check,
  Box,
  Disc3,
  Info,
  ArrowUpRight,
  FileCode2,
  Type,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/useApi.js';
import { ErrorState, PageLoader, StatusChip } from '../components/Loading.jsx';

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be unavailable in insecure contexts */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider2 text-bone-300 transition hover:border-white/30 hover:text-white"
      aria-label={copied ? 'Copied' : `${label} attribution`}
    >
      {copied ? <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </button>
  );
}

function ModelCredit({ car, assets }) {
  const model = assets?.model;
  if (!model) return null;
  return (
    <article className="panel min-w-0 p-5 sm:p-6" data-testid={`credit-model-${car.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-ink-900">
            <img src={car.heroImage} alt="" loading="lazy" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="label-mono" style={{ color: car.accent }}>{car.brandName}</div>
            <h3 className="mt-1 font-display text-3xl leading-none tracking-wide text-bone-50">
              <Link to={`/cars/${car.id}`} className="transition hover:text-rosso-400">{car.fullName}</Link>
            </h3>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-400">
              Model by {model.creator}
            </div>
          </div>
        </div>
        <StatusChip tone="verified"><ShieldCheck className="h-3 w-3" aria-hidden="true" /> {model.license}</StatusChip>
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Attribution line</div>
            <p className="mt-1.5 break-words text-[13px] leading-relaxed text-bone-200">{model.attributionLine}</p>
          </div>
          <CopyButton text={model.attributionLine} />
        </div>
      </div>

      <dl className="mt-4 grid gap-x-8 gap-y-0 text-[13px] sm:grid-cols-2">
        {[
          { label: 'Title', value: model.title },
          { label: 'Source platform', value: model.sourcePlatform },
          { label: 'Licence', value: `${model.license} — ${model.commercialUse}` },
          { label: 'Stored file', value: `${model.format} · ${(model.bytes / 1024 / 1024).toFixed(2)} MB` },
        ].map((row) => (
          <div key={row.label} className="border-b border-white/[0.06] py-2.5">
            <dt className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{row.label}</dt>
            <dd className="mt-1 break-words font-medium text-bone-100">{row.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[12px] leading-relaxed text-bone-400">
        <span className="font-semibold text-bone-200">Modifications:</span> {model.modifications}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {model.sourcePage && (
          <a href={model.sourcePage} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
            <ExternalLink className="h-3 w-3" aria-hidden="true" /> Source page
          </a>
        )}
        {model.downloadUrl && (
          <a href={model.downloadUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
            <ExternalLink className="h-3 w-3" aria-hidden="true" /> Download location
          </a>
        )}
        {model.licenseUrl && (
          <a href={model.licenseUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
            <ExternalLink className="h-3 w-3" aria-hidden="true" /> Licence deed
          </a>
        )}
      </div>
      <details className="mt-4 rounded-xl border border-white/[0.08] bg-ink-950/40 px-4 py-3">
        <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider2 text-bone-400 transition hover:text-white">
          SHA-256 checksum &amp; licence evidence
        </summary>
        <code className="mt-3 block break-all font-mono text-[10px] leading-relaxed text-bone-400">{model.sha256}</code>
        {model.licenseEvidence && <p className="mt-3 text-[12px] leading-relaxed text-bone-400">{model.licenseEvidence}</p>}
      </details>
    </article>
  );
}

function AudioCredit({ car, audio }) {
  if (!audio) return null;
  const available = Boolean(audio.available);
  return (
    <article className={`min-w-0 rounded-3xl border p-5 sm:p-6 ${available ? 'border-white/10 bg-ink-850/70' : 'border-dashed border-white/12 bg-white/[0.02]'}`} data-testid={`credit-audio-${car.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${available ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' : 'border-white/10 bg-white/[0.03] text-bone-500'}`}>
            {available ? <AudioLinesIcon /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <div className="label-mono" style={{ color: car.accent }}>{car.brandName}</div>
            <h3 className="mt-0.5 font-display text-2xl leading-none tracking-wide text-bone-50">
              <Link to={`/cars/${car.id}#audio`} className="transition hover:text-rosso-400">{car.fullName}</Link>
            </h3>
          </div>
        </div>
        {available ? (
          <StatusChip tone="verified">{audio.license}</StatusChip>
        ) : (
          <StatusChip tone="pending"><Disc3 className="h-3 w-3" aria-hidden="true" /> Audio unavailable</StatusChip>
        )}
      </div>

      {available ? (
        <>
          <div className="mt-4 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">Attribution line</div>
                <p className="mt-1.5 break-words text-[13px] leading-relaxed text-bone-200">{audio.attribution}</p>
              </div>
              <CopyButton text={audio.attribution} />
            </div>
          </div>
          <dl className="mt-4 grid gap-x-8 gap-y-0 text-[13px] sm:grid-cols-2">
            {[
              { label: 'Recording', value: `“${audio.recording.title}”` },
              { label: 'Recordist / performer', value: audio.recording.performer },
              { label: 'Source', value: audio.recording.source },
              { label: 'Licence', value: `${audio.license} — attribution required` },
            ].map((row) => (
              <div key={row.label} className="border-b border-white/[0.06] py-2.5">
                <dt className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{row.label}</dt>
                <dd className="mt-1 break-words font-medium text-bone-100">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[12px] leading-relaxed text-bone-400">
            <span className="font-semibold text-bone-200">Edits:</span> {audio.recording.modificationNote}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a href={audio.recording.sourcePage} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
              <ExternalLink className="h-3 w-3" aria-hidden="true" /> Source page
            </a>
            <a href={audio.licenseUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
              <ExternalLink className="h-3 w-3" aria-hidden="true" /> Licence deed
            </a>
            {audio.recording.originalUrl && (
              <a href={audio.recording.originalUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-2 !text-[10px]">
                <ExternalLink className="h-3 w-3" aria-hidden="true" /> Original upload
              </a>
            )}
          </div>
          {audio.attribution?.toLowerCase().includes('aftermarket') || /fiexhaust|novitec|catless|exhaust system|cat-back|valvetronic/i.test(audio.recording.modificationNote || '') ? (
            <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-champagne-300/90">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" /> Source recording features a modified / aftermarket exhaust setup as described in the source material.
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-bone-400">
          <span className="font-semibold text-bone-200">Authentic recording currently unavailable.</span>{' '}
          {audio.reason || 'No verified vehicle-specific recording has been added yet.'}
        </p>
      )}
    </article>
  );
}

function AudioLinesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />
    </svg>
  );
}

export default function Credits() {
  usePageTitle('Asset & Audio Credits');

  const req = useApi(async (signal) => {
    const list = await api.cars({}, { signal });
    const cars = list.data;
    const assets = await Promise.all(cars.map((c) => api.assets(c.id, { signal }).catch(() => null)));
    const audios = await Promise.all(cars.map((c) => api.audio(c.id, { signal }).catch(() => null)));
    return cars.map((car, i) => ({ car, assets: assets[i], audio: audios[i] }));
  }, []);

  const rows = req.data || [];
  const stats = useMemo(() => {
    const models = rows.filter((r) => r.assets?.model).length;
    const withAudio = rows.filter((r) => r.audio?.available).length;
    return { models, withAudio, withoutAudio: rows.length - withAudio };
  }, [rows]);

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="grid gap-8 border-b border-white/[0.07] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">Credits &amp; licences</span>
            </div>
            <h1 className="display-xl mt-4">THE CREDIT ROLL.</h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone-400">
              Every 3D model and every engine recording on APEX GARAGE is the work of an identified creator and is used
              under a Creative Commons Attribution licence that permits commercial reuse with credit. This page lists
              each attribution, source, licence and modification — generated live from the platform’s own asset and
              audio endpoints.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: stats.models || '9', label: '3D models', sub: 'CC BY 4.0', icon: Box },
              { value: stats.withAudio || '6', label: 'Audio archives', sub: 'CC BY 3.0', icon: Volume2 },
              { value: stats.withoutAudio || '3', label: 'No recording', sub: 'honestly silent', icon: VolumeX },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-ink-850/70 px-4 py-3.5">
                <s.icon className="h-3.5 w-3.5 text-rosso-400" aria-hidden="true" />
                <div className="mt-2 font-display text-4xl leading-none tracking-wide text-bone-50">{s.value}</div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-400">{s.label}</div>
                <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-600">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {req.loading && !req.data && <PageLoader label="Compiling the credit roll…" />}
        {req.error && !req.data && (
          <div className="mt-12">
            <ErrorState title="Could not load credits" error={req.error} onRetry={req.retry} />
          </div>
        )}

        {rows.length > 0 && (
          <>
            {/* Models */}
            <section className="pt-12" aria-labelledby="models-credit-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label-mono text-rosso-400">3D models · Creative Commons Attribution 4.0</div>
                  <h2 id="models-credit-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                    THE GEOMETRY
                  </h2>
                </div>
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  CC BY 4.0 deed <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-bone-400">
                CC BY 4.0 lets anyone share and adapt the models — including commercially — provided the creator is
                credited, a link to the licence is included and changes are indicated. APEX GARAGE serves the files
                unmodified from its own origin, records the stored SHA-256 checksum and credits each creator below.
              </p>
              <div className="mt-7 grid gap-4 xl:grid-cols-2">
                {rows.map(({ car, assets }) => (
                  <ModelCredit key={car.id} car={car} assets={assets} />
                ))}
              </div>
            </section>

            {/* Audio */}
            <section className="pt-16 sm:pt-20" aria-labelledby="audio-credit-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label-mono text-rosso-400">Engine recordings · Creative Commons Attribution 3.0</div>
                  <h2 id="audio-credit-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                    THE SOUND
                  </h2>
                </div>
                <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  CC BY 3.0 deed <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-bone-400">
                Six cars have a vehicle-specific recording from Wikimedia Commons. From each continuous source we cut
                six short excerpts (start, idle, rev, acceleration, exhaust, racing), trimmed, faded and
                loudness-normalised to −16 LUFS — edits that are disclosed wherever the audio is played. Three cars have
                no verified recording and remain honestly unavailable. A well-known CC0 Maserati GranTurismo recording
                was deliberately not assigned to any other car.
              </p>
              <div className="mt-7 grid gap-4 xl:grid-cols-2">
                {rows.map(({ car, audio }) => (
                  <AudioCredit key={car.id} car={car} audio={audio} />
                ))}
              </div>
            </section>

            {/* Fonts & software */}
            <section className="pt-16 sm:pt-20" aria-labelledby="soft-credit-heading">
              <div>
                <div className="label-mono text-rosso-400">Typography &amp; open-source software</div>
                <h2 id="soft-credit-heading" className="mt-1.5 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
                  THE TOOLS
                </h2>
              </div>
              <div className="mt-7 grid gap-4 lg:grid-cols-2">
                <div className="panel p-6">
                  <div className="flex items-center gap-2">
                    <Type className="h-4 w-4 text-rosso-400" aria-hidden="true" />
                    <h3 className="font-display text-2xl leading-none tracking-wide text-bone-50">TYPE FACES</h3>
                  </div>
                  <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
                    {[
                      ['Bebas Neue', 'Dharma Type — SIL Open Font License 1.1'],
                      ['Manrope', 'Mikhail Sharanda — SIL Open Font License 1.1'],
                      ['JetBrains Mono', 'JetBrains — SIL Open Font License 1.1'],
                    ].map(([font, credit]) => (
                      <li key={font} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <span className="font-semibold text-bone-100">{font}</span>
                        <span className="text-[12px] text-bone-400 sm:text-right">{credit}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[11px] leading-relaxed text-bone-500">
                    Fonts are self-hosted through Fontsource packages — no third-party font requests are made at runtime.
                  </p>
                </div>
                <div className="panel p-6">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="h-4 w-4 text-rosso-400" aria-hidden="true" />
                    <h3 className="font-display text-2xl leading-none tracking-wide text-bone-50">OPEN-SOURCE LIBRARIES</h3>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[
                      'React (MIT)', 'React Router (MIT)', 'Vite (MIT)', 'Tailwind CSS (MIT)', 'Three.js (MIT)',
                      '@react-three/fiber (MIT)', '@react-three/drei (MIT)', 'GSAP (GreenSock standard licence)',
                      'Howler.js (MIT)', 'Recharts (MIT)', 'lucide-react (ISC)', 'Express (MIT)', 'Helmet (MIT)',
                      'compression (MIT)', 'cors (MIT)', 'morgan (MIT)', 'express-rate-limit (MIT)', 'dotenv (BSD-2-Clause)',
                    ].map((lib) => (
                      <span key={lib} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-bone-300">
                        {lib}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] leading-relaxed text-bone-500">
                    The Draco decoder bundled for compressed glTF geometry is distributed by Google under the Apache
                    License 2.0. MongoDB driver (optional, for the MongoDB data store) is Apache 2.0.
                  </p>
                </div>
              </div>
            </section>

            {/* Attribution notes */}
            <section className="mt-16 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-champagne-400" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-2xl leading-none tracking-wide text-bone-50">REUSING THIS WORK?</h2>
                  <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-bone-400">
                    If you reuse a model or recording listed here, credit the original creator with the attribution line
                    shown, link to the licence, and indicate any changes you make. APEX GARAGE’s own edits to the audio
                    (excerpting, fades, loudness normalisation) are stated on every console and on this page. For
                    questions about the dataset, editorial policy or a correction request, see the{' '}
                    <Link to="/about" className="text-bone-100 underline decoration-white/25 underline-offset-2 hover:text-rosso-400">About &amp; editorial policy</Link>{' '}
                    page. Machine-readable credit data is exposed at <code className="font-mono text-[11px] text-bone-300">GET /api/cars/:id/assets</code> and{' '}
                    <code className="font-mono text-[11px] text-bone-300">GET /api/cars/:id/audio</code>.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link to="/collection" className="btn-secondary !py-2.5">
                      Browse the collection <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link to="/about" className="btn-secondary !py-2.5">Editorial policy</Link>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

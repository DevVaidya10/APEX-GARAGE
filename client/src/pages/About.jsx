import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Volume2,
  FileText,
  CircleDot,
  Layers,
  BadgeCheck,
  Search,
  Download,
  Scale,
  UserCheck,
  Car,
  EyeOff,
  Lock,
  Cpu,
  Database,
  ArrowUpRight,
  Info,
} from 'lucide-react';
import { usePageTitle } from '../lib/useApi.js';

const PRINCIPLES = [
  {
    icon: Layers,
    title: 'Verified 3D models only',
    text: 'Every car in the showroom is a real production vehicle with a named creator, a traceable source page, a commercial-use licence and a stored SHA-256 checksum. No generic supercar meshes, no AI-generated stand-ins.',
  },
  {
    icon: Volume2,
    title: 'Vehicle-specific audio — or none',
    text: 'Engine recordings must be of the exact model, licensed for reuse with attribution (CC BY or CC0; never NC), and traceable to a source page. A recording of another car is never reassigned, and engine sounds are never synthesised.',
  },
  {
    icon: FileText,
    title: 'Specs carry receipts',
    text: 'Every specification links to its source. Manufacturer figures come first; reference and government sources supplement or cross-check. Values we cannot verify are stored as null and displayed as “Not available”.',
  },
  {
    icon: CircleDot,
    title: 'No invented coverage',
    text: 'Six of ten mapped marques have no verified vehicle yet. They are marked asset-pending with the specific reason and a checklist of what is still needed — instead of a placeholder model or a relabelled car.',
  },
  {
    icon: EyeOff,
    title: 'Limits are stated, not hidden',
    text: 'Interior camera view is offered only where the model’s in-cabin camera rig has been calibrated and verified. Aftermarket exhaust fitments in audio sources are disclosed beside every console. Paint configuration is not offered because finishes are baked by the creators.',
  },
  {
    icon: Lock,
    title: 'Private by default',
    text: 'No accounts, no analytics, no tracking. Saved cars, recent views and comparison slots live in your browser’s localStorage. Optional Freesound search runs through the server so no API credential ever reaches the browser.',
  },
];

const GATE = [
  {
    icon: Car,
    title: 'Production vehicle identity',
    text: 'The model must represent a real, series-production car — not a concept, a generic silhouette or a mislabelled mesh. Title, model year, metadata, mesh names and proportions are cross-checked against the vehicle data.',
  },
  {
    icon: UserCheck,
    title: 'Named creator',
    text: 'The original artist or studio is identified and credited, with a link to their profile where one exists. Anonymous uploads without accountable authorship do not qualify.',
  },
  {
    icon: Search,
    title: 'Traceable source pages',
    text: 'The original model page (for example on Sketchfab) is recorded alongside the repository or download location. Where a page has been withdrawn, an archived copy is cited as evidence.',
  },
  {
    icon: Scale,
    title: 'Commercial-use licence',
    text: 'CC BY 4.0, CC0 or documented permission are accepted. Non-commercial (NC) licences are rejected outright; share-alike (SA) licences are set aside pending separate review rather than accepted quietly.',
  },
  {
    icon: Download,
    title: 'Downloaded, hashed, self-hosted',
    text: 'The exact file is downloaded, hashed with SHA-256, stored locally and served from our own origin. The checksum, size and modification notes are published through the API and on each vehicle’s provenance panel.',
  },
];

const STACK = [
  { name: 'React 18 + Vite 6', role: 'Single-page frontend, code-split production bundle' },
  { name: 'Tailwind CSS', role: 'Dark showroom design system, responsive layout, reduced-motion friendly' },
  { name: 'Three.js + React Three Fiber + Drei', role: 'Real-time showroom, GLB loading with Draco, orbit controls, projected hotspot pins' },
  { name: 'GSAP', role: 'Motion utilities for stage and camera transitions' },
  { name: 'Howler.js', role: 'Web Audio / HTML5 playback for the six-cue engine archive' },
  { name: 'Recharts', role: 'Percentile radar chart and metric-by-metric comparison bars' },
  { name: 'Node.js + Express', role: 'REST API, helmet CSP, compression, rate limiting, static hosting of the built client' },
  { name: 'Structured JSON → MongoDB adapter', role: 'Repository interface over versioned JSON datasets, with an optional MongoDB driver and migration script' },
];

export default function About() {
  usePageTitle('About & Editorial Policy');
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-x">
        {/* Header */}
        <div className="relative max-w-4xl">
          <div className="pointer-events-none absolute -left-24 -top-16 h-72 w-72 rounded-full bg-rosso-500/15 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-7 bg-rosso-500" aria-hidden="true" />
              <span className="label-mono text-rosso-400">About APEX GARAGE</span>
            </div>
            <h1 className="display-xl mt-4">BUILT ON RECEIPTS, NOT GUESSWORK.</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-bone-300">
              APEX GARAGE is an independent automotive exploration platform. Its premise is simple: a showroom full of
              real 3D cars, real vehicle-specific sound and real specifications is only worth visiting if you can trace
              where every asset and every number came from — and if the gaps are admitted rather than papered over.
            </p>
          </div>
        </div>

        {/* Principles */}
        <section className="mt-16" aria-labelledby="principles-heading">
          <div className="label-mono text-rosso-400">Editorial policy</div>
          <h2 id="principles-heading" className="display-lg mt-3">WHAT WE COMMIT TO.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-3xl border border-white/10 bg-ink-850/70 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-rosso-400">
                  <p.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl leading-none tracking-wide text-bone-50">{p.title.toUpperCase()}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-bone-400">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Verification gate */}
        <section className="mt-20" aria-labelledby="gate-heading">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:h-fit">
              <div className="label-mono text-rosso-400">Asset verification</div>
              <h2 id="gate-heading" className="display-lg mt-3">THE FIVE-POINT GATE.</h2>
              <p className="mt-5 text-[15px] leading-relaxed text-bone-400">
                Every 3D model in the collection had to pass all five checks before it was allowed into the showroom.
                A failure on any single point means the model is rejected — and the marque stays asset-pending until a
                compliant model is found.
              </p>
              <div className="mt-6 rounded-2xl border border-champagne-400/25 bg-champagne-400/[0.06] p-5">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider2 text-champagne-300">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Worked example · Porsche
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-bone-300">
                  A candidate 911 model claimed to be a modern Carrera 4S in its metadata, but its mesh and material
                  names (<code className="font-mono text-xs">930_*</code>) and proportions described a classic 930
                  Turbo, and it carried a CC BY-SA 4.0 licence. It failed both identity and licence checks, so Porsche
                  is shown as asset-pending with that explanation.
                </p>
                <Link to="/manufacturers/porsche" className="mt-3.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider2 text-champagne-200 transition hover:text-white">
                  See the Porsche status page <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <ol className="space-y-3">
              {GATE.map((step, i) => (
                <li key={step.title} className="group flex gap-4 rounded-3xl border border-white/10 bg-ink-850/60 p-5 transition hover:border-white/20 sm:p-6">
                  <div className="flex flex-col items-center gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-ink-950/60 font-display text-2xl text-rosso-400">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="w-px flex-1 bg-gradient-to-b from-white/15 to-transparent" aria-hidden="true" />
                  </div>
                  <div className="pb-1">
                    <h3 className="flex items-center gap-2 font-display text-2xl leading-none tracking-wide text-bone-50">
                      <step.icon className="h-4 w-4 text-bone-500" aria-hidden="true" /> {step.title.toUpperCase()}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-bone-400">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Missing data */}
        <section className="mt-20" aria-labelledby="missing-heading">
          <div className="panel relative overflow-hidden p-6 sm:p-9">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rosso-500/15 blur-3xl" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
              <div>
                <div className="label-mono text-rosso-400">Data policy</div>
                <h2 id="missing-heading" className="display-lg mt-3">WHAT HAPPENS WHEN WE DON’T KNOW.</h2>
                <p className="mt-5 text-[15px] leading-relaxed text-bone-300">
                  A missing value is information too. Every unknown specification in the dataset is stored as{' '}
                  <code className="font-mono text-[13px] text-rosso-300">null</code> — never guessed from a similar
                  car, never copied from a different trim — and is rendered as <em className="text-bone-100">“Not available”</em>.
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-bone-400">
                  The comparison engine follows the same rule: a winner is declared only on numeric rows where both
                  cars have a verified value. Where either side is missing, the row is listed under “not compared”.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/knowledge/how-we-verify-models" className="btn-secondary">
                    How a model earns its place
                  </Link>
                  <Link to="/credits" className="btn-secondary">
                    Full credit roll
                  </Link>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { k: 'Specifications', v: 'null → “Not available”', d: 'No interpolation, no borrowed figures, no estimates.' },
                  { k: 'Audio archive', v: '3 of 9 cars honestly unavailable', d: 'SF90 XX Stradale, 12Cilindri and Artura have no verified vehicle-specific recording yet.' },
                  { k: 'Marque coverage', v: '6 of 10 marques asset-pending', d: 'Each carries its specific reason, checklist and target models.' },
                  { k: 'Interior camera', v: '1 of 9 models calibrated', d: 'Only the Ferrari 458 Italia has a verified in-cabin camera rig; every other car shows a locked Interior button with an explanation, even where its mesh includes cabin geometry.' },
                  { k: 'Audio provenance', v: 'Aftermarket exhausts disclosed', d: 'Where a source recording features a modified exhaust (FiExhaust, NOVITEC), the console says so.' },
                ].map((row) => (
                  <div key={row.k} className="rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">{row.k}</span>
                      <span className="font-mono text-[10px] font-medium uppercase tracking-wider2 text-champagne-300">{row.v}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-bone-300">{row.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sources & method */}
        <section className="mt-20 grid gap-6 lg:grid-cols-2">
          <div className="panel p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-rosso-400" aria-hidden="true" />
              <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">SOURCING HIERARCHY</h2>
            </div>
            <ol className="mt-5 space-y-4">
              {[
                { n: 1, t: 'Official manufacturer material', d: 'Model pages, press kits, technical specifications and owner documentation are the primary source for every headline figure.' },
                { n: 2, t: 'Government & registry data', d: 'Where a manufacturer page no longer lists a discontinued model, official registry and recall databases (for example NHTSA vPIC) are used to confirm identifiers.' },
                { n: 3, t: 'Reference encyclopedias', d: 'Wikipedia and structured community references are used for cross-checking and supplementary details, and are always labelled as such next to the value.' },
                { n: 4, t: 'Never', d: 'Forum hearsay, AI-generated figures, unverified claims, scraped paywalled content or specs inferred from a different model year.' },
              ].map((r) => (
                <li key={r.n} className="flex gap-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-ink-950/60 font-mono text-[10px] text-rosso-400">{r.n}</span>
                  <div>
                    <div className="text-sm font-semibold text-bone-100">{r.t}</div>
                    <p className="mt-1 text-[13px] leading-relaxed text-bone-400">{r.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-bone-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                All sources were accessed on 16 December 2026. Specification figures are manufacturer headline claims
                unless noted; real-world independent testing may differ.
              </span>
            </p>
          </div>

          <div className="panel p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-rosso-400" aria-hidden="true" />
              <h2 className="font-display text-3xl leading-none tracking-wide text-bone-50">HOW IT IS BUILT</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-bone-400">
              A free-tier-friendly, self-hostable stack: one Express service serves the REST API and the production
              frontend bundle, with a repository interface that starts from structured JSON and migrates cleanly to
              MongoDB when needed.
            </p>
            <ul className="mt-5 divide-y divide-white/[0.06]">
              {STACK.map((s) => (
                <li key={s.name} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <span className="shrink-0 text-sm font-semibold text-bone-100">{s.name}</span>
                  <span className="text-[13px] leading-relaxed text-bone-400 sm:text-right">{s.role}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-ink-950/50 p-4 text-xs leading-relaxed text-bone-400">
              <Database className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>
                <span className="font-semibold text-bone-200">Data store:</span> JSON datasets in <code className="font-mono text-[11px]">server/data</code>{' '}
                by default; set <code className="font-mono text-[11px]">DATA_STORE=mongodb</code> and run the migration script to switch.
              </span>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="mt-16 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl leading-none tracking-wide text-bone-50">INDEPENDENCE &amp; TRADEMARKS</h2>
              <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-bone-400">
                APEX GARAGE is an independent enthusiast platform and is not affiliated with, endorsed by or sponsored
                by any vehicle manufacturer. Vehicle names and model designations are used for identification and
                accurate description only. Manufacturer logos are not reproduced: each marque is represented by a
                typographic monogram. 3D models remain the property of their respective creators and are used under
                CC BY 4.0; audio recordings remain the property of their respective recordists and are used under
                CC BY 3.0. Full attributions are listed on the <Link to="/credits" className="text-bone-100 underline decoration-white/25 underline-offset-2 hover:text-rosso-400">credits page</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
          <Link to="/collection" className="btn-primary">
            Explore the collection <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/credits" className="btn-secondary">Asset &amp; audio credits</Link>
          <Link to="/knowledge" className="btn-secondary">Knowledge Centre</Link>
        </div>
      </div>
    </div>
  );
}

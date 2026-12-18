import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { ApexLogo, BrandWordmark } from './BrandMark.jsx';

const EXPLORE = [
  { to: '/collection', label: 'Vehicle Collection' },
  { to: '/studio', label: 'Inspection Studio' },
  { to: '/compare', label: 'Compare Vehicles' },
  { to: '/manufacturers', label: 'Manufacturers' },
  { to: '/garage', label: 'Virtual Garage' },
];

const PLATFORM = [
  { to: '/knowledge', label: 'Knowledge Centre' },
  { to: '/about', label: 'About & Editorial Policy' },
  { to: '/credits', label: 'Asset & Audio Credits' },
];

export default function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/[0.07] bg-ink-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rosso-500/60 to-transparent" />
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.4fr_0.7fr_0.8fr_1fr] lg:py-20">
        <div>
          <Link to="/" className="inline-flex items-center gap-3" aria-label="APEX GARAGE — home">
            <ApexLogo className="h-10 w-10" />
            <BrandWordmark />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone-400">
            An automotive exploration platform built on verified 3D models, licensed vehicle-specific recordings and
            specifications with traceable sources. When something could not be verified, we say so.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider2 text-bone-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            CC BY 4.0 models · CC BY 3.0 audio
          </div>
        </div>

        <div>
          <h3 className="label-mono text-bone-500">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-bone-300">
            {EXPLORE.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="label-mono text-bone-500">Platform</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-bone-300">
            {PLATFORM.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="label-mono text-bone-500">Data & assets</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-bone-400">
            <li>
              <span className="text-bone-200">10 marques mapped.</span> 4 with verified vehicles, 6 honestly marked
              asset-pending.
            </li>
            <li>
              <span className="text-bone-200">9 verified 3D models</span> with creator, source, license and checksum.
            </li>
            <li>
              <span className="text-bone-200">Vehicle-specific audio</span> where a verified recording exists; otherwise
              the console says so.
            </li>
            <li>
              <Link to="/about" className="inline-flex items-center gap-1 text-bone-200 hover:text-rosso-400">
                Read the editorial policy <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="container-x flex flex-col gap-3 py-6 font-mono text-[10px] uppercase tracking-wider2 text-bone-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 APEX GARAGE · Independent enthusiast platform, not affiliated with any manufacturer.</span>
          <span>No invented specifications. Unknown values read “Not available”.</span>
        </div>
      </div>
    </footer>
  );
}

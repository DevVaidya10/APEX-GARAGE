import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass, CircleDot } from 'lucide-react';
import { usePageTitle } from '../lib/useApi.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="relative flex min-h-[86vh] items-center justify-center overflow-hidden px-5 pb-16 pt-28">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rosso-500/10 blur-3xl" aria-hidden="true" />
      <div className="relative max-w-2xl text-center">
        <div className="font-display text-[9rem] leading-none tracking-wide text-bone-50 sm:text-[13rem]" aria-hidden="true">
          4<span className="text-rosso-500">0</span>4
        </div>
        <div className="label-mono text-rosso-400">Wrong pit box</div>
        <h1 className="mt-3 font-display text-5xl leading-[0.92] tracking-wide text-bone-50 sm:text-6xl">
          THIS PAGE ISN’T IN THE GARAGE.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-bone-400">
          The address may be mistyped, or the page may have moved. The showroom, the collection and the inspection
          studio are all still open.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <Link to="/collection" className="btn-secondary">
            <Compass className="h-4 w-4" aria-hidden="true" /> Browse the collection
          </Link>
          <Link to="/studio" className="btn-secondary">
            <CircleDot className="h-4 w-4" aria-hidden="true" /> Open the studio
          </Link>
        </div>
      </div>
    </div>
  );
}

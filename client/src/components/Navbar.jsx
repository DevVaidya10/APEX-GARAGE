import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Bookmark, ArrowUpRight } from 'lucide-react';
import { ApexLogo, BrandWordmark } from './BrandMark.jsx';
import { useGarage } from '../lib/garage.jsx';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/manufacturers', label: 'Manufacturers' },
  { to: '/collection', label: 'Collection' },
  { to: '/studio', label: 'Studio' },
  { to: '/compare', label: 'Compare' },
  { to: '/knowledge', label: 'Knowledge' },
  { to: '/garage', label: 'Garage' },
  { to: '/about', label: 'About' },
];

function useActive(pathname) {
  return (item) => {
    if (item.end) return pathname === item.to;
    if (pathname === item.to || pathname.startsWith(`${item.to}/`)) return true;
    if (item.to === '/collection' && pathname.startsWith('/cars/')) return true;
    return false;
  };
}

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { saved, compare } = useGarage();
  const isActive = useActive(pathname);
  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const compareReady = compare[0] && compare[1];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          transparent
            ? 'border-b border-transparent bg-gradient-to-b from-ink-950/85 via-ink-950/35 to-transparent'
            : 'border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="group flex shrink-0 items-center gap-3" aria-label="APEX GARAGE — home">
            <ApexLogo className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[-6deg]" />
            <BrandWordmark />
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
            {NAV.map((item) => {
              const active = isActive(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={`relative rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                    active ? 'text-bone-50' : 'text-bone-400 hover:text-bone-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3.5 -bottom-[1px] h-[2px] rounded-full bg-rosso-500" aria-hidden="true" />
                  )}
                  {item.to === '/compare' && compareReady && (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rosso-500" aria-hidden="true" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/garage"
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-bone-200 transition hover:border-white/25 hover:bg-white/[0.08] sm:inline-flex"
              aria-label={`My garage — ${saved.length} saved`}
            >
              <Bookmark className="h-3.5 w-3.5 text-rosso-400" aria-hidden="true" />
              <span>Garage</span>
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-bone-100">{saved.length}</span>
            </Link>
            <button
              type="button"
              className="icon-btn xl:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet navigation */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[70] transition-opacity duration-300 xl:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-ink-950/95 backdrop-blur-2xl" onClick={() => setOpen(false)} />
        <div className="relative flex h-full flex-col">
          <div className="container-x flex h-[72px] shrink-0 items-center justify-between">
            <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
              <ApexLogo className="h-9 w-9" />
              <BrandWordmark />
            </Link>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="container-x flex flex-1 flex-col justify-center gap-1 overflow-y-auto py-6" aria-label="Mobile">
            {NAV.map((item, i) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className={`group flex items-baseline justify-between border-b border-white/[0.06] py-3.5 font-display text-4xl tracking-wide transition-colors sm:text-5xl ${
                    active ? 'text-rosso-400' : 'text-bone-100 hover:text-white'
                  }`}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[10px] tracking-wider2 text-bone-500">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </span>
                  <ArrowUpRight className="h-5 w-5 opacity-40 transition group-hover:opacity-100" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>
          <div className="container-x flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] py-5 font-mono text-[10px] uppercase tracking-wider2 text-bone-500">
            <span>{saved.length} saved in your garage</span>
            <span>Verified assets only</span>
          </div>
        </div>
      </div>
    </>
  );
}

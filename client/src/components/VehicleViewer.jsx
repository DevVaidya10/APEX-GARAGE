import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  RefreshCw,
  Eye,
  EyeOff,
  Cpu,
  Lock,
  Move3d,
  Image as ImageIcon,
} from 'lucide-react';
import { useLowPowerDevice, usePrefersReducedMotion } from '../lib/useMedia.js';

const ModelStage = lazy(() => import('../three/ModelStage.jsx'));

const EXTERIOR_VIEWS = [
  { id: 'hero', label: 'Hero' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'rear', label: 'Rear' },
];

function detectWebGL() {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    ext?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}

function ToolButton({ label, active = false, onClick, children, disabled = false, testId }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      aria-label={label}
      aria-pressed={active || undefined}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? 'border-rosso-500/60 bg-rosso-500 text-white'
          : 'border-white/15 bg-ink-950/65 text-bone-200 hover:border-white/35 hover:bg-ink-900/80 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

/**
 * High-level 3D viewer: lazy-loads the calibrated R3F showroom, adds camera
 * controls, loading progress, fullscreen, quality control, interior gating and
 * a non-WebGL fallback.
 */
export default function VehicleViewer({
  car,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  onModelReady,
  initialView = 'hero',
  onViewChange,
  onFallback,
  enterInteriorSignal = 0,
  className = '',
  hideHint = false,
}) {
  const interiorAvailable = Boolean(car?.viewer?.interiorAvailable);
  const safeInitial = initialView === 'interior' && interiorAvailable ? 'interior' : 'hero';
  const [view, setView] = useState(safeInitial);
  const [command, setCommand] = useState({ type: 'view', name: safeInitial, nonce: 0, instant: true });
  const [ready, setReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [stageKey, setStageKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const wrapperRef = useRef(null);

  const lowPower = useLowPowerDevice();
  const reducedMotion = usePrefersReducedMotion();
  const [lite, setLite] = useState(() => lowPower || reducedMotion);

  const { active: loadingActive, progress } = useProgress();
  const webgl = useMemo(() => detectWebGL(), []);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (lowPower || reducedMotion) setLite(true);
  }, [lowPower, reducedMotion]);

  // Reset state when the vehicle changes (component may stay mounted across navigations).
  useEffect(() => {
    setReady(false);
    setFallbackActive(false);
    setAutoRotate(false);
    setShowHotspots(true);
    const next = initialView === 'interior' && interiorAvailable ? 'interior' : 'hero';
    setView(next);
    setCommand({ type: 'view', name: next, nonce: Date.now(), instant: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car?.id]);

  // Fullscreen state listeners.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!pseudoFullscreen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setPseudoFullscreen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [pseudoFullscreen]);

  const goView = useCallback(
    (name) => {
      if (name === 'interior' && !interiorAvailable) return;
      setView(name);
      setCommand({ type: 'view', name, nonce: Date.now(), instant: false });
      onViewChange?.(name);
    },
    [interiorAvailable, onViewChange]
  );

  // External request to jump into the interior camera (e.g. from the component explorer).
  useEffect(() => {
    if (!enterInteriorSignal || !interiorAvailable) return;
    setAutoRotate(false);
    setView('interior');
    setCommand({ type: 'view', name: 'interior', nonce: Date.now(), instant: false });
    onViewChange?.('interior');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enterInteriorSignal]);

  const zoom = useCallback(
    (direction) => {
      setCommand({
        type: 'zoom',
        factor: direction === 'in' ? 0.82 : 1.22,
        interior: view === 'interior',
        nonce: Date.now(),
      });
    },
    [view]
  );

  const reset = useCallback(() => {
    setAutoRotate(false);
    setView('hero');
    setCommand({ type: 'view', name: 'hero', nonce: Date.now(), instant: false });
    onViewChange?.('hero');
  }, [onViewChange]);

  const toggleFullscreen = useCallback(async () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (pseudoFullscreen) {
      setPseudoFullscreen(false);
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* ignore */
      }
      return;
    }
    if (typeof el.requestFullscreen === 'function' && !lowPower) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        /* fall through to CSS fullscreen */
      }
    }
    setPseudoFullscreen(true);
  }, [lowPower, pseudoFullscreen]);

  const handleReady = useCallback(
    (info) => {
      setReady(true);
      onModelReady?.(info);
    },
    [onModelReady]
  );

  const handleFallback = useCallback(() => {
    setFallbackActive(true);
    onFallback?.();
  }, [onFallback]);

  if (!car) return null;

  const heroImage = car.assets?.gallery?.find((g) => g.view === 'hero')?.src || `/images/cars/${car.id}/hero.webp`;
  const fullscreenLike = isFullscreen || pseudoFullscreen;
  const full = webgl && !fallbackActive && !showFallback;

  const views = [...EXTERIOR_VIEWS, { id: 'interior', label: 'Interior', locked: !interiorAvailable }];
  const loadingVisible = full && (!ready || (loadingActive && progress < 100));
  const pct = ready ? 100 : Math.min(99, Math.round(progress || 0));

  return (
    <div
      ref={wrapperRef}
      data-testid="vehicle-viewer"
      className={`relative isolate overflow-hidden bg-ink-950 ${
        pseudoFullscreen ? 'fixed inset-0 z-[100] rounded-none' : fullscreenLike ? 'rounded-none' : 'rounded-3xl border border-white/10'
      } ${className}`}
    >
      {full ? (
        <>
          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <ModelStage
                key={`${car.id}-${stageKey}`}
                car={car}
                hotspots={hotspots || car.viewer.hotspots || []}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={onSelectHotspot}
                onModelReady={handleReady}
                command={command}
                autoRotate={autoRotate}
                lite={lite}
                showHotspots={showHotspots && view !== 'interior'}
                fallback={handleFallback}
              />
            </Suspense>
          </div>

          {/* Vignette for overlay legibility */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink-950/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-950/70 to-transparent" />

          {/* Finish / hint badge */}
          {!hideHint && (
            <div className="pointer-events-none absolute left-4 top-4 z-10 hidden items-center gap-2 rounded-full border border-white/10 bg-ink-950/60 px-3 py-1.5 backdrop-blur-md sm:flex">
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                style={{ background: car.finish?.hex || '#d8b87f' }}
                aria-hidden="true"
              />
              <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-200">
                Verified 3D · {car.finish?.name || 'Finish as authored'}
              </span>
            </div>
          )}

          {/* Drag hint */}
          <div className="pointer-events-none absolute right-4 top-4 z-10 hidden items-center gap-1.5 rounded-full border border-white/10 bg-ink-950/60 px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider2 text-bone-300 backdrop-blur-md lg:flex">
            <Move3d className="h-3 w-3" aria-hidden="true" /> Drag to orbit · scroll to zoom
          </div>

          {/* Loading overlay */}
          <div
            data-testid="viewer-loading"
            aria-hidden={!loadingVisible}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-ink-950 transition-opacity duration-700 ${
              loadingVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <div className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-white/10" />
              <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-rosso-500" />
              <span className="font-display text-xl text-bone-100">{pct}</span>
            </div>
            <div className="text-center">
              <p className="label-mono text-rosso-400">Loading verified model</p>
              <p className="mt-1 font-display text-2xl tracking-wide text-bone-50">{car.fullName}</p>
            </div>
            <div className="h-1 w-56 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-rosso-500 transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">GLB · Draco · CC BY 4.0</p>
          </div>

          {/* Right control rail */}
          <div className="absolute right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1.5 sm:right-4">
            <ToolButton label="Zoom in" onClick={() => zoom('in')} testId="zoom-in">
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="Zoom out" onClick={() => zoom('out')} testId="zoom-out">
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="Reset camera" onClick={reset} testId="reset-view">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton
              label={autoRotate ? 'Stop auto-rotate' : 'Auto-rotate'}
              active={autoRotate}
              onClick={() => setAutoRotate((v) => !v)}
              testId="toggle-autorotate"
            >
              <RefreshCw className={`h-4 w-4 ${autoRotate ? 'animate-spin [animation-duration:3s]' : ''}`} aria-hidden="true" />
            </ToolButton>
            <ToolButton
              label={showHotspots ? 'Hide hotspots' : 'Show hotspots'}
              active={showHotspots}
              onClick={() => setShowHotspots((v) => !v)}
              testId="toggle-hotspots"
            >
              {showHotspots ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
            </ToolButton>
            <ToolButton
              label={lite ? 'Lite quality on — switch to standard' : 'Standard quality — switch to lite'}
              active={lite}
              onClick={() => setLite((v) => !v)}
              testId="toggle-quality"
            >
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton
              label={fullscreenLike ? 'Exit fullscreen' : 'Enter fullscreen'}
              onClick={toggleFullscreen}
              testId="toggle-fullscreen"
            >
              {fullscreenLike ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
            </ToolButton>
          </div>

          {/* Bottom view switcher */}
          <div className="absolute inset-x-0 bottom-4 z-30 flex justify-center px-3">
            <div
              className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-ink-950/70 p-1 backdrop-blur-xl no-scrollbar"
              role="group"
              aria-label="Camera views"
            >
              {views.map((v) => {
                const active = view === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`view-${v.id}`}
                    disabled={v.locked}
                    aria-pressed={active}
                    title={v.locked ? 'Interior view is not calibrated for this model — only the Ferrari 458 Italia has a verified in-cabin camera rig.' : `Switch to ${v.label} view`}
                    onClick={() => goView(v.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[10px] font-medium uppercase tracking-wider2 transition ${
                      active
                        ? 'bg-rosso-500 text-white shadow-glow'
                        : v.locked
                          ? 'cursor-not-allowed text-bone-500'
                          : 'text-bone-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {v.locked && <Lock className="h-3 w-3" aria-hidden="true" />}
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* Fallback when WebGL is unavailable or the 3D stage failed. */
        <div className="flex h-full min-h-[360px] flex-col" data-testid="viewer-fallback">
          <div className="relative flex-1 overflow-hidden bg-ink-900">
            <img
              src={heroImage}
              alt={`${car.fullName} — showroom render`}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="label-mono text-champagne-400">{webgl ? '3D stage unavailable' : '3D needs WebGL'}</p>
              <h3 className="mt-1 font-display text-3xl tracking-wide text-bone-50 sm:text-4xl">
                {webgl ? 'SHOWROOM PAUSED' : '2D SHOWROOM MODE'}
              </h3>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-bone-300">
                {webgl
                  ? 'The interactive 3D stage could not continue on this device. The verified renders, component data and specifications are still available.'
                  : 'Your browser or device could not start a WebGL session, so the interactive 3D model is switched off. You can still explore the verified renders and every specification.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-primary !py-2.5"
                  onClick={() => {
                    setShowFallback(false);
                    setFallbackActive(false);
                    setReady(false);
                    setStageKey((k) => k + 1);
                  }}
                >
                  Retry 3D stage
                </button>
                {onFallback && (
                  <button type="button" className="btn-secondary !py-2.5" onClick={onFallback}>
                    <ImageIcon className="h-4 w-4" aria-hidden="true" /> Open gallery
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

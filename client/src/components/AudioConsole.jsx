import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Howl, Howler } from 'howler';
import {
  Play,
  Square,
  Volume2,
  VolumeX,
  ExternalLink,
  Info,
  AlertTriangle,
  Disc3,
  AudioLines,
} from 'lucide-react';
import { formatDuration } from '../lib/format.js';

const CUE_LABELS = {
  start: 'Start engine',
  idle: 'Idle',
  rev: 'Rev engine',
  acceleration: 'Acceleration',
  exhaust: 'Exhaust',
  racing: 'Racing sound',
};

const FALLBACK_CUES = Object.keys(CUE_LABELS).map((id) => ({ id, label: CUE_LABELS[id], available: false }));

function Waveform({ peaks = [], fraction = 0, onSeek, interactive = false, accent = '#f23b31', dim = false, testId = 'audio-waveform' }) {
  const bars = peaks.length ? peaks : Array.from({ length: 72 }, (_, i) => 0.18 + 0.08 * Math.abs(Math.sin(i * 0.55)));
  const handleClick = (e) => {
    if (!interactive || !onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    onSeek(x);
  };
  return (
    <div
      data-testid={testId}
      onClick={handleClick}
      role={interactive ? 'slider' : undefined}
      aria-label={interactive ? 'Seek within the current excerpt' : undefined}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? 100 : undefined}
      aria-valuenow={interactive ? Math.round(fraction * 100) : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'ArrowRight') onSeek?.(Math.min(1, fraction + 0.05));
              if (e.key === 'ArrowLeft') onSeek?.(Math.max(0, fraction - 0.05));
            }
          : undefined
      }
      className={`flex h-16 w-full items-center gap-[2px] sm:h-20 ${interactive ? 'cursor-pointer' : ''}`}
    >
      {bars.map((p, i) => {
        const height = Math.max(6, Math.min(100, Math.round(p * 100)));
        const played = i / bars.length < fraction;
        return (
          <span
            key={i}
            className="flex-1 rounded-full transition-[background-color,opacity] duration-150"
            style={{
              height: `${height}%`,
              background: played ? accent : dim ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.26)',
              opacity: dim ? 0.6 : 1,
            }}
          />
        );
      })}
    </div>
  );
}

export default function AudioConsole({ audio, accent = '#f23b31', className = '' }) {
  const available = Boolean(audio?.available);
  const cues = useMemo(() => {
    if (!audio?.cues?.length) return FALLBACK_CUES;
    return audio.cues.map((c) => ({ ...c, label: CUE_LABELS[c.id] || c.label }));
  }, [audio]);

  const [activeCue, setActiveCue] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(null);

  const howlsRef = useRef(new Map());
  const activeRef = useRef(null);
  const timerRef = useRef(null);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(false);
  const lastVolumeRef = useRef(volume);
  const toggleRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const teardown = useCallback(() => {
    clearTimer();
    howlsRef.current.forEach((h) => {
      try {
        h.stop();
        h.unload();
      } catch {
        /* ignore */
      }
    });
    howlsRef.current = new Map();
    activeRef.current = null;
  }, []);

  // Reset when switching vehicle or when audio payload changes.
  useEffect(() => {
    teardown();
    setActiveCue(null);
    setPlaying(false);
    setElapsed(0);
    setDuration(0);
    setError(null);
    return teardown;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio?.carId, audio?.available]);

  useEffect(() => {
    volumeRef.current = muted ? 0 : volume;
    mutedRef.current = muted;
    try {
      Howler.volume(volumeRef.current);
    } catch {
      /* ignore */
    }
  }, [volume, muted]);

  const startTimer = useCallback(() => {
    clearTimer();
    let last = 0;
    timerRef.current = setInterval(() => {
      const howl = activeRef.current;
      if (!howl) return;
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      try {
        const pos = howl.seek() || 0;
        const dur = howl.duration() || 0;
        setElapsed(Number.isFinite(pos) ? pos : 0);
        if (dur > 0) setDuration(dur);
      } catch {
        /* ignore */
      }
    }, 70);
  }, []);

  const ensureHowl = useCallback(
    (cue) => {
      const existing = howlsRef.current.get(cue.id);
      if (existing) return existing;
      const howl = new Howl({
        src: [cue.file],
        format: ['mp3'],
        html5: false,
        preload: true,
        volume: 1,
        onplay: () => {
          setPlaying(true);
          setError(null);
          startTimer();
        },
        onend: () => {
          clearTimer();
          setPlaying(false);
          setElapsed(0);
        },
        onstop: () => {
          clearTimer();
          setPlaying(false);
        },
        onpause: () => {
          clearTimer();
          setPlaying(false);
        },
        onloaderror: () => {
          setError('The recording file could not be loaded. Check your connection and try again.');
          setPlaying(false);
        },
        onplayerror: () => {
          setError('Playback was blocked or the audio device is unavailable. Press the cue again to retry.');
          setPlaying(false);
        },
      });
      howlsRef.current.set(cue.id, howl);
      return howl;
    },
    [startTimer]
  );

  const stopAll = useCallback(() => {
    howlsRef.current.forEach((h) => {
      try {
        h.stop();
      } catch {
        /* ignore */
      }
    });
    clearTimer();
    activeRef.current = null;
    setPlaying(false);
    setElapsed(0);
  }, []);

  const playCue = useCallback(
    (cue) => {
      if (!available || !cue.available || !cue.file) return;
      setError(null);
      const current = activeRef.current;
      const isCurrent = activeCue === cue.id;

      if (isCurrent && playing) {
        // Clicking the playing cue stops it.
        try {
          current?.stop();
        } catch {
          /* ignore */
        }
        clearTimer();
        setPlaying(false);
        setElapsed(0);
        return;
      }

      // Stop any other playing cue before starting this one.
      howlsRef.current.forEach((h, id) => {
        if (id !== cue.id) {
          try {
            h.stop();
          } catch {
            /* ignore */
          }
        }
      });

      try {
        Howler.volume(mutedRef.current ? 0 : volumeRef.current);
        const howl = ensureHowl(cue);
        activeRef.current = howl;
        setActiveCue(cue.id);
        setDuration(cue.duration || 0);
        setElapsed(0);
        howl.seek(0);
        howl.play();
      } catch {
        setError('Audio playback could not be started in this browser.');
      }
    },
    [activeCue, available, ensureHowl, playing]
  );
  toggleRef.current = playCue;

  const seekFraction = useCallback(
    (fraction) => {
      const howl = activeRef.current;
      if (!howl) return;
      const dur = howl.duration() || duration || 0;
      if (!dur) return;
      const pos = Math.min(Math.max(fraction, 0), 1) * dur;
      try {
        howl.seek(pos);
        setElapsed(pos);
      } catch {
        /* ignore */
      }
    },
    [duration]
  );

  const stop = useCallback(() => {
    stopAll();
  }, [stopAll]);

  const toggleMute = () => {
    setMuted((m) => {
      if (!m) lastVolumeRef.current = volume || 0.8;
      else if (volume === 0) setVolume(lastVolumeRef.current || 0.8);
      return !m;
    });
  };

  const active = cues.find((c) => c.id === activeCue) || null;
  const displayCue = active || cues.find((c) => c.available) || cues[0];
  const displayDuration = active && duration > 0 ? duration : displayCue?.duration || 0;
  const fraction = active && displayDuration > 0 ? Math.min(1, elapsed / displayDuration) : 0;
  const statusLabel = playing && active ? `Now playing · ${active.label}` : active ? `${active.label} · stopped` : 'Ready · starts only when you press a cue';

  return (
    <div className={`panel relative overflow-hidden ${className}`} data-testid="audio-console">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{ background: accent }}
        aria-hidden="true"
      />
      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:p-10">
        {/* Left: waveform + transport */}
        <div className="flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-mono flex items-center gap-1.5 text-rosso-400">
                <AudioLines className="h-3.5 w-3.5" aria-hidden="true" /> Engine &amp; exhaust audio
              </span>
              <span className="text-bone-600">/</span>
              <span className="label-mono text-bone-500">Synthesised audio is never used</span>
            </div>
            <h3 className="mt-3 font-display text-4xl leading-none tracking-wide text-bone-50 sm:text-5xl">
              LISTEN TO THE MACHINE
            </h3>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-bone-400">
              {available
                ? 'Six short excerpts cut from one continuous, vehicle-specific recording. Nothing is pitch-shifted, looped or generated — playback begins only when you choose a cue.'
                : 'This vehicle has no licensed, vehicle-specific recording in the archive yet. We never borrow another car’s sound or synthesise an engine note.'}
            </p>
          </div>

          {available ? (
            <>
              <div className="rounded-2xl border border-white/10 bg-ink-950/60 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider2 text-bone-300" data-testid="audio-now-playing">
                    {statusLabel}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-bone-500" data-testid="audio-time">
                    {active ? `${formatDuration(elapsed)} / ${formatDuration(displayDuration)}` : '— / —'}
                  </span>
                </div>
                <Waveform
                  peaks={displayCue?.peaks || []}
                  fraction={active ? fraction : 0}
                  accent={accent}
                  interactive={Boolean(active)}
                  onSeek={seekFraction}
                  dim={!active}
                />
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    data-testid="audio-stop"
                    onClick={stop}
                    disabled={!playing}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-[10px] font-bold uppercase tracking-wider2 text-bone-100 transition hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Square className="h-3 w-3" aria-hidden="true" /> Stop
                  </button>
                  <div className="ml-auto flex min-w-0 flex-1 items-center gap-2.5 sm:max-w-[240px]">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="text-bone-300 transition hover:text-white"
                      aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                      aria-pressed={muted}
                    >
                      {muted || volume === 0 ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={muted ? 0 : Math.round(volume * 100)}
                      onChange={(e) => {
                        const v = Number(e.target.value) / 100;
                        setMuted(false);
                        setVolume(v);
                      }}
                      aria-label="Volume"
                      data-testid="audio-volume"
                      className="h-1.5 w-full flex-1 cursor-pointer accent-rosso-500"
                      style={{ accentColor: accent }}
                    />
                    <span className="w-9 text-right font-mono text-[10px] tabular-nums text-bone-400">
                      {muted ? 0 : Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rosso-500/30 bg-rosso-500/10 p-4 text-sm text-bone-100" role="alert">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rosso-400" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-ink-950/60 p-5" data-testid="audio-unavailable">
              <div className="flex items-center gap-2 text-champagne-300">
                <Disc3 className="h-4 w-4" aria-hidden="true" />
                <span className="font-mono text-[10px] uppercase tracking-wider2">Unavailable</span>
              </div>
              <p className="mt-3 font-display text-3xl leading-none tracking-wide text-bone-50">
                Authentic recording currently unavailable.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-bone-400">{audio?.reason || 'No verified vehicle-specific recording was found.'}</p>
              <div className="mt-4">
                <Waveform peaks={[]} dim testId="audio-waveform-unavailable" />
              </div>
            </div>
          )}
        </div>

        {/* Right: cues + credits */}
        <div className="flex flex-col gap-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="label-mono text-bone-500">Cue excerpts · {available ? '6 of 6 available' : 'unavailable'}</span>
              {available && <span className="chip !border-emerald-400/25 !bg-emerald-400/10 !text-emerald-300">CC BY 3.0</span>}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cues.map((cue, i) => {
                const isActive = activeCue === cue.id;
                const isPlaying = isActive && playing;
                const disabled = !available || !cue.available || !cue.file;
                return (
                  <button
                    key={cue.id}
                    type="button"
                    data-testid={`audio-cue-${cue.id}`}
                    disabled={disabled}
                    aria-pressed={isPlaying}
                    onClick={() => playCue(cue)}
                    title={disabled ? 'Authentic recording currently unavailable.' : isPlaying ? `Stop ${cue.label}` : `Play ${cue.label} excerpt`}
                    className={`group relative flex flex-col gap-2 rounded-2xl border p-3.5 text-left transition duration-300 disabled:cursor-not-allowed disabled:opacity-45 ${
                      isActive
                        ? 'border-transparent bg-white/[0.07]'
                        : 'border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06]'
                    }`}
                    style={isActive ? { borderColor: `${accent}aa`, boxShadow: `0 0 0 1px ${accent}44, 0 14px 40px -22px ${accent}` } : undefined}
                  >
                    <span className="flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase tracking-wider2 text-bone-500">0{i + 1}</span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                          isPlaying ? 'border-transparent text-ink-950' : 'border-white/15 bg-ink-950/60 text-bone-200 group-hover:border-white/35'
                        }`}
                        style={isPlaying ? { background: accent } : undefined}
                        aria-hidden="true"
                      >
                        {isPlaying ? <Square className="h-3 w-3" /> : <Play className="ml-0.5 h-3 w-3" />}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] font-medium uppercase leading-snug tracking-[0.12em] text-bone-100">{cue.label}</span>
                    <span className="font-mono text-[9px] tabular-nums text-bone-500">
                      {disabled ? 'Not available' : `${formatDuration(cue.duration)} excerpt`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {available && audio.recording && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-bone-400">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bone-500" aria-hidden="true" />
                <div className="min-w-0 space-y-2">
                  <p className="text-bone-200">
                    <span className="font-semibold">Source recording:</span>{' '}
                    <a
                      href={audio.recording.sourcePage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-bone-100 underline decoration-white/25 underline-offset-2 transition hover:text-rosso-400"
                    >
                      {audio.recording.title} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>{' '}
                    by {audio.recording.performer} via {audio.recording.source}, licensed{' '}
                    <a
                      href={audio.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-white/25 underline-offset-2 transition hover:text-rosso-400"
                    >
                      {audio.license}
                    </a>
                    .
                  </p>
                  <p>{audio.recording.modificationNote}</p>
                  {audio.notice && <p className="text-bone-500">{audio.notice}</p>}
                </div>
              </div>
            </div>
          )}
          {!available && (
            <p className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-bone-500">
              Audio policy: every recording must be vehicle-specific, traceable to a source page and licensed for
              commercial use with attribution. Missing recordings stay visibly unavailable until a verified file is
              added.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

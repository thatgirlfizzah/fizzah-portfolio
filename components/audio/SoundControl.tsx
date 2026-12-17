import {useEffect, useId, useRef, useState} from 'react';
import {SlidersHorizontal, Volume2, VolumeX} from 'lucide-react';
import {useAudio} from '../../audio/useAudio';
import {useArchive} from '../../app/providers';
import {useReducedMotion} from '../../hooks/useReducedMotion';

function BotanicalWaveform({active, reducedMotion}: {active: boolean; reducedMotion: boolean}) {
  const heights = active ? [8, 13, 10, 6] : [5, 7, 5, 4];
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-3.5 items-end gap-[2px]"
      data-audio-bars={active ? 'active' : 'muted'}
    >
      {heights.map((h, idx) => (
        <span
          key={idx}
          className={`w-[2px] rounded-full transition-all duration-300 ${
            active
              ? 'bg-[var(--warm-brown)] opacity-90'
              : 'bg-[var(--botanical-ink-muted)] opacity-55'
          } ${active && !reducedMotion ? 'animate-pulse' : ''}`}
          style={{
            height: `${h}px`,
            animationDelay: active && !reducedMotion ? `${idx * 140}ms` : undefined,
            animationDuration: active && !reducedMotion ? '1.8s' : undefined,
          }}
        />
      ))}
    </span>
  );
}

export function PreludeSoundToggle({disabled = false}: {disabled?: boolean}) {
  const {preferences, soundscapeLabel, toggleEnabled, setAmbientLevel} = useAudio();
  const {setCursor, resetCursor} = useArchive();
  const reducedMotion = useReducedMotion();
  const ambientPct = Math.round(preferences.ambientLevel * 100);

  return (
    <div className="mt-3 flex flex-col items-center gap-2">
      <button
        type="button"
        data-testid="prelude-sound-toggle"
        data-audio-enabled={preferences.enabled ? 'true' : 'false'}
        data-audio-hover="none"
        disabled={disabled}
        aria-pressed={preferences.enabled}
        aria-label={
          preferences.enabled
            ? `Turn archive sound off (${soundscapeLabel})`
            : 'Turn archive sound on before entering'
        }
        title={preferences.enabled ? `${soundscapeLabel} active` : 'Enable subtle botanical ambience'}
        onClick={() => {
          void toggleEnabled();
        }}
        onMouseEnter={() => {
          if (!disabled) {
            setCursor('interactive', preferences.enabled ? 'Mute' : 'Sound On');
          }
        }}
        onMouseLeave={resetCursor}
        className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)]/75 px-3.5 py-1 font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[var(--botanical-ink-muted)] backdrop-blur-sm transition-colors duration-200 hover:border-[var(--hairline-strong)] hover:text-[var(--botanical-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--botanical-ink)] disabled:pointer-events-none"
      >
        <BotanicalWaveform active={preferences.enabled} reducedMotion={reducedMotion} />
        <span>{preferences.enabled ? 'Sound On' : 'Sound Off'}</span>
      </button>

      {preferences.enabled && !disabled && (
        <label className="inline-flex items-center gap-2.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)]/80 px-3 py-1 backdrop-blur-sm">
          <span className="font-mono-meta text-[9px] uppercase tracking-[0.16em] text-[var(--botanical-ink-muted)]">
            Background
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={ambientPct}
            aria-label="Background ambient sound volume"
            data-testid="prelude-ambient-slider"
            onChange={(e) => setAmbientLevel(Number(e.target.value) / 100)}
            className="h-1 w-20 cursor-pointer accent-[var(--muted-sage)]"
          />
          <span className="w-7 text-right font-mono-meta text-[9px] text-[var(--botanical-ink-muted)]">
            {ambientPct}%
          </span>
        </label>
      )}
    </div>
  );
}

export function SoundControl() {
  const {
    preferences,
    isAudioActive,
    soundscapeLabel,
    toggleEnabled,
    setMasterVolume,
    setAmbientLevel,
    setEffectsLevel,
    playEvent,
  } = useAudio();
  const {setCursor, resetCursor} = useArchive();
  const reducedMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const masterPct = Math.round(preferences.masterVolume * 100);
  const ambientPct = Math.round(preferences.ambientLevel * 100);
  const effectsPct = Math.round(preferences.effectsLevel * 100);

  return (
    <div
      ref={rootRef}
      className="relative flex items-center gap-1.5"
      data-audio-enabled={preferences.enabled ? 'true' : 'false'}
      data-audio-active={isAudioActive ? 'true' : 'false'}
      data-soundscape={soundscapeLabel}
    >
      <div className="inline-flex h-10 items-center rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] transition-colors">
        <button
          ref={triggerRef}
          type="button"
          data-testid="header-sound-control"
          aria-expanded={open}
          aria-controls={popoverId}
          aria-label={`Archive sound settings (${preferences.enabled ? soundscapeLabel : 'Muted'})`}
          onClick={() => {
            setOpen((prev) => {
              const next = !prev;
              playEvent(next ? 'nav-open' : 'nav-close');
              return next;
            });
          }}
          onMouseEnter={() =>
            setCursor('interactive', preferences.enabled ? 'Sound Mixer' : 'Sound Off')
          }
          onMouseLeave={resetCursor}
          className="inline-flex h-full min-w-[40px] shrink-0 items-center justify-center gap-2 rounded-full px-3 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)]"
        >
          <BotanicalWaveform active={preferences.enabled} reducedMotion={reducedMotion} />
          <span className="hidden whitespace-nowrap xl:inline">
            {preferences.enabled ? 'Sound' : 'Muted'}
          </span>
          <SlidersHorizontal
            className="hidden h-3 w-3 text-[var(--botanical-ink-muted)] sm:inline"
            aria-hidden="true"
          />
        </button>

        {preferences.enabled && (
          <label
            title="Adjust background ambient sound"
            className="hidden items-center gap-1.5 border-l border-[var(--hairline-ink)] pl-2.5 pr-3 xl:inline-flex"
          >
            <span className="font-mono-meta text-[10px] text-[var(--botanical-ink-muted)]">
              Ambient
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={ambientPct}
              aria-label="Quick background ambient sound volume"
              data-testid="header-inline-ambient-slider"
              onChange={(e) => setAmbientLevel(Number(e.target.value) / 100)}
              className="h-1 w-14 cursor-pointer accent-[var(--muted-sage)]"
            />
          </label>
        )}
      </div>

      {open && (
        <div
          id={popoverId}
          role="region"
          aria-label="Botanical Soundscape Controls"
          data-testid="sound-popover"
          className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] p-4 text-[var(--botanical-ink)] shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-[var(--hairline-ink)] pb-3">
            <div>
              <p className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[var(--botanical-ink-muted)]">
                Acoustic Environment
              </p>
              <p className="font-display text-lg font-medium leading-tight text-[var(--botanical-ink)]">
                {soundscapeLabel}
              </p>
            </div>

            <button
              type="button"
              data-testid="sound-toggle-switch"
              aria-pressed={preferences.enabled}
              aria-label={preferences.enabled ? 'Mute archive sound' : 'Enable archive sound'}
              onClick={() => {
                void toggleEnabled();
              }}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                preferences.enabled
                  ? 'border-[var(--botanical-ink)] bg-[var(--botanical-ink)] text-[var(--soft-ivory)]'
                  : 'border-[var(--hairline-strong)] bg-[var(--paper-cream)] text-[var(--botanical-ink)] hover:bg-[var(--warm-parchment)]'
              }`}
            >
              {preferences.enabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Off</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3.5 space-y-3">
            <label className="block">
              <div className="mb-1 flex items-center justify-between font-mono-meta text-[11px] text-[var(--botanical-ink)]">
                <span>Background / Ambient</span>
                <span>{ambientPct === 0 ? 'Off (0%)' : `${ambientPct}%`}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={ambientPct}
                aria-label="Background ambient sound volume"
                data-testid="sound-ambient-slider"
                onChange={(e) => setAmbientLevel(Number(e.target.value) / 100)}
                className="h-1.5 w-full cursor-pointer accent-[var(--muted-sage)]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex items-center justify-between font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                <span>Master Volume</span>
                <span>{masterPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={masterPct}
                aria-label="Master volume"
                data-testid="sound-master-slider"
                onChange={(e) => setMasterVolume(Number(e.target.value) / 100)}
                className="h-1.5 w-full cursor-pointer accent-[var(--warm-brown)]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex items-center justify-between font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                <span>Tactile &amp; Chimes</span>
                <span>{effectsPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={effectsPct}
                aria-label="Interaction effects volume"
                data-testid="sound-effects-slider"
                onChange={(e) => setEffectsLevel(Number(e.target.value) / 100)}
                className="h-1.5 w-full cursor-pointer accent-[var(--dusty-rose)]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

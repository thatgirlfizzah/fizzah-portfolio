import {useCallback, useEffect, useRef} from 'react';
import {useArchive} from '../../app/providers';
import {useTheme} from '../../app/theme';
import {useAudio} from '../../audio/useAudio';
import {PreludeSoundToggle} from '../../components/audio/SoundControl';
import {useMediaQuery} from '../../hooks/useMediaQuery';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {
  computePreludeChoreography,
  PRELUDE_BLOOM_DURATION_MS,
  PRELUDE_REDUCED_DURATION_MS,
  PRELUDE_RETURN_DURATION_MS,
} from '../../scenes/preludeChoreography';

function applyHomepageRevealVars(opacity: number, translateY: number) {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.style.setProperty('--prelude-homepage-opacity', opacity.toFixed(4));
  root.style.setProperty('--prelude-homepage-y', `${translateY.toFixed(2)}px`);
}

function clearHomepageRevealVars() {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.style.removeProperty('--prelude-homepage-opacity');
  root.style.removeProperty('--prelude-homepage-y');
}

export function PreludeCurtain() {
  const {
    preludeDismissed,
    preludeStage,
    preludeProgressRef,
    startPreludeBloom,
    markPreludeRevealing,
    dismissPrelude,
    finishReturnToPrelude,
    webglFailed,
    setCursor,
    resetCursor,
  } = useArchive();
  const {theme} = useTheme();
  const {triggerBloomSequence} = useAudio();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = useReducedMotion();

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const uiGroupRef = useRef<HTMLDivElement | null>(null);
  const fallbackOuterLeftRef = useRef<SVGGElement | null>(null);
  const fallbackOuterRightRef = useRef<SVGGElement | null>(null);
  const fallbackInnerLeftRef = useRef<SVGGElement | null>(null);
  const fallbackInnerRightRef = useRef<SVGGElement | null>(null);
  const fallbackGlowRef = useRef<SVGCircleElement | null>(null);
  const rafRef = useRef(0);

  // Store changing callbacks/flags in refs so blooming -> revealing state update never cancels rAF
  const isMobileRef = useRef(isMobile);
  const reducedMotionRef = useRef(reducedMotion);
  const webglFailedRef = useRef(webglFailed);
  const markRevealingRef = useRef(markPreludeRevealing);
  const dismissRef = useRef(dismissPrelude);
  const finishReturnRef = useRef(finishReturnToPrelude);
  const resetCursorRef = useRef(resetCursor);

  isMobileRef.current = isMobile;
  reducedMotionRef.current = reducedMotion;
  webglFailedRef.current = webglFailed;
  markRevealingRef.current = markPreludeRevealing;
  dismissRef.current = dismissPrelude;
  finishReturnRef.current = finishReturnToPrelude;
  resetCursorRef.current = resetCursor;

  const isDark = theme === 'dark';
  const isBloomingForward = preludeStage === 'blooming' || preludeStage === 'revealing';
  const isReturning = preludeStage === 'returning';

  // Ensure initial CSS variables conceal the homepage cleanly while prelude is closed
  useEffect(() => {
    if (preludeDismissed) {
      clearHomepageRevealVars();
      return;
    }
    if (preludeStage === 'closed') {
      applyHomepageRevealVars(0, 14);
      if (veilRef.current) {
        veilRef.current.style.opacity = '1';
      }
      if (uiGroupRef.current) {
        uiGroupRef.current.style.opacity = '1';
        uiGroupRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
    }
  }, [preludeDismissed, preludeStage]);

  useEffect(() => {
    return () => {
      clearHomepageRevealVars();
    };
  }, []);

  // Drive the multi-phase blooming choreography at 60fps with zero React re-renders per frame
  useEffect(() => {
    if (!isBloomingForward) {
      return;
    }

    const duration = reducedMotionRef.current
      ? PRELUDE_REDUCED_DURATION_MS
      : PRELUDE_BLOOM_DURATION_MS;
    const startTime = performance.now();
    let revealingSignaled = false;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const rawProgress = Math.min(1, elapsed / duration);
      preludeProgressRef.current = rawProgress;

      const choreo = computePreludeChoreography(rawProgress, isMobileRef.current, 0.65, 0.39);

      if (veilRef.current) {
        veilRef.current.style.opacity = String(choreo.veilOpacity);
      }
      if (uiGroupRef.current) {
        uiGroupRef.current.style.opacity = String(choreo.uiOpacity);
        uiGroupRef.current.style.transform = `translate3d(0, ${choreo.uiTranslateY.toFixed(2)}px, 0)`;
      }

      // Sync CSS variables driving the homepage shell fade-in
      applyHomepageRevealVars(choreo.homepageOpacity, choreo.homepageTranslateY);

      // Update WebGL-unavailable SVG lily fallback if visible
      if (webglFailedRef.current) {
        const outerSpread = Math.min(44, Math.max(0, (choreo.outerPetalAngles[0] + 0.12) * 52));
        const innerSpread = Math.min(28, Math.max(0, (choreo.innerPetalAngles[0] + 0.14) * 42));
        if (fallbackOuterLeftRef.current) {
          fallbackOuterLeftRef.current.style.transform = `rotate(${(-outerSpread).toFixed(2)}deg)`;
        }
        if (fallbackOuterRightRef.current) {
          fallbackOuterRightRef.current.style.transform = `rotate(${outerSpread.toFixed(2)}deg)`;
        }
        if (fallbackInnerLeftRef.current) {
          fallbackInnerLeftRef.current.style.transform = `rotate(${(-innerSpread).toFixed(2)}deg)`;
        }
        if (fallbackInnerRightRef.current) {
          fallbackInnerRightRef.current.style.transform = `rotate(${innerSpread.toFixed(2)}deg)`;
        }
        if (fallbackGlowRef.current) {
          fallbackGlowRef.current.style.opacity = String(0.18 + choreo.coreGlow * 0.72);
        }
      }

      if (!revealingSignaled && rawProgress >= 0.64) {
        revealingSignaled = true;
        markRevealingRef.current();
      }

      if (rawProgress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        clearHomepageRevealVars();
        resetCursorRef.current();
        dismissRef.current();
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [isBloomingForward, preludeProgressRef]);

  // Smooth reverse-dissolve transition when clicking the header wordmark to return to the bud
  useEffect(() => {
    if (!isReturning) {
      return;
    }

    const duration = reducedMotionRef.current ? 180 : PRELUDE_RETURN_DURATION_MS;
    const startTime = performance.now();

    if (veilRef.current) {
      veilRef.current.style.opacity = '0';
    }
    if (uiGroupRef.current) {
      uiGroupRef.current.style.opacity = '0';
      uiGroupRef.current.style.transform = 'translate3d(0, -10px, 0)';
    }
    applyHomepageRevealVars(1, 0);

    const stepReturn = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      preludeProgressRef.current = Math.max(0, 1 - eased);

      const veilOp = Math.min(1, Math.pow(eased, 0.72));
      const uiOp = Math.max(0, (eased - 0.35) / 0.65);
      const uiTy = (1 - uiOp) * -10;
      const hpOp = Math.max(0, 1 - eased * 1.25);
      const hpTy = eased * 12;

      if (veilRef.current) {
        veilRef.current.style.opacity = String(veilOp);
      }
      if (uiGroupRef.current) {
        uiGroupRef.current.style.opacity = String(uiOp);
        uiGroupRef.current.style.transform = `translate3d(0, ${uiTy.toFixed(2)}px, 0)`;
      }
      applyHomepageRevealVars(hpOp, hpTy);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(stepReturn);
      } else {
        preludeProgressRef.current = 0;
        if (veilRef.current) {
          veilRef.current.style.opacity = '1';
        }
        if (uiGroupRef.current) {
          uiGroupRef.current.style.opacity = '1';
          uiGroupRef.current.style.transform = 'translate3d(0, 0, 0)';
        }
        applyHomepageRevealVars(0, 14);
        finishReturnRef.current();
      }
    };

    rafRef.current = window.requestAnimationFrame(stepReturn);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [isReturning, preludeProgressRef]);

  const handleEnter = useCallback(() => {
    if (preludeStage !== 'closed') {
      return;
    }
    resetCursor();
    const duration = reducedMotionRef.current
      ? PRELUDE_REDUCED_DURATION_MS
      : PRELUDE_BLOOM_DURATION_MS;
    triggerBloomSequence(duration);
    startPreludeBloom();
  }, [preludeStage, resetCursor, startPreludeBloom, triggerBloomSequence]);

  if (preludeDismissed) {
    return null;
  }

  const isLocked = preludeStage !== 'closed';

  // Peripheral atmospheric veil keeps the central WebGL lily bud unobstructed & luminous
  const veilGradient = isDark
    ? 'radial-gradient(circle at 50% 48%, rgba(19, 24, 21, 0.0) 0%, rgba(19, 24, 21, 0.28) 34%, rgba(19, 24, 21, 0.88) 76%, rgba(19, 24, 21, 0.96) 100%)'
    : 'radial-gradient(circle at 50% 48%, rgba(241, 235, 221, 0.0) 0%, rgba(241, 235, 221, 0.32) 34%, rgba(241, 235, 221, 0.88) 76%, rgba(241, 235, 221, 0.96) 100%)';

  const auraBackground = isDark
    ? 'radial-gradient(circle, rgba(232, 196, 197, 0.14) 0%, rgba(231, 197, 141, 0.08) 42%, transparent 72%)'
    : 'radial-gradient(circle, rgba(221, 166, 170, 0.22) 0%, rgba(229, 204, 115, 0.11) 42%, transparent 72%)';

  return (
    <div
      ref={curtainRef}
      data-testid="prelude-curtain"
      data-prelude-stage={preludeStage}
      role="region"
      aria-label="Fizzah Imtiaz Archive Entrance"
      className={`fixed inset-0 z-[55] flex flex-col items-center justify-between px-6 py-6 sm:py-7 md:py-8 ${
        isLocked ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Atmospheric peripheral veil + soft backlit core glow around the 3D bud */}
      <div ref={veilRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0" style={{background: veilGradient}} />
        <div
          className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl sm:h-[26rem] sm:w-[26rem]"
          style={{background: auraBackground}}
        />
      </div>

      {/* Graceful SVG closed-to-blooming lily fallback when WebGL is unavailable */}
      {webglFailed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 280 340"
            className="h-64 w-56 sm:h-80 sm:w-64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="preludeCoreGlow" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stopColor={isDark ? '#FFE4B5' : '#FFF1CF'} stopOpacity="0.95" />
                <stop offset="100%" stopColor={isDark ? '#FFE4B5' : '#FFF1CF'} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              ref={fallbackGlowRef}
              cx="140"
              cy="158"
              r="58"
              fill="url(#preludeCoreGlow)"
              opacity="0.18"
            />
            <path
              d="M140 245 L140 315"
              stroke={isDark ? '#6E8770' : '#6E8C69'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <g ref={fallbackOuterLeftRef} style={{transformOrigin: '140px 236px'}}>
              <path
                d="M140 236 C105 190 108 112 140 62 C134 128 134 185 140 236 Z"
                fill={isDark ? '#6E8770' : '#8CAD86'}
                fillOpacity="0.88"
              />
            </g>
            <g ref={fallbackOuterRightRef} style={{transformOrigin: '140px 236px'}}>
              <path
                d="M140 236 C175 190 172 112 140 62 C146 128 146 185 140 236 Z"
                fill={isDark ? '#87789E' : '#A793C4'}
                fillOpacity="0.86"
              />
            </g>
            <g ref={fallbackInnerLeftRef} style={{transformOrigin: '140px 234px'}}>
              <path
                d="M140 234 C114 188 118 118 140 72 C137 132 137 184 140 234 Z"
                fill={isDark ? '#9E7074' : '#D38E95'}
                fillOpacity="0.93"
              />
            </g>
            <g ref={fallbackInnerRightRef} style={{transformOrigin: '140px 234px'}}>
              <path
                d="M140 234 C166 188 162 118 140 72 C143 132 143 184 140 234 Z"
                fill={isDark ? '#A8866C' : '#DCA982'}
                fillOpacity="0.92"
              />
            </g>
            <path
              d="M140 238 C122 186 126 112 140 66 C154 112 158 186 140 238 Z"
              fill={isDark ? '#B9888B' : '#E3B4B8'}
              fillOpacity="0.95"
            />
            <path
              d="M120 226 Q140 250 160 226 L146 244 Q140 252 134 244 Z"
              fill={isDark ? '#4E6552' : '#6E8C69'}
            />
          </svg>
        </div>
      )}

      {/* Editorial typography lockup + Enter Archive control */}
      <div
        ref={uiGroupRef}
        className="relative z-10 flex h-full w-full max-w-2xl flex-col items-center justify-between text-center will-change-transform"
      >
        {/* Top lockup framing the bud cleanly without covering it */}
        <header className="flex flex-col items-center pt-0">
          <p className="font-mono-meta text-[10px] uppercase tracking-[0.28em] text-[var(--botanical-ink-muted)] sm:text-[11px]">
            The Living Archive
          </p>
          <h1
            data-testid="prelude-name"
            className="font-display mt-1.5 text-[2.35rem] font-medium leading-[1.04] tracking-[0.025em] text-[var(--botanical-ink)] sm:mt-2 sm:whitespace-nowrap sm:text-[3.05rem] md:text-[3.45rem]"
          >
            Fizzah Imtiaz
          </h1>
        </header>

        {/* Open central window allowing the closed lily bud to breathe */}
        <div aria-hidden="true" className="min-h-[15rem] flex-1 sm:min-h-[19rem]" />

        {/* Bottom custom non-rectangular Enter Archive control + understated sound toggle */}
        <div className="flex flex-col items-center pb-2 sm:pb-4">
          <button
            type="button"
            data-testid="enter-archive-button"
            data-cursor-mode="interactive"
            aria-label="Enter Archive"
            disabled={isLocked}
            onClick={handleEnter}
            onMouseEnter={() => {
              if (!isLocked) {
                setCursor('interactive', 'Bloom');
              }
            }}
            onMouseLeave={resetCursor}
            className="group relative inline-flex min-h-[48px] flex-col items-center justify-center gap-2.5 px-6 py-2.5 text-[var(--botanical-ink)] transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--botanical-ink)] disabled:pointer-events-none"
          >
            <span className="inline-flex items-center gap-3.5 font-mono-meta text-xs font-medium uppercase tracking-[0.26em] sm:text-[13px]">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3 w-3 text-[var(--dusty-rose)] transition-transform duration-500 group-hover:rotate-45"
                fill="currentColor"
              >
                <path d="M8 0 L10.2 5.8 L16 8 L10.2 10.2 L8 16 L5.8 10.2 L0 8 L5.8 5.8 Z" />
              </svg>
              <span>Enter Archive</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3 w-3 text-[var(--muted-sage)] transition-transform duration-500 group-hover:-rotate-45"
                fill="currentColor"
              >
                <path d="M8 0 L10.2 5.8 L16 8 L10.2 10.2 L8 16 L5.8 10.2 L0 8 L5.8 5.8 Z" />
              </svg>
            </span>

            {/* Expanding hairline underline + delicate central seed point */}
            <span className="relative flex w-44 items-center justify-center sm:w-48">
              <span className="h-px w-full bg-[var(--hairline-strong)] transition-colors duration-300 group-hover:bg-[var(--dusty-rose)]" />
              <span
                aria-hidden="true"
                className="absolute h-1.5 w-1.5 rotate-45 bg-[var(--dusty-rose)] transition-transform duration-500 group-hover:scale-125"
              />
            </span>
          </button>

          <PreludeSoundToggle disabled={isLocked} />
        </div>
      </div>
    </div>
  );
}

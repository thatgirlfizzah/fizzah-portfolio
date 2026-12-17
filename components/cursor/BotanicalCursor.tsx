import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useArchive, type CursorMode} from '../../app/providers';
import {useTheme} from '../../app/theme';
import {useMediaQuery} from '../../hooks/useMediaQuery';
import {useReducedMotion} from '../../hooks/useReducedMotion';

const POLLEN_COUNT = 8;

interface DelegatedHoverState {
  mode: CursorMode;
  label: string;
  overNativeFrame: boolean;
}

function inspectHoveredTarget(target: EventTarget | null): DelegatedHoverState {
  if (!(target instanceof Element)) {
    return {mode: 'default', label: '', overNativeFrame: false};
  }

  if (target.closest('iframe, object, embed, .native-pdf-frame')) {
    return {mode: 'default', label: '', overNativeFrame: true};
  }

  const annotated = target.closest<HTMLElement>('[data-cursor-mode]');
  if (annotated) {
    const mode = (annotated.dataset.cursorMode as CursorMode | undefined) ?? 'interactive';
    const label = annotated.dataset.cursorLabel ?? '';
    return {mode, label, overNativeFrame: false};
  }

  if (target.closest('button, a, [role="button"], [role="tab"], input, textarea, select, summary')) {
    return {mode: 'interactive', label: '', overNativeFrame: false};
  }

  return {mode: 'default', label: '', overNativeFrame: false};
}

export interface CursorThemeConfig {
  pollenColors: string[];
  trailOpacityBase: number;
  trailOpacityMin: number;
  trailSizeClass: string;
  trailShadow: string;
  haloBackground: string;
  seedFill: string;
  seedFilter: string;
  ringBorderLabel: string;
  ringBorderIdle: string;
  ringBgLabel: string;
  ringBgInteractive: string;
  ringShadow: string;
  labelColor: string;
}

export function getCursorThemeConfig(isDark: boolean): CursorThemeConfig {
  if (isDark) {
    return {
      pollenColors: ['#D4B475', '#889980', '#B48386', '#9D8FB3'],
      trailOpacityBase: 0.7,
      trailOpacityMin: 0.12,
      trailSizeClass: 'h-1.5 w-1.5',
      trailShadow: 'none',
      haloBackground:
        'radial-gradient(circle, rgba(212, 180, 117, 0.12), rgba(136, 153, 128, 0.05) 45%, transparent 72%)',
      seedFill: '#ECE6D8',
      seedFilter: 'none',
      ringBorderLabel: 'rgba(236, 230, 216, 0.62)',
      ringBorderIdle: 'rgba(236, 230, 216, 0.3)',
      ringBgLabel: 'rgba(28, 35, 30, 0.92)',
      ringBgInteractive: 'rgba(212, 180, 117, 0.16)',
      ringShadow: 'none',
      labelColor: '#ECE6D8',
    };
  }

  return {
    pollenColors: ['#B85D66', '#C67A52', '#5A8257', '#7A639B', '#4B7B92'],
    trailOpacityBase: 0.92,
    trailOpacityMin: 0.26,
    trailSizeClass: 'h-2 w-2',
    trailShadow: '0 1px 4px rgba(43, 48, 36, 0.26)',
    haloBackground:
      'radial-gradient(circle, rgba(197, 126, 132, 0.24), rgba(125, 150, 114, 0.14) 46%, transparent 72%)',
    seedFill: '#2B3024',
    seedFilter: 'drop-shadow(0 0 2px rgba(250, 246, 236, 0.92))',
    ringBorderLabel: 'rgba(43, 48, 36, 0.78)',
    ringBorderIdle: 'rgba(43, 48, 36, 0.45)',
    ringBgLabel: 'rgba(250, 246, 236, 0.96)',
    ringBgInteractive: 'rgba(221, 166, 170, 0.34)',
    ringShadow: '0 2px 10px rgba(43, 48, 36, 0.12)',
    labelColor: '#2B3024',
  };
}

export function BotanicalCursor() {
  const {cursorState} = useArchive();
  const {theme} = useTheme();
  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = useReducedMotion();

  const [delegated, setDelegated] = useState<DelegatedHoverState>({
    mode: 'default',
    label: '',
    overNativeFrame: false,
  });

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const pollenRefs = useRef<Array<HTMLDivElement | null>>([]);
  const overNativeFrameRef = useRef(false);

  const isDark = theme === 'dark';
  const cursorCfg = getCursorThemeConfig(isDark);
  const cursorCfgRef = useRef(cursorCfg);
  cursorCfgRef.current = cursorCfg;

  const posRef = useRef({
    x: -100,
    y: -100,
    ringX: -100,
    ringY: -100,
    visible: false,
    trail: Array.from({length: POLLEN_COUNT}, () => ({x: -100, y: -100})),
  });

  const enabled = hasFinePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-botanical-cursor');
      return;
    }

    document.body.classList.add('has-botanical-cursor');
    let rafId = 0;

    const updateTargetFromPoint = (clientX: number, clientY: number, fallbackTarget: EventTarget | null) => {
      const topEl = document.elementFromPoint(clientX, clientY) ?? fallbackTarget;
      const next = inspectHoveredTarget(topEl);
      overNativeFrameRef.current = next.overNativeFrame;
      setDelegated((prev) =>
        prev.mode === next.mode &&
        prev.label === next.label &&
        prev.overNativeFrame === next.overNativeFrame
          ? prev
          : next
      );
    };

    const onMove = (e: PointerEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      posRef.current.visible = true;
      updateTargetFromPoint(e.clientX, e.clientY, e.target);
    };

    const onDown = (e: PointerEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      posRef.current.visible = true;
      updateTargetFromPoint(e.clientX, e.clientY, e.target);
    };

    const onLeave = () => {
      posRef.current.visible = false;
    };

    const loop = () => {
      const p = posRef.current;
      const cfg = cursorCfgRef.current;
      const shouldShow = p.visible && !overNativeFrameRef.current;
      p.ringX += (p.x - p.ringX) * 0.18;
      p.ringY += (p.y - p.ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.opacity = shouldShow ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = shouldShow ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${p.ringX}px, ${p.ringY}px, 0) translate(-50%, -50%)`;
      }
      if (haloRef.current) {
        haloRef.current.style.opacity = shouldShow ? '1' : '0';
        haloRef.current.style.transform = `translate3d(${p.ringX}px, ${p.ringY}px, 0) translate(-50%, -50%)`;
      }

      let leaderX = p.x;
      let leaderY = p.y;
      for (let i = 0; i < POLLEN_COUNT; i++) {
        const node = p.trail[i];
        const ease = 0.25 - i * 0.015;
        node.x += (leaderX - node.x) * ease;
        node.y += (leaderY - node.y) * ease;
        leaderX = node.x;
        leaderY = node.y;

        const el = pollenRefs.current[i];
        if (el) {
          el.style.opacity = shouldShow
            ? String(Math.max(cfg.trailOpacityMin, cfg.trailOpacityBase - i * 0.08))
            : '0';
          el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%) scale(${1 - i * 0.075})`;
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, {passive: true});
    window.addEventListener('pointerdown', onDown, {passive: true});
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('has-botanical-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  // Context state takes precedence when explicitly set; otherwise delegated hover target handles modals, overlays, & buttons automatically.
  const effectiveMode: CursorMode =
    cursorState.mode !== 'default' ? cursorState.mode : delegated.mode;
  const effectiveLabel =
    cursorState.label || (cursorState.mode === 'default' ? delegated.label : '');

  const isClose = effectiveMode === 'close';
  const isProject = effectiveMode === 'project';
  const isSpecimen = effectiveMode === 'specimen';
  const isInteractive = effectiveMode === 'interactive' || isClose;
  const showLabel = (isProject || isSpecimen || isClose) && Boolean(effectiveLabel);

  return createPortal(
    <div
      data-testid="botanical-cursor-layer"
      data-cursor-mode={effectiveMode}
      data-cursor-theme={theme}
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle theme-reactive illumination halo */}
      <div
        ref={haloRef}
        className="fixed left-0 top-0 h-44 w-44 rounded-full opacity-0 transition-opacity duration-300"
        style={{
          willChange: 'transform',
          background: cursorCfg.haloBackground,
        }}
      />

      {/* Cascading botanical pollen trail */}
      {Array.from({length: POLLEN_COUNT}).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            pollenRefs.current[i] = el;
          }}
          className={`fixed left-0 top-0 ${cursorCfg.trailSizeClass} rounded-full opacity-0`}
          style={{
            willChange: 'transform',
            backgroundColor: cursorCfg.pollenColors[i % cursorCfg.pollenColors.length],
            boxShadow: cursorCfg.trailShadow,
          }}
        />
      ))}

      {/* Organic botanical petal seed core */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 opacity-0 transition-opacity duration-150"
        style={{willChange: 'transform', filter: cursorCfg.seedFilter}}
      >
        <svg
          width={isInteractive ? 15 : 11}
          height={isInteractive ? 15 : 11}
          viewBox="0 0 16 16"
          fill="none"
          className="transition-transform duration-200"
        >
          <path
            d="M8 1C11 4.2 13 7.4 13 10.2C13 12.9 10.8 15 8 15C5.2 15 3 12.9 3 10.2C3 7.4 5 4.2 8 1Z"
            fill={cursorCfg.seedFill}
          />
        </svg>
      </div>

      {/* Soft trailing outer ring & contextual label */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 opacity-0 transition-opacity duration-150"
        style={{willChange: 'transform'}}
      >
        <div
          className="flex items-center justify-center rounded-full border transition-all duration-200"
          style={{
            width: showLabel ? 92 : isInteractive ? 46 : 34,
            height: showLabel ? 92 : isInteractive ? 46 : 34,
            borderColor: showLabel ? cursorCfg.ringBorderLabel : cursorCfg.ringBorderIdle,
            backgroundColor: showLabel
              ? cursorCfg.ringBgLabel
              : isInteractive
                ? cursorCfg.ringBgInteractive
                : 'transparent',
            boxShadow: cursorCfg.ringShadow,
          }}
        >
          {showLabel && (
            <span
              className="font-mono-meta px-2 text-center text-[10px] font-medium tracking-wider"
              style={{color: cursorCfg.labelColor}}
            >
              {effectiveLabel}
            </span>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

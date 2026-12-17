import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useTheme} from '../app/theme';
import {useArchive} from '../app/providers';
import {THEME_SOUNDSCAPES} from './audioConfig';
import type {AudioEventName, AudioEventPayload} from './audioEvents';
import {
  loadAudioPreferences,
  saveAudioPreferences,
  type AudioPreferences,
} from './audioPreferences';
import {AudioController} from './AudioController';
import {AmbientEngine} from './ambientEngine';
import {InteractionEngine} from './interactionEngine';
import {ScrollAudioBridge} from './scrollAudio';
import {TransitionAudioEngine} from './transitionAudio';

interface AudioContextValue {
  preferences: AudioPreferences;
  isUnlocked: boolean;
  isAudioActive: boolean;
  soundscapeLabel: string;
  toggleEnabled: () => Promise<void>;
  setEnabled: (enabled: boolean) => Promise<void>;
  setMasterVolume: (volume: number) => void;
  setAmbientLevel: (level: number) => void;
  setEffectsLevel: (level: number) => void;
  unlockFromUserGesture: () => Promise<boolean>;
  playEvent: (event: AudioEventName, payload?: AudioEventPayload) => void;
  triggerBloomSequence: (durationMs: number) => void;
  triggerReturnSequence: () => void;
}

const AudioContextReact = createContext<AudioContextValue | null>(null);

export function AudioProvider({children}: {children: React.ReactNode}) {
  const {theme} = useTheme();
  const {preludeStage, preludeDismissed, activeProjectSlug, activeDocument} = useArchive();

  const [preferences, setPreferences] = useState<AudioPreferences>(() => loadAudioPreferences());
  const [isUnlocked, setIsUnlocked] = useState(false);

  const controllerRef = useRef<AudioController | null>(null);
  const ambientRef = useRef<AmbientEngine | null>(null);
  const interactionRef = useRef<InteractionEngine | null>(null);
  const scrollBridgeRef = useRef<ScrollAudioBridge | null>(null);
  const transitionRef = useRef<TransitionAudioEngine | null>(null);

  if (!controllerRef.current) {
    const controller = new AudioController();
    const ambient = new AmbientEngine(controller);
    const interaction = new InteractionEngine(controller);
    const scrollBridge = new ScrollAudioBridge(ambient, interaction);
    const transition = new TransitionAudioEngine(controller);

    controllerRef.current = controller;
    ambientRef.current = ambient;
    interactionRef.current = interaction;
    scrollBridgeRef.current = scrollBridge;
    transitionRef.current = transition;
  }

  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const preludeDismissedRef = useRef(preludeDismissed);
  preludeDismissedRef.current = preludeDismissed;

  // Sync preference updates cleanly to controller + storage
  useEffect(() => {
    saveAudioPreferences(preferences);
    const controller = controllerRef.current;
    const ambient = ambientRef.current;
    const transition = transitionRef.current;
    if (!controller || !ambient || !transition) {
      return;
    }

    controller.updatePreferences(preferences);

    if (!preferences.enabled) {
      transition.cancelPending();
      ambient.stop(true);
    } else if (controller.isReady()) {
      ambient.start(themeRef.current, !preludeDismissedRef.current);
    }
  }, [preferences]);

  // Crossfade ambient environment when theme switches between Light Mode & Nocturne
  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) {
      return;
    }
    ambient.setTheme(theme);
  }, [theme]);

  // Sync prelude & scroll state
  useEffect(() => {
    const ambient = ambientRef.current;
    const scrollBridge = scrollBridgeRef.current;
    if (!ambient || !scrollBridge) {
      return;
    }
    ambient.setInPrelude(!preludeDismissed);
    scrollBridge.setActive(preludeDismissed && preferences.enabled && isUnlocked);
    if (preludeStage === 'closed') {
      scrollBridge.resetProgression();
    }
  }, [preludeDismissed, preludeStage, preferences.enabled, isUnlocked]);

  // Duck ambience softly and play tailored modal cues on project/document overlays
  const prevProjectRef = useRef<string | null>(null);
  useEffect(() => {
    const prev = prevProjectRef.current;
    prevProjectRef.current = activeProjectSlug;

    if (!prev && activeProjectSlug) {
      interactionRef.current?.trigger('project-open');
    } else if (prev && !activeProjectSlug && preludeStage === 'entered') {
      interactionRef.current?.trigger('project-close');
    }
  }, [activeProjectSlug, preludeStage]);

  const prevDocRef = useRef<typeof activeDocument>(null);
  useEffect(() => {
    const prev = prevDocRef.current;
    prevDocRef.current = activeDocument;

    if (!prev && activeDocument) {
      interactionRef.current?.trigger('document-open');
    } else if (prev && !activeDocument && preludeStage === 'entered') {
      interactionRef.current?.trigger('document-close');
    }
  }, [activeDocument, preludeStage]);

  useEffect(() => {
    const hasModal = Boolean(activeProjectSlug || activeDocument);
    ambientRef.current?.setModalDuck(hasModal);
  }, [activeProjectSlug, activeDocument]);

  const unlockFromUserGesture = useCallback(async (): Promise<boolean> => {
    const controller = controllerRef.current;
    const ambient = ambientRef.current;
    if (!controller || !ambient) {
      return false;
    }
    const ok = await controller.unlockFromGesture();
    if (ok) {
      setIsUnlocked(true);
      if (prefsRef.current.enabled) {
        ambient.start(themeRef.current, !preludeDismissedRef.current);
      }
    }
    return ok;
  }, []);

  // If saved preference was enabled, wait quietly for the very first user gesture before resuming audio
  useEffect(() => {
    if (!preferences.enabled || isUnlocked || typeof window === 'undefined') {
      return;
    }
    const onFirstGesture = () => {
      void unlockFromUserGesture();
    };
    window.addEventListener('pointerdown', onFirstGesture, {passive: true, once: true});
    window.addEventListener('keydown', onFirstGesture, {passive: true, once: true});
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [preferences.enabled, isUnlocked, unlockFromUserGesture]);

  // Pause/fade ambience smoothly when browser tab is hidden and resume when visible
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const onVisibilityChange = () => {
      controllerRef.current?.setTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Connect scroll listener to ScrollAudioBridge
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const onScroll = () => {
      scrollBridgeRef.current?.handleScroll(
        window.scrollY || document.documentElement.scrollTop || 0,
        document.documentElement.scrollHeight,
        window.innerHeight
      );
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Delegated pointer-enter hover cues with strict relatedTarget containment guard (never mousemove)
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const selector =
      '[data-audio-hover], button:not(:disabled), a[href], [role="tab"], [role="option"]';

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !controllerRef.current?.isReady()) {
        return;
      }
      const target = e.target;
      if (!(target instanceof Element)) {
        return;
      }
      const interactive = target.closest(selector);
      if (!interactive) {
        return;
      }
      if (e.relatedTarget instanceof Node && interactive.contains(e.relatedTarget)) {
        return;
      }
      const hoverKind = interactive.getAttribute('data-audio-hover');
      if (hoverKind === 'none') {
        return;
      }
      const cursorMode = interactive.getAttribute('data-cursor-mode');
      const isSpecimen =
        hoverKind === 'specimen' ||
        cursorMode === 'specimen' ||
        cursorMode === 'project';

      interactionRef.current?.trigger(isSpecimen ? 'hover-specimen' : 'hover-soft');
    };

    document.addEventListener('pointerover', onPointerOver, {passive: true});
    return () => {
      document.removeEventListener('pointerover', onPointerOver);
    };
  }, []);

  // Cleanup everything on root unmount
  useEffect(() => {
    return () => {
      transitionRef.current?.cancelPending();
      scrollBridgeRef.current?.dispose();
      ambientRef.current?.dispose();
      controllerRef.current?.dispose();
    };
  }, []);

  const setEnabled = useCallback(
    async (enabled: boolean) => {
      const next: AudioPreferences = {...prefsRef.current, enabled};
      prefsRef.current = next;
      setPreferences(next);
      controllerRef.current?.updatePreferences(next);

      if (enabled) {
        const ok = await unlockFromUserGesture();
        if (ok) {
          interactionRef.current?.trigger('ui-toggle');
          ambientRef.current?.start(themeRef.current, !preludeDismissedRef.current);
        }
      } else {
        transitionRef.current?.cancelPending();
        ambientRef.current?.stop(true);
      }
    },
    [unlockFromUserGesture]
  );

  const toggleEnabled = useCallback(async () => {
    await setEnabled(!prefsRef.current.enabled);
  }, [setEnabled]);

  const setMasterVolume = useCallback((volume: number) => {
    const clamped = Math.min(1, Math.max(0, volume));
    setPreferences((prev) => ({
      ...prev,
      masterVolume: clamped,
      enabled: clamped > 0 ? prev.enabled : prev.enabled,
    }));
  }, []);

  const setAmbientLevel = useCallback((level: number) => {
    const clamped = Math.min(1, Math.max(0, level));
    setPreferences((prev) => ({...prev, ambientLevel: clamped}));
  }, []);

  const setEffectsLevel = useCallback((level: number) => {
    const clamped = Math.min(1, Math.max(0, level));
    setPreferences((prev) => ({...prev, effectsLevel: clamped}));
  }, []);

  const playEvent = useCallback((event: AudioEventName, payload?: AudioEventPayload) => {
    interactionRef.current?.trigger(event, payload);
  }, []);

  const triggerBloomSequence = useCallback(
    (durationMs: number) => {
      if (!prefsRef.current.enabled) {
        return;
      }
      void unlockFromUserGesture().then((ok) => {
        if (!ok || !prefsRef.current.enabled) {
          return;
        }
        ambientRef.current?.setInPrelude(false);
        ambientRef.current?.start(themeRef.current, false);
        transitionRef.current?.playFlowerBloomSequence(durationMs, themeRef.current);
      });
    },
    [unlockFromUserGesture]
  );

  const triggerReturnSequence = useCallback(() => {
    scrollBridgeRef.current?.resetProgression();
    ambientRef.current?.setInPrelude(true);
    if (!prefsRef.current.enabled || !controllerRef.current?.isReady()) {
      return;
    }
    transitionRef.current?.playReturnToEntrance(themeRef.current);
  }, []);

  const soundscapeLabel = preferences.enabled
    ? THEME_SOUNDSCAPES[theme].label
    : 'Muted';

  const value = useMemo<AudioContextValue>(
    () => ({
      preferences,
      isUnlocked,
      isAudioActive: preferences.enabled && isUnlocked,
      soundscapeLabel,
      toggleEnabled,
      setEnabled,
      setMasterVolume,
      setAmbientLevel,
      setEffectsLevel,
      unlockFromUserGesture,
      playEvent,
      triggerBloomSequence,
      triggerReturnSequence,
    }),
    [
      preferences,
      isUnlocked,
      soundscapeLabel,
      toggleEnabled,
      setEnabled,
      setMasterVolume,
      setAmbientLevel,
      setEffectsLevel,
      unlockFromUserGesture,
      playEvent,
      triggerBloomSequence,
      triggerReturnSequence,
    ]
  );

  return <AudioContextReact.Provider value={value}>{children}</AudioContextReact.Provider>;
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContextReact);
  if (!ctx) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return ctx;
}

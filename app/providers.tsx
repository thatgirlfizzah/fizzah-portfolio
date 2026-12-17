import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useReducedMotion} from '../hooks/useReducedMotion';
import type {ObservatoryDomainId} from '../data/skills';
import {computeScrollbarWidth, shouldLenisPreventNode} from '../utils/scrollLock';
import type {PreludeStage} from '../scenes/preludeChoreography';

gsap.registerPlugin(ScrollTrigger);

export type CursorMode = 'default' | 'interactive' | 'project' | 'reading' | 'specimen' | 'close';

interface CursorState {
  mode: CursorMode;
  label: string;
}

export interface DocumentPreviewRequest {
  kind: 'certificate' | 'resume';
  certificateId?: 'from-kernel-to-career' | 'networking-essentials';
  title: string;
  subtitle: string;
  pdfPath: string;
  downloadFilename: string;
  issuer?: string;
  date?: string | null;
  notice?: string;
}

interface ArchiveContextValue {
  activeProjectSlug: string | null;
  openProjectOverlay: (slug: string, triggerEl?: HTMLElement | null) => void;
  closeProjectOverlay: () => void;
  activeDocument: DocumentPreviewRequest | null;
  openDocumentModal: (doc: DocumentPreviewRequest, triggerEl?: HTMLElement | null) => void;
  closeDocumentModal: () => void;
  preludeDismissed: boolean;
  preludeStage: PreludeStage;
  preludeProgressRef: React.MutableRefObject<number>;
  startPreludeBloom: () => void;
  markPreludeRevealing: () => void;
  dismissPrelude: () => void;
  returnToPrelude: () => void;
  finishReturnToPrelude: () => void;
  webglFailed: boolean;
  setWebglFailed: (failed: boolean) => void;
  cursorState: CursorState;
  setCursor: (mode: CursorMode, label?: string) => void;
  resetCursor: () => void;
  scrollToSection: (sectionId: string) => void;
  observatoryFocus: number;
  setObservatoryFocus: (focus: number) => void;
  selectedSkillId: string;
  setSelectedSkillId: (skillId: string) => void;
  activeDomainId: ObservatoryDomainId | 'all';
  setActiveDomainId: (domain: ObservatoryDomainId | 'all') => void;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

function isAutostartEnabled(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export function ArchiveProviders({children}: {children: React.ReactNode}) {
  const reducedMotion = useReducedMotion();
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);
  const [activeDocument, setActiveDocument] = useState<DocumentPreviewRequest | null>(null);
  const [preludeStage, setPreludeStage] = useState<PreludeStage>(() =>
    isAutostartEnabled() ? 'entered' : 'closed'
  );
  const preludeDismissed = preludeStage === 'entered';
  const preludeProgressRef = useRef<number>(isAutostartEnabled() ? 1 : 0);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [cursorState, setCursorState] = useState<CursorState>({
    mode: 'default',
    label: '',
  });
  const [observatoryFocus, setObservatoryFocus] = useState<number>(0);
  const [selectedSkillId, setSelectedSkillId] = useState<string>('cpp');
  const [activeDomainId, setActiveDomainId] = useState<ObservatoryDomainId | 'all'>('all');

  const lastProjectTriggerRef = useRef<HTMLElement | null>(null);
  const lastDocTriggerRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      prevent: (node) => shouldLenisPreventNode(node),
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const hasModalOpen = Boolean(activeProjectSlug || activeDocument);
  const shouldLockScroll = hasModalOpen || !preludeDismissed;

  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (shouldLockScroll) {
        lenis.stop();
      } else {
        lenis.start();
      }
    }

    if (!shouldLockScroll || typeof document === 'undefined') {
      return;
    }

    if (
      (preludeStage === 'closed' || preludeStage === 'blooming' || preludeStage === 'revealing') &&
      window.scrollY > 0
    ) {
      window.scrollTo(0, 0);
    }

    const rootEl = document.documentElement;
    const bodyEl = document.body;
    const prevRootOverflow = rootEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPaddingRight = bodyEl.style.paddingRight;
    const scrollbarWidth = computeScrollbarWidth(window.innerWidth, rootEl.clientWidth);

    rootEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      bodyEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      rootEl.style.overflow = prevRootOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.paddingRight = prevBodyPaddingRight;
    };
  }, [shouldLockScroll, preludeStage]);

  const setCursor = useCallback((mode: CursorMode, label = '') => {
    setCursorState({mode, label});
  }, []);

  const resetCursor = useCallback(() => {
    setCursorState({mode: 'default', label: ''});
  }, []);

  const openProjectOverlay = useCallback((slug: string, triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      lastProjectTriggerRef.current = triggerEl;
    } else if (document.activeElement instanceof HTMLElement) {
      lastProjectTriggerRef.current = document.activeElement;
    }
    setCursorState({mode: 'default', label: ''});
    setActiveProjectSlug(slug);
  }, []);

  const closeProjectOverlay = useCallback(() => {
    setActiveProjectSlug(null);
    setCursorState({mode: 'default', label: ''});
    const trigger = lastProjectTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => {
        trigger.focus({preventScroll: true});
      });
    }
  }, []);

  const openDocumentModal = useCallback(
    (doc: DocumentPreviewRequest, triggerEl?: HTMLElement | null) => {
      if (triggerEl) {
        lastDocTriggerRef.current = triggerEl;
      } else if (document.activeElement instanceof HTMLElement) {
        lastDocTriggerRef.current = document.activeElement;
      }
      setCursorState({mode: 'default', label: ''});
      setActiveDocument(doc);
    },
    []
  );

  const closeDocumentModal = useCallback(() => {
    setActiveDocument(null);
    setCursorState({mode: 'default', label: ''});
    const trigger = lastDocTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => {
        trigger.focus({preventScroll: true});
      });
    }
  }, []);

  const startPreludeBloom = useCallback(() => {
    setPreludeStage((prev) => (prev === 'closed' ? 'blooming' : prev));
  }, []);

  const markPreludeRevealing = useCallback(() => {
    setPreludeStage((prev) => (prev === 'blooming' ? 'revealing' : prev));
  }, []);

  const dismissPrelude = useCallback(() => {
    preludeProgressRef.current = 1;
    setPreludeStage('entered');
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const returnToPrelude = useCallback(() => {
    setActiveProjectSlug(null);
    setActiveDocument(null);
    setCursorState({mode: 'default', label: ''});
    setObservatoryFocus(0);
    lenisRef.current?.stop();
    setPreludeStage((prev) => (prev === 'entered' ? 'returning' : prev));
  }, []);

  const finishReturnToPrelude = useCallback(() => {
    preludeProgressRef.current = 0;
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
    lenisRef.current?.scrollTo(0, {immediate: true});
    setObservatoryFocus(0);
    setCursorState({mode: 'default', label: ''});
    setPreludeStage('closed');
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) {
      return;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {offset: -72});
    } else {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  return (
    <ArchiveContext.Provider
      value={{
        activeProjectSlug,
        openProjectOverlay,
        closeProjectOverlay,
        activeDocument,
        openDocumentModal,
        closeDocumentModal,
        preludeDismissed,
        preludeStage,
        preludeProgressRef,
        startPreludeBloom,
        markPreludeRevealing,
        dismissPrelude,
        returnToPrelude,
        finishReturnToPrelude,
        webglFailed,
        setWebglFailed,
        cursorState,
        setCursor,
        resetCursor,
        scrollToSection,
        observatoryFocus,
        setObservatoryFocus,
        selectedSkillId,
        setSelectedSkillId,
        activeDomainId,
        setActiveDomainId,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used within ArchiveProviders');
  }
  return ctx;
}

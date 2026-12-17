import {useEffect, useRef} from 'react';
import {createPortal} from 'react-dom';
import {ExternalLink, X} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useArchive} from '../app/providers';
import {getProjectBySlug} from './projectData';
import {ProjectCaseStudy} from './ProjectCaseStudy';

export function ProjectOverlay() {
  const {activeProjectSlug, openProjectOverlay, closeProjectOverlay} = useArchive();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const project = activeProjectSlug ? getProjectBySlug(activeProjectSlug) : undefined;

  useEffect(() => {
    if (!project) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeProjectOverlay();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
      scrollContainerRef.current?.scrollTo({top: 0});
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, closeProjectOverlay]);

  if (!project || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      data-testid="project-overlay-backdrop"
      data-lenis-prevent=""
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeProjectOverlay();
        }
      }}
      style={{backgroundColor: 'var(--modal-backdrop)'}}
      className="fixed inset-0 z-[60] flex items-center justify-center overscroll-contain p-2 backdrop-blur-sm sm:p-5 md:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} case study`}
        data-testid="project-overlay"
        data-lenis-prevent=""
        className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[var(--paper-cream)] text-[var(--botanical-ink)] shadow-2xl sm:max-h-[90dvh]"
      >
        {/* Fixed Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="meta-caption flex min-w-0 items-center gap-2.5">
            <span className="font-mono-meta shrink-0">Case Study</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{project.shortTitle}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Link
              to={`/projects/${project.slug}`}
              onClick={() => closeProjectOverlay()}
              data-cursor-mode="interactive"
              data-cursor-label="Open Page"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)] sm:inline-flex"
            >
              <span>Open Standalone Page</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeProjectOverlay}
              aria-label="Close case study"
              data-cursor-mode="close"
              data-cursor-label="Close"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--botanical-ink)] px-4 py-2 text-xs font-medium text-[var(--soft-ivory)] transition-opacity hover:opacity-90"
            >
              <span>Close</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Independently Scrollable Case Study Content */}
        <div
          ref={scrollContainerRef}
          data-testid="project-overlay-scroll"
          data-lenis-prevent=""
          className="modal-scroll-region min-h-0 flex-1 overflow-y-auto px-4 py-7 sm:px-8 sm:py-10 md:px-10 md:py-12"
        >
          <ProjectCaseStudy
            project={project}
            onSelectProject={(slug) => openProjectOverlay(slug)}
          />
        </div>

        {/* Accessible Modal Footer Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-2.5 text-xs text-[var(--botanical-ink-muted)] sm:px-6">
          <span className="font-mono-meta text-[11px]">
            Entry {project.index} · Scroll to inspect full study · Esc to close
          </span>
          <Link
            to={`/projects/${project.slug}`}
            onClick={() => closeProjectOverlay()}
            className="inline-flex items-center gap-1 font-medium text-[var(--botanical-ink)] underline underline-offset-4 sm:hidden"
          >
            <span>Open Page</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}

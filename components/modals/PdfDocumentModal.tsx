import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Award, Download, ExternalLink, FileCode2, FileText, GraduationCap, X} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {certificates} from '../../data/achievements';
import {personalProfile} from '../../data/personal';
import {educationEntries} from '../../data/education';
import {skillEntries} from '../../data/skills';
import {projects} from '../../projects/projectData';

function CertificateSpecimenSheet({certificateId}: {certificateId: 'from-kernel-to-career' | 'networking-essentials'}) {
  const cert = certificates.find((c) => c.id === certificateId) ?? certificates[0];
  const isMaju = cert.sealKind === 'maju';

  return (
    <div
      data-testid={`certificate-specimen-${cert.id}`}
      className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] p-6 shadow-md sm:p-10"
    >
      {isMaju ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-4 h-7 w-7 border-l-2 border-t-2 border-[var(--powder-blue)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-4 h-7 w-7 border-r-2 border-t-2 border-[var(--powder-blue)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 border-b-2 border-l-2 border-[var(--powder-blue)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 border-b-2 border-r-2 border-[var(--powder-blue)]"
          />

          <div className="mx-auto max-w-xl text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)]">
              <span className="font-mono-meta text-xs font-semibold tracking-wider text-[var(--botanical-ink)]">
                MAJU
              </span>
            </div>

            <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[var(--warm-brown)]">
              {cert.issuer} · {cert.location}
            </p>
            <h3 className="font-display mt-3 text-3xl font-medium tracking-wide text-[var(--botanical-ink)] sm:text-4xl">
              CERTIFICATE OF APPRECIATION
            </h3>
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[var(--botanical-ink-muted)]">
              This certificate is presented to
            </p>
            <p className="font-display mt-2 text-4xl font-medium text-[var(--botanical-ink)] sm:text-5xl">
              Fizzah Imtiaz
            </p>

            <div className="my-5 flex items-center justify-center gap-3">
              <span className="h-px w-20 bg-[var(--hairline-strong)]" />
              <Award className="h-4 w-4 text-[var(--warm-brown)]" aria-hidden="true" />
              <span className="h-px w-20 bg-[var(--hairline-strong)]" />
            </div>

            <p className="text-xs uppercase tracking-[0.16em] text-[var(--botanical-ink-muted)]">
              For attending the
            </p>
            <p className="font-display mt-2 text-2xl font-medium text-[var(--botanical-ink)]">
              &ldquo;{cert.eventOrCourse}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[var(--botanical-ink-muted)]">{cert.subtitle}</p>

            <div className="mt-8 grid gap-6 border-t border-[var(--hairline-ink)] pt-6 text-left sm:grid-cols-2">
              {cert.signatories.map((sig) => (
                <div key={sig.name} className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-4">
                  <p className="font-medium text-[var(--botanical-ink)]">{sig.name}</p>
                  <p className="mt-1 text-xs text-[var(--botanical-ink-muted)]">{sig.role}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-[11px] text-[var(--botanical-ink-muted)]">
              Archival note: No issuance date is printed on the original PDF certificate.
            </p>
          </div>
        </>
      ) : (
        <>
          <svg
            viewBox="0 0 600 84"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full opacity-75"
          >
            <path d="M0 16 Q 170 52, 340 22 T 600 38" fill="none" stroke="var(--mint-green)" strokeWidth="1.7" />
            <path d="M0 28 Q 185 64, 355 32 T 600 48" fill="none" stroke="var(--powder-blue)" strokeWidth="1.45" />
            <path d="M0 40 Q 200 74, 370 42 T 600 58" fill="none" stroke="var(--hairline-strong)" strokeWidth="1.0" />
          </svg>

          <div className="relative mx-auto max-w-xl pt-4 text-center">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--botanical-ink-muted)]">
              <span className="font-mono-meta uppercase tracking-wider text-[var(--botanical-ink)]">
                Cisco Networking Academy
              </span>
              <span className="font-mono-meta uppercase tracking-wider text-[var(--warm-brown)]">
                {cert.issuer}
              </span>
            </div>

            <p className="mt-8 text-xs uppercase tracking-[0.16em] text-[var(--botanical-ink-muted)]">
              This certificate is awarded to
            </p>
            <h3 className="font-display mt-2 text-4xl font-medium text-[var(--botanical-ink)] sm:text-5xl">
              Fizzah Imtiaz
            </h3>
            <p className="mt-4 text-sm text-[var(--botanical-ink-muted)]">
              for successfully completing
            </p>
            <p className="font-display mt-2 text-3xl font-medium text-[var(--botanical-ink)]">
              {cert.eventOrCourse}
            </p>
            <p className="mt-2 text-sm text-[var(--botanical-ink-muted)]">
              offered by <span className="font-medium text-[var(--botanical-ink)]">{cert.issuer}</span> through the{' '}
              {cert.programOrDepartment} program.
            </p>

            <div className="mt-8 grid gap-6 border-t border-[var(--hairline-ink)] pt-6 text-left sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-4">
                <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--botanical-ink-muted)]">
                  Instructor
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">
                  {cert.signatories[0]?.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--botanical-ink-muted)]">
                  {cert.signatories[0]?.role}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-4">
                <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--botanical-ink-muted)]">
                  Completion Date
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">
                  {cert.date}
                </p>
                <p className="mt-0.5 text-xs text-[var(--botanical-ink-muted)]">
                  Original PDF verified in archive
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ResumeSpecimenSheet() {
  return (
    <div
      data-testid="resume-specimen-sheet"
      className="mx-auto w-full max-w-3xl rounded-2xl border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] p-6 shadow-md sm:p-10"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--hairline-ink)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[var(--warm-brown)]">
            Curriculum Vitae · Archival Summary
          </p>
          <h3 className="font-display mt-1 text-3xl font-medium text-[var(--botanical-ink)] sm:text-4xl">
            {personalProfile.fullName}
          </h3>
          <p className="mt-1 text-sm text-[var(--botanical-ink-muted)]">
            {personalProfile.role} · {personalProfile.location}
          </p>
        </div>

        <div className="text-left text-xs text-[var(--botanical-ink-muted)] sm:text-right">
          <p className="font-medium text-[var(--botanical-ink)]">{personalProfile.email}</p>
          <p className="font-mono-meta mt-0.5">CGPA: {personalProfile.cgpa}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-12">
        <div className="space-y-5 md:col-span-5">
          <div>
            <p className="font-mono-meta flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--warm-brown)]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Education</span>
            </p>
            <div className="mt-2.5 space-y-3">
              {educationEntries.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-3.5"
                >
                  <p className="text-xs font-medium text-[var(--botanical-ink)]">{edu.institution}</p>
                  <p className="mt-0.5 text-xs text-[var(--botanical-ink-muted)]">{edu.program}</p>
                  <p className="font-mono-meta mt-1 text-[11px] text-[var(--warm-brown)]">
                    {edu.period}
                    {edu.highlight ? ` · ${edu.highlight}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--warm-brown)]">
              Technical Foundations
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--botanical-ink)]">
              {skillEntries.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 border-b border-[var(--hairline-ink)] pb-1">
                  <span>{s.name}</span>
                  <span className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                    {s.statedProficiency ?? s.standingLabel}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--warm-brown)]">
              Languages
            </p>
            <p className="mt-1.5 text-xs text-[var(--botanical-ink)]">
              {personalProfile.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · ')}
            </p>
          </div>
        </div>

        <div className="space-y-5 md:col-span-7">
          <div>
            <p className="font-mono-meta flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--warm-brown)]">
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Selected Coursework &amp; Systems</span>
            </p>
            <div className="mt-2.5 space-y-3">
              {projects.map((proj) => (
                <div
                  key={proj.slug}
                  className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-lg font-medium text-[var(--botanical-ink)]">
                      {proj.title}
                    </h4>
                    <span className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                      {proj.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--botanical-ink-muted)]">
                    {proj.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PdfDocumentModal() {
  const {activeDocument, closeDocumentModal} = useArchive();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [showRawEmbed, setShowRawEmbed] = useState(false);

  useEffect(() => {
    setShowRawEmbed(false);
  }, [activeDocument]);

  useEffect(() => {
    if (!activeDocument) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDocumentModal();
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
  }, [activeDocument, closeDocumentModal]);

  if (!activeDocument || typeof document === 'undefined') {
    return null;
  }

  const resolvedUrl = activeDocument.pdfPath.startsWith('http')
    ? activeDocument.pdfPath
    : `${import.meta.env.BASE_URL}${activeDocument.pdfPath}`;

  return createPortal(
    <div
      data-testid="pdf-document-backdrop"
      data-lenis-prevent=""
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeDocumentModal();
        }
      }}
      style={{backgroundColor: 'var(--modal-backdrop)'}}
      className="fixed inset-0 z-[80] flex items-center justify-center overscroll-contain p-2 backdrop-blur-sm sm:p-5 md:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${activeDocument.title} document preview`}
        data-testid="pdf-document-modal"
        data-lenis-prevent=""
        className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[var(--paper-cream)] text-[var(--botanical-ink)] shadow-2xl sm:max-h-[90dvh]"
      >
        {/* Fixed Top Utility Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="meta-caption flex flex-wrap items-center gap-2 text-[11px]">
              <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--warm-brown)]" aria-hidden="true" />
              <span className="font-mono-meta">Archival Document</span>
              {activeDocument.issuer && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="truncate">{activeDocument.issuer}</span>
                </>
              )}
              {activeDocument.date && (
                <>
                  <span aria-hidden="true">/</span>
                  <span>{activeDocument.date}</span>
                </>
              )}
            </div>
            <h2 className="font-display mt-0.5 truncate text-xl font-medium text-[var(--botanical-ink)] sm:text-2xl">
              {activeDocument.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setShowRawEmbed((prev) => !prev)}
              data-cursor-mode="interactive"
              data-cursor-label={showRawEmbed ? 'Specimen' : 'PDF Embed'}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-3.5 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)] md:inline-flex"
            >
              <span>{showRawEmbed ? 'Show Specimen View' : 'Embed Raw PDF'}</span>
            </button>

            <a
              href={resolvedUrl}
              download={activeDocument.downloadFilename}
              data-cursor-mode="interactive"
              data-cursor-label="Download"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--paper-cream)] px-3.5 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--mint-green)]/45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Download Original PDF</span>
              <span className="sm:hidden">Download</span>
            </a>

            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-mode="interactive"
              data-cursor-label="Open"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-3.5 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)] sm:inline-flex"
            >
              <span>Open File</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeDocumentModal}
              aria-label="Close document preview"
              data-cursor-mode="close"
              data-cursor-label="Close"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--botanical-ink)] px-4 py-2 text-xs font-medium text-[var(--soft-ivory)] transition-opacity hover:opacity-90"
            >
              <span>Close</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional Factual Record Strip */}
        {activeDocument.notice && (
          <div className="shrink-0 border-b border-[var(--hairline-ink)] bg-[var(--tint-butter)] px-4 py-2.5 text-xs text-[var(--botanical-ink)] sm:px-6">
            <p className="mx-auto max-w-5xl font-medium">{activeDocument.notice}</p>
          </div>
        )}

        {/* Independently Scrollable Document Viewport */}
        <div
          ref={scrollContainerRef}
          data-testid="pdf-modal-scroll"
          data-lenis-prevent=""
          style={{backgroundColor: 'var(--modal-tray-bg)'}}
          className="modal-scroll-region min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-8"
        >
          {showRawEmbed ? (
            <div className="mx-auto flex h-[68vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] shadow-lg">
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--hairline-ink)] px-4 py-2 text-xs text-[var(--botanical-ink-muted)]">
                <span className="truncate">{activeDocument.subtitle}</span>
                <span className="font-mono-meta shrink-0">Raw PDF Stream</span>
              </div>
              <object
                data={resolvedUrl}
                type="application/pdf"
                aria-label={activeDocument.title}
                className="native-pdf-frame h-full w-full flex-1 border-0 bg-white"
              >
                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-[var(--botanical-ink-muted)]">
                  <p>Inline PDF preview is not supported in this browser.</p>
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--botanical-ink)] px-5 py-2 text-xs font-medium text-[var(--soft-ivory)]"
                  >
                    Open PDF in New Tab
                  </a>
                </div>
              </object>
            </div>
          ) : activeDocument.kind === 'certificate' ? (
            <CertificateSpecimenSheet
              certificateId={activeDocument.certificateId ?? 'from-kernel-to-career'}
            />
          ) : (
            <ResumeSpecimenSheet />
          )}
        </div>

        {/* Accessible Modal Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-2.5 text-xs text-[var(--botanical-ink-muted)] sm:px-6">
          <span className="font-mono-meta truncate text-[11px]">{activeDocument.subtitle}</span>
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--botanical-ink)] underline underline-offset-4 sm:hidden"
          >
            <span>Open PDF</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}

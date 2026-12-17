import {Award, Download, Eye, ShieldCheck} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {SectionHeading} from '../../components/ui/SectionHeading';
import {MagneticWrap} from '../../components/ui/MagneticWrap';
import {certificates, type CertificateEntry} from '../../data/achievements';

function CertificateSeal({kind}: {kind: CertificateEntry['sealKind']}) {
  if (kind === 'maju') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-14 w-14 shrink-0 text-[var(--botanical-ink)]"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="var(--paper-cream)"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <circle
          cx="32"
          cy="32"
          r="22"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="2.5 2.5"
        />
        <path
          d="M22 39 L22 25 L32 20 L42 25 L42 39 M26 39 L26 29 L32 25 L38 29 L38 39"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="32"
          y="48"
          textAnchor="middle"
          fontSize="6.5"
          fontFamily="var(--font-mono)"
          fill="currentColor"
          opacity="0.78"
        >
          MAJU
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className="h-14 w-14 shrink-0 text-[var(--botanical-ink)]"
      aria-hidden="true"
    >
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="14"
        fill="var(--paper-cream)"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="1.2"
      />
      {[18, 25, 32, 39, 46].map((x, idx) => {
        const h = idx === 2 ? 20 : idx === 1 || idx === 3 ? 14 : 9;
        const y = 30 - h / 2;
        return (
          <line
            key={x}
            x1={x}
            y1={y}
            x2={x}
            y2={y + h}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.82"
          />
        );
      })}
      <text
        x="32"
        y="49"
        textAnchor="middle"
        fontSize="6"
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity="0.72"
      >
        NETACAD
      </text>
    </svg>
  );
}

export function CertificationsSection() {
  const {openDocumentModal, setCursor, resetCursor} = useArchive();

  const handleViewCertificate = (cert: CertificateEntry, triggerEl: HTMLElement) => {
    openDocumentModal(
      {
        kind: 'certificate',
        certificateId: cert.id,
        title:
          cert.id === 'from-kernel-to-career'
            ? `${cert.title} — ${cert.eventOrCourse}`
            : cert.title,
        subtitle: `${cert.issuer} · ${cert.programOrDepartment}`,
        pdfPath: cert.pdfPath,
        downloadFilename: cert.downloadFilename,
        issuer: cert.issuer,
        date: cert.date,
      },
      triggerEl
    );
  };

  return (
    <section id="certifications" className="relative z-10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 03"
          chapterLabel="Certifications & Achievements"
          title="Verified credentials &"
          italicAccent="archival documents"
          subtitle="Two original certificates preserved as tactile archival folios—open any document directly or download the original PDF."
        />

        <div className="grid gap-8 lg:grid-cols-2">
          {certificates.map((cert) => {
            const pdfHref = `${import.meta.env.BASE_URL}${cert.pdfPath}`;
            const isMaju = cert.sealKind === 'maju';

            return (
              <article
                key={cert.id}
                data-testid={`certificate-card-${cert.id}`}
                style={{boxShadow: 'var(--card-shadow)'}}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8"
              >
                {/* Distinct Archival Document Framing per Certificate */}
                {isMaju ? (
                  <>
                    {/* Architectural Corner Key Brackets honoring MAJU Certificate of Appreciation */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 border-[var(--powder-blue)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-3 h-6 w-6 border-r-2 border-t-2 border-[var(--powder-blue)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-[var(--powder-blue)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-[var(--powder-blue)]"
                    />
                  </>
                ) : (
                  /* Engraved contour accent header honoring Networking Essentials wave pattern */
                  <svg
                    viewBox="0 0 420 64"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full opacity-65"
                  >
                    <path
                      d="M0 14 Q 120 42, 230 20 T 420 34"
                      fill="none"
                      stroke="var(--mint-green)"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M0 24 Q 130 52, 240 28 T 420 44"
                      fill="none"
                      stroke="var(--powder-blue)"
                      strokeWidth="1.35"
                    />
                    <path
                      d="M0 34 Q 140 60, 250 36 T 420 52"
                      fill="none"
                      stroke="var(--hairline-strong)"
                      strokeWidth="1.0"
                    />
                  </svg>
                )}

                <div className="relative">
                  {/* Archival Folio Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline-ink)] pb-5">
                    <div>
                      <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--warm-brown)]">
                        Document {cert.index} · {cert.categoryLabel}
                      </p>
                      <h3 className="font-display mt-2 text-3xl font-medium leading-tight text-[var(--botanical-ink)] sm:text-[2.1rem]">
                        {cert.id === 'from-kernel-to-career'
                          ? `"${cert.eventOrCourse}"`
                          : cert.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium tracking-wide text-[var(--botanical-ink-muted)]">
                        {cert.id === 'from-kernel-to-career' ? cert.title : cert.subtitle}
                      </p>
                    </div>

                    <CertificateSeal kind={cert.sealKind} />
                  </div>

                  {/* Verified Certificate Specimen Plate */}
                  <div
                    className="mt-5 rounded-xl border border-[var(--hairline-ink)] p-4 sm:p-5"
                    style={{backgroundColor: cert.frameSurface}}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--botanical-ink)]">
                        <Award className="h-3.5 w-3.5 text-[var(--warm-brown)]" aria-hidden="true" />
                        <span>{cert.issuer}</span>
                      </span>
                      <span className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                        {cert.date ? `Completed ${cert.date}` : cert.location ?? 'Original Archive'}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--botanical-ink)]">
                      {cert.description}
                    </p>

                    <div className="mt-4 grid gap-3 border-t border-[var(--hairline-ink)] pt-3 sm:grid-cols-2">
                      <div>
                        <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--botanical-ink-muted)]">
                          Program / Host
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[var(--botanical-ink)]">
                          {cert.programOrDepartment}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--botanical-ink-muted)]">
                          Recipient
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[var(--botanical-ink)]">
                          Fizzah Imtiaz
                        </p>
                      </div>
                    </div>

                    {/* Verified Signatories on Document */}
                    <div className="mt-3 border-t border-[var(--hairline-ink)] pt-3">
                      <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--botanical-ink-muted)]">
                        Document Signatories
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1.5">
                        {cert.signatories.map((sig) => (
                          <div key={sig.name} className="text-xs">
                            <span className="font-medium text-[var(--botanical-ink)]">
                              {sig.name}
                            </span>
                            <span className="text-[var(--botanical-ink-muted)]"> — {sig.role}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Bar: View Certificate Modal & Download Original PDF */}
                <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <MagneticWrap strength={0.14}>
                      <button
                        type="button"
                        onClick={(e) => handleViewCertificate(cert, e.currentTarget)}
                        onMouseEnter={() => setCursor('interactive', 'Inspect PDF')}
                        onMouseLeave={resetCursor}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--botanical-ink)] px-4 py-2 text-xs font-medium text-[var(--soft-ivory)] transition-opacity hover:opacity-90"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Certificate</span>
                      </button>
                    </MagneticWrap>

                    <a
                      href={pdfHref}
                      download={cert.downloadFilename}
                      onMouseEnter={() => setCursor('interactive', 'Download')}
                      onMouseLeave={resetCursor}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--paper-cream)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  </div>

                  <span className="font-mono-meta inline-flex items-center gap-1.5 text-[11px] text-[var(--botanical-ink-muted)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--warm-brown)]" aria-hidden="true" />
                    <span>Original PDF Attached</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

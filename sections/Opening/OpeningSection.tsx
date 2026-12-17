import {ArrowDownRight, ArrowUpRight, Download, FileText, Sparkles} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {KineticPhrase} from '../../components/typography/KineticPhrase';
import {MagneticWrap} from '../../components/ui/MagneticWrap';
import {personalProfile} from '../../data/personal';

export function OpeningSection() {
  const {scrollToSection, openDocumentModal, setCursor, resetCursor} = useArchive();

  const resumeDownloadUrl = `${import.meta.env.BASE_URL}${personalProfile.resumePdfPath}`;
  const linkedInLink = personalProfile.links.find((l) => l.id === 'linkedin');
  const githubLink = personalProfile.links.find((l) => l.id === 'github');

  const handleOpenResume = (triggerEl: HTMLElement) => {
    openDocumentModal(
      {
        kind: 'resume',
        title: 'Curriculum Vitae — Fizzah Imtiaz',
        subtitle: 'Original Résumé PDF · Computer Science Undergraduate',
        pdfPath: personalProfile.resumePdfPath,
        downloadFilename: personalProfile.resumeDownloadName,
        issuer: 'Muhammad Ali Jinnah University',
        notice:
          'Verified Academic Standing: Bachelor of Computer Science — CGPA 3.57 / 4.00 (2nd year completed). Updated record reflected across the portfolio.',
      },
      triggerEl
    );
  };

  return (
    <section
      id="opening"
      className="relative z-10 flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-x-clip px-4 pb-10 pt-8 sm:px-6 md:pb-12 md:pt-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Top Archival Coordinate Strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--hairline-ink)] pb-4 text-xs">
          <p className="font-mono-meta tracking-wider text-[var(--botanical-ink-muted)]">
            {personalProfile.role} · {personalProfile.location} · CGPA {personalProfile.cgpa}
          </p>
          <p className="font-mono-meta hidden items-center gap-2 text-[var(--warm-brown)] sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Botanical Field · Move pointer &amp; scroll</span>
          </p>
        </div>

        {/* Unified Complete Name Hero Lockup Leaving Generous Breathing Room for 3D Sculpture */}
        <div className="mt-8 grid items-center gap-10 md:mt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-meta mb-3 text-[11px] uppercase tracking-[0.22em] text-[var(--warm-brown)]">
              The Living Archive · Digital Portfolio
            </p>

            {/* Unified Display Lockup: FIZZAH IMTIAZ clearly read together at first glance */}
            <h1 className="editorial-headline text-[clamp(3.35rem,10.5vw,7.4rem)] leading-[0.88] tracking-tight text-[var(--botanical-ink)]">
              <span className="block">
                <KineticPhrase text={personalProfile.firstName} />
              </span>
              <span className="editorial-italic block pl-[0.14em] text-[var(--warm-brown)] sm:pl-[0.28em]">
                <KineticPhrase text={personalProfile.lastName} />
              </span>
            </h1>

            <p className="font-display mt-6 max-w-2xl text-xl leading-snug text-[var(--botanical-ink)] sm:text-2xl md:text-[1.68rem]">
              {personalProfile.aboutLead}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
              Where C++ data structures, SQL Server databases, and interactive 3D architecture meet
              editorial aesthetics, photography, fashion proportions, and thoughtful UI/UX.
            </p>

            {/* Primary Exhibition, 3D Observatory & Résumé Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <MagneticWrap strength={0.2}>
                <button
                  type="button"
                  onClick={() => scrollToSection('archive')}
                  onMouseEnter={() => setCursor('interactive', 'Works')}
                  onMouseLeave={resetCursor}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--botanical-ink)] bg-[var(--botanical-ink)] px-5 py-2.5 text-sm font-medium text-[var(--soft-ivory)] transition-transform hover:-translate-y-0.5"
                >
                  <span>Enter Exhibition</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </MagneticWrap>

              <MagneticWrap strength={0.16}>
                <button
                  type="button"
                  onClick={() => scrollToSection('observatory')}
                  onMouseEnter={() => setCursor('specimen', '3D Stack')}
                  onMouseLeave={resetCursor}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] px-5 py-2.5 text-sm font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/35"
                >
                  <span>Explore 3D Observatory</span>
                </button>
              </MagneticWrap>

              <button
                type="button"
                onClick={(e) => handleOpenResume(e.currentTarget)}
                onMouseEnter={() => setCursor('interactive', 'Résumé')}
                onMouseLeave={resetCursor}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--hairline-ink)] bg-[var(--card-surface)] px-4 py-2 text-sm font-medium text-[var(--botanical-ink)] transition-colors hover:border-[var(--hairline-strong)] hover:bg-[var(--warm-parchment)]"
              >
                <FileText className="h-4 w-4 text-[var(--warm-brown)]" aria-hidden="true" />
                <span>View Résumé</span>
              </button>
            </div>

            {/* Direct Social & Download Strip */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--botanical-ink-muted)]">
              {linkedInLink && (
                <a
                  href={linkedInLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--botanical-ink)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:text-[var(--warm-brown)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {githubLink && (
                <a
                  href={githubLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--botanical-ink)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:text-[var(--warm-brown)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={resumeDownloadUrl}
                download={personalProfile.resumeDownloadName}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--botanical-ink-muted)] transition-colors hover:text-[var(--botanical-ink)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Résumé PDF</span>
              </a>
            </div>
          </div>

          {/* Open Right-Side Breathing Space for Persistent 3D Botanical Sculpture & Particle Drift */}
          <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Subtle Creative Interests Ledger (Zero Pills, Zero Moodboard Images) */}
      <div className="mx-auto mt-10 w-full max-w-6xl border-t border-[var(--hairline-ink)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs text-[var(--botanical-ink-muted)]">
          {personalProfile.creativeInterests.map((item) => (
            <span key={item.label} className="font-mono-meta tracking-wider">
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

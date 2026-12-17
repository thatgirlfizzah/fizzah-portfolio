import {useState, type FormEvent} from 'react';
import {Check, Copy, Download, ExternalLink, Eye, Mail, MapPin} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {SectionHeading} from '../../components/ui/SectionHeading';
import {MagneticWrap} from '../../components/ui/MagneticWrap';
import {personalProfile} from '../../data/personal';
import {
  buildMailtoHref,
  validateContactInput,
  type ContactComposerInput,
} from '../../utils/mailto';

export function ContactSection() {
  const {openDocumentModal, setCursor, resetCursor} = useArchive();
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<ContactComposerInput>({
    senderName: '',
    senderEmail: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactComposerInput, string>>>({});
  const [composerNotice, setComposerNotice] = useState<string>('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalProfile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setComposerNotice(`Email address: ${personalProfile.email}`);
    }
  };

  const handleComposeMailto = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactInput(formState);
    setErrors(validation.errors);
    if (!validation.valid) {
      setComposerNotice('');
      return;
    }
    const href = buildMailtoHref(personalProfile.email, formState);
    setComposerNotice('Opening your default email client with this note pre-filled.');
    window.location.href = href;
  };

  const handleOpenResumeModal = (triggerEl: HTMLElement) => {
    openDocumentModal(
      {
        kind: 'resume',
        title: 'Curriculum Vitae — Fizzah Imtiaz',
        subtitle: 'Original Résumé PDF · Computer Science Undergraduate',
        pdfPath: personalProfile.resumePdfPath,
        downloadFilename: personalProfile.resumeDownloadName,
        issuer: 'Muhammad Ali Jinnah University',
        notice:
          'Verified Academic Standing: Bachelor of Computer Science — CGPA 3.57 / 4.00 (2nd year completed).',
      },
      triggerEl
    );
  };

  return (
    <section id="contact" className="relative z-10 px-6 pb-28 pt-20 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 07"
          chapterLabel="The Closing Page"
          title="Begin a"
          italicAccent="conversation"
          subtitle="Open to academic collaborations, software & UI/UX internships, and thoughtful creative exchanges."
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: Direct Email, Location & Verified Archival Links */}
          <div className="space-y-8 lg:col-span-5">
            <div className="linen-frame rounded-2xl p-7">
              <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                Direct Correspondence
              </p>

              <a
                href={`mailto:${personalProfile.email}`}
                className="font-display mt-3 block break-all text-2xl font-medium text-[var(--botanical-ink)] underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-[var(--warm-brown)] md:text-3xl"
              >
                {personalProfile.email}
              </a>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <MagneticWrap strength={0.18}>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    onMouseEnter={() => setCursor('interactive', 'Copy')}
                    onMouseLeave={resetCursor}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--paper-cream)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/45"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </MagneticWrap>

                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--botanical-ink-muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{personalProfile.location}</span>
                </span>
              </div>
            </div>

            {/* Verified External Social Profiles & Original Résumé */}
            <div className="linen-frame rounded-2xl p-7">
              <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                Profiles &amp; Curriculum Vitae
              </p>
              <ul className="mt-4 divide-y divide-[var(--hairline-ink)]">
                {personalProfile.links.map((item) => {
                  if (item.id === 'resume') {
                    const pdfHref = `${import.meta.env.BASE_URL}${item.url}`;
                    return (
                      <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                        <div>
                          <p className="text-sm font-medium text-[var(--botanical-ink)]">
                            {item.label}
                          </p>
                          <p className="text-xs text-[var(--botanical-ink-muted)]">
                            {item.subtitle}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => handleOpenResumeModal(e.currentTarget)}
                            onMouseEnter={() => setCursor('interactive', 'Preview')}
                            onMouseLeave={resetCursor}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--paper-cream)] px-3.5 py-1.5 text-xs font-medium text-[var(--botanical-ink)] hover:bg-[var(--blush-pink)]/40"
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            <span>View</span>
                          </button>
                          <a
                            href={pdfHref}
                            download={personalProfile.resumeDownloadName}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-3.5 py-1.5 text-xs font-medium text-[var(--botanical-ink)] hover:bg-[var(--mint-green)]/45"
                          >
                            <Download className="h-3 w-3" aria-hidden="true" />
                            <span>PDF</span>
                          </a>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id} className="flex items-center justify-between gap-4 py-3.5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--botanical-ink)]">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-[var(--botanical-ink-muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-3.5 py-1.5 text-xs font-medium text-[var(--botanical-ink)] hover:bg-[var(--mint-green)]/45"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Honest Mailto Composer */}
          <div className="linen-frame rounded-2xl p-7 lg:col-span-7">
            <div className="mb-6 border-b border-[var(--hairline-ink)] pb-4">
              <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                Mailto Note Composer
              </p>
              <h3 className="font-display mt-1 text-2xl font-medium text-[var(--botanical-ink)]">
                Send an email note to Fizzah
              </h3>
              <p className="mt-1 text-xs text-[var(--botanical-ink-muted)]">
                Static archive: submitting opens your local mail application addressed to{' '}
                {personalProfile.email}.
              </p>
            </div>

            <form onSubmit={handleComposeMailto} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[var(--botanical-ink)]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={formState.senderName}
                    onChange={(e) => setFormState({...formState, senderName: e.target.value})}
                    placeholder="e.g. Sara Khan"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] px-3.5 text-sm text-[var(--botanical-ink)] placeholder:text-[var(--botanical-ink-muted)] focus:border-[var(--botanical-ink)] focus:outline-none"
                  />
                  {errors.senderName && (
                    <p className="mt-1 text-xs text-[var(--error-ink)]">{errors.senderName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[var(--botanical-ink)]"
                  >
                    Reply Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={formState.senderEmail}
                    onChange={(e) => setFormState({...formState, senderEmail: e.target.value})}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] px-3.5 text-sm text-[var(--botanical-ink)] placeholder:text-[var(--botanical-ink-muted)] focus:border-[var(--botanical-ink)] focus:outline-none"
                  />
                  {errors.senderEmail && (
                    <p className="mt-1 text-xs text-[var(--error-ink)]">{errors.senderEmail}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-[var(--botanical-ink)]"
                >
                  Subject (Optional)
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={formState.subject}
                  onChange={(e) => setFormState({...formState, subject: e.target.value})}
                  placeholder="Internship, project inquiry, or creative note"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] px-3.5 text-sm text-[var(--botanical-ink)] placeholder:text-[var(--botanical-ink-muted)] focus:border-[var(--botanical-ink)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[var(--botanical-ink)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formState.message}
                  onChange={(e) => setFormState({...formState, message: e.target.value})}
                  placeholder="Share what brought you to the archive..."
                  className="mt-1.5 w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--soft-ivory)] p-3.5 text-sm text-[var(--botanical-ink)] placeholder:text-[var(--botanical-ink-muted)] focus:border-[var(--botanical-ink)] focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[var(--error-ink)]">{errors.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <MagneticWrap strength={0.18}>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--botanical-ink)] px-6 py-2.5 text-sm font-medium text-[var(--soft-ivory)] transition-opacity hover:opacity-90"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Compose Email</span>
                  </button>
                </MagneticWrap>

                {composerNotice && (
                  <p role="status" className="text-xs font-medium text-[var(--warm-brown)]">
                    {composerNotice}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

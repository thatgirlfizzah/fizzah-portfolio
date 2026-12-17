import {SectionHeading} from '../../components/ui/SectionHeading';
import {BotanicalCodePlate} from '../../components/artwork/BotanicalCodePlate';
import {personalProfile} from '../../data/personal';

export function AboutSection() {
  return (
    <section id="about" className="relative z-10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 01"
          chapterLabel="The Botanical Study"
          title="Curiosity at the edge of"
          italicAccent="code and aesthetics"
          subtitle="Balancing Computer Science fundamentals with visual storytelling, tactile composition, and thoughtful design."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Original Vector Botanical-Computing Schematic (Zero Moodboard / Zero Portrait Photos) */}
          <div className="lg:col-span-5">
            <BotanicalCodePlate />
          </div>

          {/* Personal Editorial Bio + Subtle Creative Perspective Annotations */}
          <div className="space-y-6 lg:col-span-7 lg:pl-4">
            <p className="font-display text-2xl leading-snug text-[var(--botanical-ink)] md:text-3xl">
              {personalProfile.aboutLead}
            </p>

            <div className="space-y-4 text-base leading-relaxed text-[var(--botanical-ink-muted)]">
              {personalProfile.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {/* Quiet Factual Ledger */}
            <div className="grid gap-6 border-t border-[var(--hairline-ink)] pt-6 sm:grid-cols-3">
              <div>
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Discipline</p>
                <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">
                  B.S. Computer Science · CGPA {personalProfile.cgpa}
                </p>
              </div>
              <div>
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Location</p>
                <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">
                  {personalProfile.location}
                </p>
              </div>
              <div>
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Languages</p>
                <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">
                  {personalProfile.languages
                    .map((l) => `${l.language} (${l.proficiency})`)
                    .join(' · ')}
                </p>
              </div>
            </div>

            {/* Subtle Creative Interests Annotation Grid (no bloated gallery or reference photos) */}
            <div className="border-t border-[var(--hairline-ink)] pt-6">
              <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                Creative &amp; Intellectual Influences
              </p>
              <dl className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {personalProfile.creativeInterests.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-3 border-b border-[var(--hairline-ink)]/70 pb-1.5 text-xs"
                  >
                    <dt className="font-medium text-[var(--botanical-ink)]">{item.label}</dt>
                    <dd className="text-right text-[var(--botanical-ink-muted)]">{item.note}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import {SectionHeading} from '../../components/ui/SectionHeading';
import {educationEntries} from '../../data/education';

export function EducationSection() {
  return (
    <section id="education" className="relative z-10 px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 06"
          chapterLabel="Academic Record"
          title="Education &"
          italicAccent="academic foundation"
          subtitle="Undergraduate computer science studies paired with pre-engineering analytical preparation."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {educationEntries.map((entry) => (
            <article
              key={entry.id}
              className="linen-frame flex flex-col justify-between rounded-2xl p-7"
            >
              <div>
                <div className="meta-caption flex flex-wrap items-center justify-between gap-2">
                  <span>{entry.period}</span>
                  <span className="font-medium text-[var(--botanical-ink)]">{entry.highlight}</span>
                </div>

                <h3 className="font-display mt-4 text-3xl font-medium text-[var(--botanical-ink)]">
                  {entry.institution}
                </h3>
                <p className="mt-1 text-base font-medium text-[var(--warm-brown)]">
                  {entry.program}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
                  {entry.details}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[var(--hairline-ink)] pt-4">
                <span
                  className="inline-block h-3 w-8 rounded-full border border-[var(--hairline-ink)]"
                  style={{backgroundColor: entry.tint}}
                  aria-hidden="true"
                />
                <span className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                  Verified Academic Entry
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import {ArrowUpRight, Compass} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {SectionHeading} from '../../components/ui/SectionHeading';
import {skillEntries} from '../../data/skills';

export function CapabilitiesSection() {
  const {
    openProjectOverlay,
    setSelectedSkillId,
    setActiveDomainId,
    scrollToSection,
    setCursor,
    resetCursor,
  } = useArchive();

  const handleInspectIn3D = (skillId: string) => {
    setSelectedSkillId(skillId);
    setActiveDomainId('all');
    scrollToSection('observatory');
  };

  return (
    <section id="credentials" className="relative z-10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 05"
          chapterLabel="Technical Foundations"
          title="Foundations built through"
          italicAccent="real coursework and projects"
          subtitle="Synchronized directly with the 3D Observatory above—an honest ledger of languages, databases, frameworks, and tools."
        />

        <div className="divide-y divide-[var(--hairline-ink)] border-y border-[var(--hairline-ink)] bg-[var(--card-surface)]">
          {skillEntries.map((skill) => (
            <div
              key={skill.id}
              className="grid gap-4 px-4 py-6 md:grid-cols-12 md:items-center md:px-6"
            >
              <div className="md:col-span-4">
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                  {skill.category}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--hairline-strong)]"
                    style={{backgroundColor: skill.tint}}
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-2xl font-medium text-[var(--botanical-ink)]">
                    {skill.name}
                  </h3>
                </div>
              </div>

              <div className="md:col-span-2">
                <span className="font-mono-meta text-xs font-medium text-[var(--warm-brown)]">
                  {skill.standingLabel}
                </span>
              </div>

              <div className="md:col-span-3">
                <p className="text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
                  {skill.note}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:justify-end">
                {skill.appliedIn.map((proj) => (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={(e) => openProjectOverlay(proj.slug, e.currentTarget)}
                    onMouseEnter={() => setCursor('project', 'Open Study')}
                    onMouseLeave={resetCursor}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] px-3 py-1 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/45"
                  >
                    <span>{proj.title}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handleInspectIn3D(skill.id)}
                  onMouseEnter={() => setCursor('specimen', 'View Node')}
                  onMouseLeave={resetCursor}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] px-3 py-1 text-xs font-medium text-[var(--warm-brown)] transition-colors hover:bg-[var(--warm-parchment)] hover:text-[var(--botanical-ink)]"
                >
                  <Compass className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>3D Node</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

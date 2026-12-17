import {ArrowLeft, ArrowRight} from 'lucide-react';
import {getAdjacentProjects, type ProjectItem} from './projectData';
import {ProjectVisualArtwork} from './ProjectVisualArtwork';
import {HospitalHeapDemo} from './demos/HospitalHeapDemo';
import {MemoryAllocatorDemo} from './demos/MemoryAllocatorDemo';
import {EsportsSchemaVisual} from './demos/EsportsSchemaVisual';
import {HotelWorkflowVisual} from './demos/HotelWorkflowVisual';
import {RestaurantEditorialVisual} from './demos/RestaurantEditorialVisual';

interface ProjectCaseStudyProps {
  project: ProjectItem;
  onSelectProject: (slug: string) => void;
}

export function ProjectCaseStudy({project, onSelectProject}: ProjectCaseStudyProps) {
  const {prev, next} = getAdjacentProjects(project.slug);

  return (
    <article className="mx-auto max-w-5xl space-y-12 pb-10">
      {/* Header */}
      <header className="border-b border-[var(--hairline-ink)] pb-8">
        <div className="meta-caption flex flex-wrap items-center gap-3">
          <span className="font-mono-meta">Archive Entry {project.index}</span>
          <span aria-hidden="true">·</span>
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.technologies.join(' / ')}</span>
        </div>

        <h1 className="editorial-headline mt-4 text-4xl text-[var(--botanical-ink)] md:text-6xl">
          {project.title}
        </h1>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-[var(--botanical-ink-muted)] md:text-lg">
          {project.summary}
        </p>
      </header>

      {/* Visual Demonstration / Interactive Schematic */}
      <section aria-label="Interactive Project Demonstration" className="space-y-4">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <ProjectVisualArtwork project={project} className="h-full" />
          </div>
          <div className="flex flex-col justify-between rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-6 lg:col-span-7">
            <div>
              <p className="font-mono-meta text-xs text-[var(--warm-brown)]">Overview</p>
              <p className="mt-2 text-base leading-relaxed text-[var(--botanical-ink)]">
                {project.caseStudy.overview}
              </p>
            </div>
            <div className="mt-6 grid gap-4 border-t border-[var(--hairline-ink)] pt-5 sm:grid-cols-2">
              <div>
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Objective</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--botanical-ink)]">
                  {project.caseStudy.objective}
                </p>
              </div>
              <div>
                <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Problem</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--botanical-ink)]">
                  {project.caseStudy.problem}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Distinct interactive module per project */}
        {project.visualKind === 'heap-priority' && <HospitalHeapDemo />}
        {project.visualKind === 'linked-memory' && <MemoryAllocatorDemo />}
        {project.visualKind === 'relational-db' && <EsportsSchemaVisual />}
        {project.visualKind === 'hotel-winforms' && <HotelWorkflowVisual />}
        {project.visualKind === 'editorial-web' && <RestaurantEditorialVisual />}
      </section>

      {/* Technical Approach & Implementation */}
      <section className="grid gap-8 border-t border-[var(--hairline-ink)] pt-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 className="font-display text-2xl font-medium text-[var(--botanical-ink)] md:text-3xl">
            Technical Approach
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--botanical-ink-muted)] md:text-base">
            {project.caseStudy.technicalApproach}
          </p>

          <div className="mt-6">
            <h3 className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
              Technologies Applied
            </h3>
            <p className="mt-2 text-sm font-medium text-[var(--botanical-ink)]">
              {project.technologies.join(' · ')}
            </p>
          </div>
        </div>

        <div className="space-y-8 md:col-span-7">
          <div>
            <h3 className="font-display text-2xl font-medium text-[var(--botanical-ink)]">
              Implementation Details
            </h3>
            <ul className="mt-3 space-y-2.5 border-t border-[var(--hairline-ink)] pt-3">
              {project.caseStudy.implementationDetails.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--botanical-ink)]"
                >
                  <span className="mt-1 text-xs text-[var(--warm-brown)]" aria-hidden="true">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-2xl font-medium text-[var(--botanical-ink)]">
              Learning Outcomes
            </h3>
            <ul className="mt-3 space-y-2.5 border-t border-[var(--hairline-ink)] pt-3">
              {project.caseStudy.learningOutcomes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--botanical-ink-muted)]"
                >
                  <span className="mt-1 text-xs text-[var(--warm-brown)]" aria-hidden="true">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Related / Adjacent Navigation */}
      <nav
        aria-label="Adjacent Projects"
        className="grid gap-4 border-t border-[var(--hairline-ink)] pt-8 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => onSelectProject(prev.slug)}
          className="group flex items-center justify-between rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5 text-left transition-colors hover:bg-[var(--warm-parchment)]"
        >
          <div>
            <div className="font-mono-meta flex items-center gap-2 text-xs text-[var(--botanical-ink-muted)]">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous Entry · {prev.index}</span>
            </div>
            <div className="font-display mt-1 text-xl font-medium text-[var(--botanical-ink)]">
              {prev.shortTitle}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectProject(next.slug)}
          className="group flex items-center justify-between rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5 text-right transition-colors hover:bg-[var(--warm-parchment)]"
        >
          <div className="ml-auto">
            <div className="font-mono-meta flex items-center justify-end gap-2 text-xs text-[var(--botanical-ink-muted)]">
              <span>Next Entry · {next.index}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="font-display mt-1 text-xl font-medium text-[var(--botanical-ink)]">
              {next.shortTitle}
            </div>
          </div>
        </button>
      </nav>
    </article>
  );
}

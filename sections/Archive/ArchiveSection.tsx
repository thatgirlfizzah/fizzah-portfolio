import {useMemo, useRef, useState} from 'react';
import {ArrowUpRight, Search} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {useAudio} from '../../audio/useAudio';
import {SectionHeading} from '../../components/ui/SectionHeading';
import {KineticPhrase} from '../../components/typography/KineticPhrase';
import {projects, type ProjectItem} from '../../projects/projectData';
import {
  filterProjects,
  PROJECT_FILTERS,
  type ProjectFilterCategory,
} from '../../projects/projectFilter';
import {ProjectVisualArtwork} from '../../projects/ProjectVisualArtwork';
import {useMediaQuery} from '../../hooks/useMediaQuery';

export function ArchiveSection() {
  const {openProjectOverlay, setCursor, resetCursor} = useArchive();
  const {playEvent} = useAudio();
  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');

  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [filter, setFilter] = useState<ProjectFilterCategory>('All');
  const [query, setQuery] = useState('');

  const previewRef = useRef<HTMLDivElement | null>(null);

  const selectedProjects = useMemo(() => projects.filter((p) => p.featured), []);
  const filteredArchive = useMemo(
    () => filterProjects(projects, filter, query),
    [filter, query]
  );

  const handleRowMouseMove = (e: React.MouseEvent) => {
    if (!hasFinePointer || !previewRef.current) {
      return;
    }
    const x = Math.min(e.clientX + 28, window.innerWidth - 340);
    const y = Math.max(24, Math.min(e.clientY - 110, window.innerHeight - 260));
    previewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  return (
    <section id="archive" className="relative z-10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          chapterNumber="Chapter 02"
          chapterLabel="Selected Exhibition"
          title="Works shaped by logic,"
          italicAccent="structure, and craft"
          subtitle="Three featured software and web studies presented as an interactive exhibition, followed by the complete five-project archive."
        />

        {/* Selected Works — Spatial Typography Exhibition */}
        <div
          className="relative divide-y divide-[var(--hairline-ink)] border-y border-[var(--hairline-ink)]"
          onMouseMove={handleRowMouseMove}
          onMouseLeave={() => {
            setHoveredProject(null);
            resetCursor();
          }}
        >
          {selectedProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={(e) => openProjectOverlay(project.slug, e.currentTarget)}
              onMouseEnter={() => {
                setHoveredProject(project);
                setCursor('project', 'Open Study');
              }}
              onMouseLeave={() => {
                setHoveredProject(null);
                resetCursor();
              }}
              className="group block w-full py-8 text-left transition-colors hover:bg-[var(--card-surface)] md:px-4 md:py-10"
            >
              <div className="grid gap-4 md:grid-cols-12 md:items-center">
                <div className="font-mono-meta text-xs text-[var(--botanical-ink-muted)] md:col-span-2">
                  Exhibit {project.index} · {project.category}
                </div>

                <div className="md:col-span-7">
                  <h3 className="editorial-subhead text-3xl text-[var(--botanical-ink)] transition-transform duration-300 group-hover:translate-x-2 md:text-5xl">
                    <KineticPhrase text={project.title} />
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
                    {project.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                  <span className="font-mono-meta text-xs text-[var(--warm-brown)]">
                    {project.technologies.slice(0, 2).join(' · ')}
                  </span>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] text-[var(--botanical-ink)] transition-colors group-hover:bg-[var(--botanical-ink)] group-hover:text-[var(--soft-ivory)]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Cursor-following floating schematic preview on desktop */}
        {hasFinePointer && hoveredProject && (
          <div
            ref={previewRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[310px] shadow-xl lg:block"
            style={{willChange: 'transform'}}
          >
            <ProjectVisualArtwork project={hoveredProject} />
          </div>
        )}

        {/* Complete 5-Project Archive Collection */}
        <div className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--hairline-ink)] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
                Complete Index · 5 Projects
              </p>
              <h3 className="font-display mt-1 text-3xl font-medium text-[var(--botanical-ink)]">
                The Full Software &amp; Web Catalogue
              </h3>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by category">
                {PROJECT_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playEvent('filter-select');
                      setFilter(cat);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      filter === cat
                        ? 'bg-[var(--botanical-ink)] text-[var(--soft-ivory)]'
                        : 'border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] text-[var(--botanical-ink-muted)] hover:text-[var(--botanical-ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <label className="relative flex items-center">
                <span className="sr-only">Search projects</span>
                <Search
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--botanical-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by stack..."
                  className="min-h-[36px] w-full rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] pl-8 pr-4 text-xs text-[var(--botanical-ink)] placeholder:text-[var(--botanical-ink-muted)] sm:w-44"
                />
              </label>
            </div>
          </div>

          {filteredArchive.length === 0 ? (
            <div className="linen-frame rounded-xl p-10 text-center">
              <p className="text-sm text-[var(--botanical-ink-muted)]">
                No projects match &ldquo;{query}&rdquo; in {filter}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('All');
                  setQuery('');
                }}
                className="mt-4 rounded-full border border-[var(--hairline-strong)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredArchive.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={(e) => openProjectOverlay(project.slug, e.currentTarget)}
                  onMouseEnter={() => setCursor('project', 'Inspect')}
                  onMouseLeave={resetCursor}
                  className="linen-frame group flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl p-5 text-left transition-transform duration-300 hover:-translate-y-1"
                >
                  <div>
                    <ProjectVisualArtwork project={project} className="mb-4" />
                    <div className="meta-caption flex items-center justify-between">
                      <span>Entry {project.index}</span>
                      <span>{project.category}</span>
                    </div>
                    <h4 className="font-display mt-2 text-2xl font-medium text-[var(--botanical-ink)]">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex min-w-0 items-center justify-between gap-3 border-t border-[var(--hairline-ink)] pt-3 text-xs">
                    <span className="font-mono-meta min-w-0 truncate text-[var(--warm-brown)]">
                      {project.technologies.join(' · ')}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-medium text-[var(--botanical-ink)] group-hover:underline">
                      Open Case Study
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

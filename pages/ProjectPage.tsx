import {useEffect} from 'react';
import {ArrowLeft} from 'lucide-react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {getProjectBySlug} from '../projects/projectData';
import {ProjectCaseStudy} from '../projects/ProjectCaseStudy';

export function ProjectPage() {
  const {slug = ''} = useParams();
  const navigate = useNavigate();
  const project = getProjectBySlug(slug);

  useEffect(() => {
    window.scrollTo({top: 0});
  }, [slug]);

  if (!project) {
    return (
      <section className="relative z-10 mx-auto max-w-4xl px-6 py-28 text-center">
        <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Entry Missing</p>
        <h1 className="editorial-headline mt-3 text-4xl text-[var(--botanical-ink)] md:text-5xl">
          Archive project not found
        </h1>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--botanical-ink)] px-6 py-2.5 text-sm font-medium text-[var(--soft-ivory)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Archive</span>
        </Link>
      </section>
    );
  }

  return (
    <section className="relative z-10 px-6 py-12 md:py-16">
      <div className="mx-auto mb-8 max-w-5xl">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Main Archive</span>
        </Link>
      </div>

      <ProjectCaseStudy
        project={project}
        onSelectProject={(nextSlug) => navigate(`/projects/${nextSlug}`)}
      />
    </section>
  );
}

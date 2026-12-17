import {ArrowUp} from 'lucide-react';
import {personalProfile} from '../../data/personal';
import {MagneticWrap} from '../ui/MagneticWrap';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--hairline-ink)] bg-[var(--header-surface)] px-6 py-10 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="font-display text-lg font-medium text-[var(--botanical-ink)]">
            {personalProfile.fullName} — The Living Archive
          </p>
          <p className="meta-caption mt-1">
            {personalProfile.role} · CGPA 3.57 / 4.00 · {personalProfile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href={`mailto:${personalProfile.email}`}
            className="text-sm text-[var(--botanical-ink-muted)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:text-[var(--botanical-ink)]"
          >
            {personalProfile.email}
          </a>
          <MagneticWrap strength={0.2}>
            <button
              type="button"
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--mint-green)]/40"
            >
              <span>Return to Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </MagneticWrap>
        </div>
      </div>
    </footer>
  );
}

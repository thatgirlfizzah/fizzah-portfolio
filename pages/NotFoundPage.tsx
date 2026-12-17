import {ArrowLeft} from 'lucide-react';
import {Link} from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">Index 404</p>
      <h1 className="editorial-headline mt-3 text-5xl text-[var(--botanical-ink)] md:text-6xl">
        This page has drifted from the <span className="editorial-italic">archive</span>
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
        The requested folio could not be located. Return to the main botanical exhibition to continue exploring.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--botanical-ink)] px-6 py-2.5 text-sm font-medium text-[var(--soft-ivory)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Return Home</span>
      </Link>
    </section>
  );
}

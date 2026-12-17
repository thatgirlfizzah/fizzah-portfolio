import {useState} from 'react';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export function RestaurantEditorialVisual() {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [slide, setSlide] = useState(0);

  const slides = [
    'Hero Brand Carousel · Navigation Bar & Visual Banner',
    'Franchise Directory · Multi-Column Location Cards',
    'Menu & Dining Sections · Responsive Bootstrap Grid',
  ];

  const widthClass =
    viewport === 'desktop' ? 'w-full' : viewport === 'tablet' ? 'w-4/5 mx-auto' : 'w-64 mx-auto';

  return (
    <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
          Responsive Bootstrap Layout &amp; Carousel Composition Study
        </p>
        <div className="flex items-center gap-1 rounded-full border border-[var(--hairline-ink)] bg-[var(--paper-cream)] p-1">
          {(['desktop', 'tablet', 'mobile'] as ViewportMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewport(mode)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                viewport === mode
                  ? 'bg-[var(--botanical-ink)] text-[var(--soft-ivory)]'
                  : 'text-[var(--botanical-ink-muted)] hover:text-[var(--botanical-ink)]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-lg border border-[var(--hairline-ink)] bg-[var(--paper-cream)] p-4 transition-all ${widthClass}`}>
        <div className="flex items-center justify-between border-b border-[var(--hairline-ink)] pb-2 text-xs">
          <span className="font-display text-base font-semibold">Salt&apos;n Pepper Clone</span>
          <span className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
            {viewport === 'mobile' ? 'Collapsed Nav' : 'Home · Franchises · Menu · About'}
          </span>
        </div>

        <div className="mt-3 rounded-md border border-[var(--hairline-ink)] bg-[var(--tint-butter)] p-4 text-center">
          <p className="font-mono-meta text-[11px] text-[var(--warm-brown)]">
            Carousel Frame {slide + 1} of {slides.length}
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">{slides[slide]}</p>
          <div className="mt-3 flex justify-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View layout frame ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  slide === idx ? 'w-6 bg-[var(--botanical-ink)]' : 'w-2.5 bg-[var(--hairline-strong)]'
                }`}
              />
            ))}
          </div>
        </div>

        <div
          className={`mt-3 grid gap-2 ${
            viewport === 'desktop'
              ? 'grid-cols-3'
              : viewport === 'tablet'
                ? 'grid-cols-2'
                : 'grid-cols-1'
          }`}
        >
          {['Flagship Dining', 'Express Franchise', 'Curated Sections'].map((col) => (
            <div
              key={col}
              className="rounded border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-3 py-2 text-xs text-[var(--botanical-ink-muted)]"
            >
              {col}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

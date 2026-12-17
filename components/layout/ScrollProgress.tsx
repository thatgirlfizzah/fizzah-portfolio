import {useScrollProgress} from '../../hooks/useScrollProgress';

export function ScrollProgress() {
  const progress = useScrollProgress();
  const pct = Math.round(progress * 100);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
    >
      <span className="font-mono-meta text-[10px] text-[var(--botanical-ink-muted)]">
        {String(pct).padStart(2, '0')}%
      </span>
      <div className="relative h-28 w-px bg-[var(--hairline-ink)]">
        <div
          className="absolute left-0 top-0 w-full bg-[var(--botanical-ink)] transition-transform duration-150"
          style={{
            height: '100%',
            transformOrigin: 'top',
            transform: `scaleY(${progress})`,
          }}
        />
      </div>
    </div>
  );
}

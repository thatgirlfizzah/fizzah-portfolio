interface SectionHeadingProps {
  chapterNumber: string;
  chapterLabel: string;
  title: string;
  italicAccent?: string;
  subtitle?: string;
}

export function SectionHeading({
  chapterNumber,
  chapterLabel,
  title,
  italicAccent,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="mb-12 border-b border-[var(--hairline-ink)] pb-8 md:mb-16">
      <div className="meta-caption mb-4 flex items-center gap-3">
        <span className="font-mono-meta">{chapterNumber}</span>
        <span aria-hidden="true">/</span>
        <span>{chapterLabel}</span>
      </div>

      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <h2 className="editorial-subhead text-4xl text-[var(--botanical-ink)] md:col-span-8 md:text-6xl">
          {title}{' '}
          {italicAccent ? (
            <span className="editorial-italic text-[var(--warm-brown)]">{italicAccent}</span>
          ) : null}
        </h2>
        {subtitle ? (
          <p className="text-sm leading-relaxed text-[var(--botanical-ink-muted)] md:col-span-4 md:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}

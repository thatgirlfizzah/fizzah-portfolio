import {useEffect, useRef} from 'react';
import {ArrowUpRight, Compass, Cpu, Database, Layers, MousePointerClick} from 'lucide-react';
import {useArchive} from '../../app/providers';
import {useAudio} from '../../audio/useAudio';
import {
  getSkillById,
  observatoryDomains,
  skillEntries,
  type ObservatoryDomainId,
} from '../../data/skills';

const DOMAIN_ICONS: Record<ObservatoryDomainId, typeof Cpu> = {
  systems: Cpu,
  databases: Database,
  interfaces: Layers,
};

export function ObservatorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const {
    observatoryFocus,
    setObservatoryFocus,
    selectedSkillId,
    setSelectedSkillId,
    activeDomainId,
    setActiveDomainId,
    openProjectOverlay,
    setCursor,
    resetCursor,
  } = useArchive();
  const {playEvent} = useAudio();

  // Engage shared WebGL scene reliably based on viewport midpoint containment + resize/scroll sync
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) {
      return;
    }

    const evaluateFocus = () => {
      const rect = el.getBoundingClientRect();
      const midY = window.innerHeight * 0.5;
      const inFocus = rect.top <= midY + 180 && rect.bottom >= midY - 180;
      setObservatoryFocus(inFocus ? 1 : 0);
    };

    evaluateFocus();
    window.addEventListener('scroll', evaluateFocus, {passive: true});
    window.addEventListener('resize', evaluateFocus, {passive: true});

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(evaluateFocus, {threshold: [0, 0.15, 0.5]});
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('scroll', evaluateFocus);
      window.removeEventListener('resize', evaluateFocus);
      observer?.disconnect();
      setObservatoryFocus(0);
    };
  }, [setObservatoryFocus]);

  const activeSkill = getSkillById(selectedSkillId);
  const visibleSkills =
    activeDomainId === 'all'
      ? skillEntries
      : skillEntries.filter((s) => s.domain === activeDomainId);

  const handleSelectDomain = (domainId: ObservatoryDomainId | 'all') => {
    playEvent('observatory-domain');
    setActiveDomainId(domainId);
    if (domainId !== 'all') {
      const firstInDomain = skillEntries.find((s) => s.domain === domainId);
      if (firstInDomain && activeSkill.domain !== domainId) {
        setSelectedSkillId(firstInDomain.id);
      }
    }
  };

  const handleSelectSkill = (skillId: string) => {
    const idx = skillEntries.findIndex((s) => s.id === skillId);
    playEvent('observatory-skill', {skillIndex: idx >= 0 ? idx : 0});
    setSelectedSkillId(skillId);
    setActiveDomainId('all');
  };

  return (
    <section
      id="observatory"
      ref={sectionRef}
      aria-label="Chapter 04: 3D Technical Foundations Observatory"
      className="relative z-10 flex min-h-[92vh] flex-col justify-between px-4 py-20 sm:px-6 md:py-24"
    >
      {/* Top Header + Domain Camera Switcher */}
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--hairline-ink)] pb-5 md:flex-row md:items-end">
          <div>
            <div className="meta-caption mb-2 flex items-center gap-3">
              <span className="font-mono-meta">Chapter 04</span>
              <span aria-hidden="true">/</span>
              <span>3D Technical Foundations Observatory</span>
            </div>
            <h2 className="editorial-subhead text-4xl text-[var(--botanical-ink)] md:text-6xl">
              An interactive map of{' '}
              <span className="editorial-italic text-[var(--warm-brown)]">systems &amp; craft</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--botanical-ink-muted)]">
            <MousePointerClick className="h-4 w-4 shrink-0 text-[var(--warm-brown)]" aria-hidden="true" />
            <span>Click 3D nodes, drag gently to orbit, or choose any skill below</span>
          </div>
        </div>

        {/* Accessible Domain Camera Tabs (architectural rounded-lg tabs, zero pill clutter) */}
        <div
          role="tablist"
          aria-label="Observatory Technical Domains"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeDomainId === 'all'}
            onClick={() => handleSelectDomain('all')}
            onMouseEnter={() => setCursor('specimen', 'Full Lattice')}
            onMouseLeave={resetCursor}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeDomainId === 'all'
                ? 'border-[var(--botanical-ink)] bg-[var(--botanical-ink)] text-[var(--soft-ivory)]'
                : 'border-[var(--hairline-ink)] bg-[var(--elevated-surface)] text-[var(--botanical-ink)] hover:border-[var(--hairline-strong)]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Full Architecture</span>
          </button>

          {observatoryDomains.map((dom) => {
            const Icon = DOMAIN_ICONS[dom.id];
            const isSelected = activeDomainId === dom.id;
            return (
              <button
                key={dom.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectDomain(dom.id)}
                onMouseEnter={() => setCursor('specimen', dom.shortLabel)}
                onMouseLeave={resetCursor}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-[var(--botanical-ink)] bg-[var(--botanical-ink)] text-[var(--soft-ivory)]'
                    : 'border-[var(--hairline-ink)] bg-[var(--elevated-surface)] text-[var(--botanical-ink)] hover:border-[var(--hairline-strong)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {dom.index}. {dom.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Central Open 3D Stage Breathing Room (pointer passes through smoothly to scene/raycast & drag orbit) */}
      <div className="my-auto min-h-[280px] md:min-h-[360px]" aria-hidden="true" />

      {/* Bottom Synchronized Skill Node Selector + Skill Inspector */}
      <div className="mx-auto w-full max-w-6xl space-y-4">
        {/* Touch & Keyboard Accessible Skill Selector Strip synchronized 1:1 with src/data/skills.ts */}
        <div
          role="listbox"
          aria-label="Inspect Technical Foundation Nodes"
          className="flex flex-wrap gap-2"
        >
          {visibleSkills.map((skill) => {
            const isSelected = skill.id === activeSkill.id;
            return (
              <button
                key={skill.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectSkill(skill.id)}
                onMouseEnter={() => setCursor('specimen', skill.name)}
                onMouseLeave={resetCursor}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? 'border-[var(--botanical-ink)] bg-[var(--elevated-surface)] text-[var(--botanical-ink)] shadow-sm ring-1 ring-[var(--botanical-ink)]/25'
                    : 'border-[var(--hairline-ink)] bg-[var(--paper-cream)] text-[var(--botanical-ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--botanical-ink)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-sm border border-[var(--hairline-strong)]"
                  style={{backgroundColor: skill.tint}}
                  aria-hidden="true"
                />
                <span>{skill.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Skill Inspector Card (solid/high-opacity surface for WebGL readability & performance) */}
        <div
          data-testid="observatory-inspector"
          className="rounded-2xl border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] p-5 shadow-md md:p-6"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className="inline-block h-2.5 w-6 rounded-sm border border-[var(--hairline-ink)]"
                  style={{backgroundColor: activeSkill.tint}}
                  aria-hidden="true"
                />
                <span className="font-mono-meta uppercase tracking-wider text-[var(--warm-brown)]">
                  {activeSkill.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-meta font-medium text-[var(--botanical-ink)]">
                  {activeSkill.standingLabel}
                </span>
              </div>

              <h3 className="font-display mt-1.5 text-3xl font-medium text-[var(--botanical-ink)]">
                {activeSkill.name}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
                {activeSkill.note}
              </p>
            </div>

            <div className="shrink-0 border-t border-[var(--hairline-ink)] pt-4 lg:max-w-sm lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <p className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                Observatory Status: {observatoryFocus > 0 ? '3D Active' : 'Standby'} · Applied In
              </p>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeSkill.appliedIn.length > 0 ? (
                  activeSkill.appliedIn.map((proj) => (
                    <button
                      key={proj.slug}
                      type="button"
                      onClick={(e) => openProjectOverlay(proj.slug, e.currentTarget)}
                      onMouseEnter={() => setCursor('project', 'Open Study')}
                      onMouseLeave={resetCursor}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--hairline-strong)] bg-[var(--paper-cream)] px-3.5 py-1.5 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/40"
                    >
                      <span>{proj.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-[var(--botanical-ink-muted)]">
                    Foundational practice &amp; technical documentation
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../../hooks/useReducedMotion';

interface VelocityMarqueeProps {
  phrases: string[];
  direction?: 1 | -1;
  baseSpeed?: number;
  className?: string;
  italic?: boolean;
}

export function VelocityMarquee({
  phrases,
  direction = 1,
  baseSpeed = 32,
  className = '',
  italic = false,
}: VelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) {
      return;
    }

    let offset = 0;
    let lastScrollY = window.scrollY;
    let velocityBoost = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      velocityBoost = Math.min(velocityBoost + delta * 0.42, 220);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      velocityBoost *= Math.exp(-3.5 * dt);
      const speed = baseSpeed + velocityBoost;
      offset += direction * speed * dt;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (offset <= -halfWidth) {
          offset += halfWidth;
        } else if (offset >= 0) {
          offset -= halfWidth;
        }
        track.style.transform = `translate3d(${offset}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [baseSpeed, direction, reducedMotion]);

  const repeated = [...phrases, ...phrases];

  return (
    <div
      className={`w-full max-w-full overflow-x-clip border-y border-[var(--hairline-ink)] py-4 ${className}`}
      aria-label={phrases.join(' · ')}
    >
      <div ref={trackRef} className="marquee-track flex items-center gap-10">
        {repeated.map((phrase, idx) => (
          <span
            key={`${phrase}-${idx}`}
            className={`font-display whitespace-nowrap text-2xl tracking-tight text-[var(--botanical-ink)] md:text-3xl ${
              italic ? 'italic' : ''
            }`}
          >
            {phrase}
            <span className="ml-10 text-base text-[var(--botanical-ink-muted)]" aria-hidden="true">
              ·
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

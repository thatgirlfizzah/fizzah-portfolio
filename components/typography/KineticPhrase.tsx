import type {ElementType} from 'react';

interface KineticPhraseProps {
  text: string;
  as?: ElementType;
  className?: string;
}

export function KineticPhrase({text, as: Tag = 'span', className = ''}: KineticPhraseProps) {
  const words = text.split(' ');
  let charCounter = 0;

  return (
    <Tag className={`kinetic-trigger inline-block ${className}`} aria-label={text}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {words.map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
            {word.split('').map((ch) => {
              const idx = charCounter++;
              return (
                <span
                  key={idx}
                  className="kinetic-char"
                  style={{transitionDelay: `${Math.min(idx * 14, 240)}ms`}}
                >
                  {ch}
                </span>
              );
            })}
            {wIdx < words.length - 1 ? <span>&nbsp;</span> : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}

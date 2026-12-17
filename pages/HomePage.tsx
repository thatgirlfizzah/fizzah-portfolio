import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {OpeningSection} from '../sections/Opening/OpeningSection';
import {AboutSection} from '../sections/About/AboutSection';
import {VelocityMarquee} from '../components/typography/VelocityMarquee';
import {ArchiveSection} from '../sections/Archive/ArchiveSection';
import {CertificationsSection} from '../sections/Certifications/CertificationsSection';
import {ObservatorySection} from '../sections/Observatory/ObservatorySection';
import {CapabilitiesSection} from '../sections/Capabilities/CapabilitiesSection';
import {EducationSection} from '../sections/Education/EducationSection';
import {ContactSection} from '../sections/Contact/ContactSection';
import {personalProfile} from '../data/personal';
import {useReducedMotion} from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const mainRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !mainRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>('[data-chapter-reveal]');
      chapters.forEach((chapter) => {
        gsap.fromTo(
          chapter,
          {opacity: 0.92, y: 16},
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      const masks = gsap.utils.toArray<HTMLElement>('[data-reveal-mask]');
      masks.forEach((mask) => {
        gsap.fromTo(
          mask,
          {clipPath: 'inset(5% 0% 7% 0% round 16px)'},
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: mask,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={mainRef} className="relative z-10 overflow-x-clip">
      <OpeningSection />

      <VelocityMarquee
        phrases={personalProfile.marqueePhrases}
        direction={-1}
        baseSpeed={28}
        className="bg-[var(--card-surface)]"
      />

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-about)'}}>
        <AboutSection />
      </div>

      <VelocityMarquee
        phrases={[
          'C++ Data Structures',
          'SQL Server & DBMS',
          'UI/UX Craft',
          'Botanical Aesthetics',
          'Artificial Intelligence',
          'Creative Experimentation',
        ]}
        direction={1}
        baseSpeed={24}
        italic
        className="bg-[var(--tint-rose)]"
      />

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-archive)'}}>
        <ArchiveSection />
      </div>

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-certifications)'}}>
        <CertificationsSection />
      </div>

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-observatory)'}}>
        <ObservatorySection />
      </div>

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-capabilities)'}}>
        <CapabilitiesSection />
      </div>

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-education)'}}>
        <EducationSection />
      </div>

      <div data-chapter-reveal style={{backgroundColor: 'var(--section-contact)'}}>
        <ContactSection />
      </div>
    </div>
  );
}

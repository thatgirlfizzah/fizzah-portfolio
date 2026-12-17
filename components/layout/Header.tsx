import {useState} from 'react';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';
import {useArchive} from '../../app/providers';
import {useTheme} from '../../app/theme';
import {useAudio} from '../../audio/useAudio';
import {SoundControl} from '../audio/SoundControl';
import {MagneticWrap} from '../ui/MagneticWrap';

const NAV_ITEMS = [
  {id: 'about', label: 'About'},
  {id: 'archive', label: 'Works'},
  {id: 'certifications', label: 'Certifications'},
  {id: 'observatory', label: '3D Observatory'},
  {id: 'credentials', label: 'Foundations'},
];

export function Header() {
  const {scrollToSection, returnToPrelude, setCursor, resetCursor} = useArchive();
  const {theme, toggleTheme} = useTheme();
  const {playEvent, triggerReturnSequence} = useAudio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isDark = theme === 'dark';

  const handleNav = (id: string) => {
    setMobileOpen(false);
    playEvent('ui-tick');
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToSection(id), 80);
    } else {
      scrollToSection(id);
    }
  };

  const handleWordmarkReturn = () => {
    setMobileOpen(false);
    resetCursor();
    if (location.pathname !== '/') {
      navigate('/');
    }
    triggerReturnSequence();
    returnToPrelude();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--hairline-ink)] bg-[var(--header-surface)] backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 md:py-3.5">
        {/* Zone 1: Plain editorial wordmark acting as subtle return-to-entrance control */}
        <button
          type="button"
          data-testid="header-wordmark"
          aria-label="Fizzah Imtiaz — Return to flower entrance"
          onClick={handleWordmarkReturn}
          onMouseEnter={() => setCursor('interactive', 'Entrance')}
          onMouseLeave={resetCursor}
          className="appearance-none border-0 bg-transparent p-0 font-display shrink-0 whitespace-nowrap text-lg font-medium tracking-[0.015em] text-[var(--botanical-ink)] transition-colors duration-200 hover:text-[var(--warm-brown)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--botanical-ink)] sm:text-xl md:text-2xl"
        >
          Fizzah Imtiaz
        </button>

        {/* Zone 2: Single-line editorial navigation on desktop */}
        <nav aria-label="Archive Chapters" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              onMouseEnter={() => setCursor('interactive')}
              onMouseLeave={resetCursor}
              className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 text-sm font-medium text-[var(--botanical-ink-muted)] transition-colors hover:border-[var(--botanical-ink)] hover:text-[var(--botanical-ink)]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Soundscape Control + Theme Switcher + Primary Action + Mobile Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <SoundControl />

          <MagneticWrap strength={0.18}>
            <button
              type="button"
              onClick={() => {
                playEvent('ui-toggle');
                toggleTheme();
              }}
              onMouseEnter={() => setCursor('interactive', isDark ? 'Daylight' : 'Nocturne')}
              onMouseLeave={resetCursor}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              data-testid="theme-toggle"
              className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] px-3 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--warm-parchment)]"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[var(--warm-brown)]" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--warm-brown)]" aria-hidden="true" />
              )}
              <span className="hidden whitespace-nowrap sm:inline">
                {isDark ? 'Daylight' : 'Nocturne'}
              </span>
            </button>
          </MagneticWrap>

          <MagneticWrap strength={0.2}>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              onMouseEnter={() => setCursor('interactive')}
              onMouseLeave={resetCursor}
              className="hidden shrink-0 whitespace-nowrap rounded-full border border-[var(--hairline-strong)] bg-[var(--elevated-surface)] px-4 py-2 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/45 md:inline-flex"
            >
              Write a Note
            </button>
          </MagneticWrap>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen((prev) => {
                const next = !prev;
                playEvent(next ? 'nav-open' : 'nav-close');
                return next;
              })
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] text-[var(--botanical-ink)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[var(--hairline-ink)] bg-[var(--elevated-surface)] px-6 py-5 lg:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="flex min-h-[44px] items-center justify-between border-b border-[var(--hairline-ink)] text-left text-base font-medium text-[var(--botanical-ink)]"
              >
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('education')}
              className="flex min-h-[44px] items-center justify-between border-b border-[var(--hairline-ink)] text-left text-base font-medium text-[var(--botanical-ink)]"
            >
              <span>Academic Record</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--botanical-ink)] px-5 py-2.5 text-sm font-medium text-[var(--soft-ivory)]"
            >
              Write a Note
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

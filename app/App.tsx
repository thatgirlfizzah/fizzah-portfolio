import {ArchiveProviders} from './providers';
import {ThemeProvider} from './theme';
import {AudioProvider} from '../audio/AudioProvider';
import {AppRouter} from './router';
import {BotanicalSceneCanvas} from '../scenes/BotanicalSceneCanvas';
import {BotanicalCursor} from '../components/cursor/BotanicalCursor';

export default function App() {
  return (
    <ThemeProvider>
      <ArchiveProviders>
        <AudioProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--botanical-ink)] focus:px-4 focus:py-2 focus:text-xs focus:text-[var(--soft-ivory)]"
          >
            Skip to content
          </a>
          <BotanicalSceneCanvas />
          <div className="paper-grain-overlay" aria-hidden="true" />
          <BotanicalCursor />
          <AppRouter />
        </AudioProvider>
      </ArchiveProviders>
    </ThemeProvider>
  );
}

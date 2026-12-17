import {HashRouter, Route, Routes} from 'react-router-dom';
import {HomePage} from '../pages/HomePage';
import {ProjectPage} from '../pages/ProjectPage';
import {NotFoundPage} from '../pages/NotFoundPage';
import {Header} from '../components/layout/Header';
import {Footer} from '../components/layout/Footer';
import {ScrollProgress} from '../components/layout/ScrollProgress';
import {ProjectOverlay} from '../projects/ProjectOverlay';
import {PdfDocumentModal} from '../components/modals/PdfDocumentModal';
import {PreludeCurtain} from '../sections/Prelude/PreludeCurtain';
import {useArchive} from './providers';

export function AppRouter() {
  const {preludeDismissed} = useArchive();

  return (
    <HashRouter>
      <PreludeCurtain />
      <div
        aria-hidden={!preludeDismissed ? true : undefined}
        inert={!preludeDismissed ? true : undefined}
        className={preludeDismissed ? undefined : 'pointer-events-none select-none'}
        style={
          preludeDismissed
            ? undefined
            : {
                opacity: 'var(--prelude-homepage-opacity, 0)',
                transform: 'translate3d(0, var(--prelude-homepage-y, 14px), 0)',
              }
        }
      >
        <Header />
        <ScrollProgress />
        <main id="main-content" className="relative z-10 min-h-screen">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <ProjectOverlay />
      <PdfDocumentModal />
    </HashRouter>
  );
}

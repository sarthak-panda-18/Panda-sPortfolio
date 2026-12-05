import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { LenisProvider } from './hooks/useLenis';
import { ThemeProvider } from './hooks/useTheme';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { HeroPortraitBackdrop } from './components/HeroPortraitBackdrop';
import { Footer } from './components/Footer';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Internships } from './sections/Internships';
import { Projects } from './sections/Projects';
import { Education } from './sections/Education';
import { CodingProfiles } from './sections/CodingProfiles';
import { Contact } from './sections/Contact';

// Lazy-load the 3D Scene so text and UI paint first without blocking the main bundle
const Scene = lazy(() => import('./three/Scene'));

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const foregroundRef = useRef(null);

  // Prevent keyboard focus from reaching background content while preloader curtain is open
  useEffect(() => {
    if (foregroundRef.current && 'inert' in foregroundRef.current) {
      foregroundRef.current.inert = showPreloader;
    }
  }, [showPreloader]);

  // Mount 3D Canvas only after initial DOM paint via requestIdleCallback or short timer
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const handle = window.requestIdleCallback(
        () => setShouldMount3D(true),
        { timeout: 200 }
      );
      return () => window.cancelIdleCallback(handle);
    } else {
      const timer = setTimeout(() => setShouldMount3D(true), 50);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <ThemeProvider>
      <LenisProvider>
        {/* 1. Creative Landing / Preloader Curtain */}
        <Preloader
          isOpen={showPreloader}
          onClose={() => setShowPreloader(false)}
        />

        {/* 2. Persistent Hero Backdrop + 3D Canvas Layer */}
        <div
          id="canvas-root-container"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <HeroPortraitBackdrop isReady={!showPreloader} />
          {shouldMount3D && (
            <Suspense fallback={null}>
              <Scene isReady={!showPreloader} />
            </Suspense>
          )}
        </div>

        {/* 3. Main Foreground Content Layer */}
        <div
          ref={foregroundRef}
          aria-hidden={showPreloader}
          className="relative z-10 flex flex-col min-h-screen bg-transparent text-forest"
        >
          <Navbar onOpenPreloader={() => setShowPreloader(true)} />

          <main className="flex-grow">
            <Hero isReady={!showPreloader} />
            <About />
            <Skills />
            <Internships />
            <Projects />
            <Education />
            <CodingProfiles />
            <Contact />
          </main>

          <Footer />
        </div>
      </LenisProvider>
    </ThemeProvider>
  );
}

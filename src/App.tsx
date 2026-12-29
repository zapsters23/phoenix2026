import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { HomePage } from './pages/HomePage';
import { CollegesPage } from './pages/CollegesPage';
import { CollegeOverviewPage } from './pages/CollegeOverviewPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { applyHead } from './lib/seo';

/** Scroll position of each history entry, so Back returns to the same place */
const places = new Map<string, number>();
const placeKey = (l: { key: string; pathname: string }) => l.key + l.pathname;

const land = (hash: string, behavior: ScrollBehavior = 'instant') => {
  const target = hash && document.getElementById(hash.slice(1));
  if (target) target.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior: 'instant' });
};

/** Holds the old page on screen until the new one is ready, then lets the browser animate between them. */
const Pages: React.FC = () => {
  const location = useLocation();
  const action = useNavigationType();
  const [shown, setShown] = useState(location);

  // The browser restores scroll on reload. While the site is open we do it, once the page is in place.
  useEffect(() => {
    // A visitor who has already scrolled the static HTML stays where they are
    if (location.hash && window.scrollY === 0) {
      land(location.hash);
      // The browser may still be on its own way there in the static HTML, so settle it once more
      requestAnimationFrame(() => land(location.hash));
    }
    const manual = () => { history.scrollRestoration = 'manual'; };
    const auto = () => { history.scrollRestoration = 'auto'; };
    if (document.readyState === 'complete') manual();
    window.addEventListener('load', manual);
    window.addEventListener('pageshow', manual);
    window.addEventListener('pagehide', auto);
    return () => {
      window.removeEventListener('load', manual);
      window.removeEventListener('pageshow', manual);
      window.removeEventListener('pagehide', auto);
    };
    // Only for the address the site was opened on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Title, description, canonical and JSON-LD follow the page on screen
  useEffect(() => applyHead(shown.pathname), [shown.pathname]);

  useEffect(() => {
    if (location === shown) return;
    places.set(placeKey(shown), window.scrollY);
    const samePage = location.pathname === shown.pathname;
    const swap = () => {
      flushSync(() => setShown(location));
      const place = action === 'POP' ? places.get(placeKey(location)) : undefined;
      if (place !== undefined) window.scrollTo({ top: place, behavior: 'instant' });
      else land(location.hash, samePage && location.search === shown.search && location.hash ? 'smooth' : 'instant');
    };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (samePage || !document.startViewTransition || still) {
      queueMicrotask(swap);
      return;
    }
    // A newer navigation may skip this one; that is expected, not an error
    const move = document.startViewTransition(swap);
    move.ready.catch(() => {});
    move.finished.catch(() => {});
  }, [location, shown, action]);

  return (
    <Routes location={shown}>
      <Route path="/" element={<HomePage />} />
      <Route path="/colleges" element={<CollegesPage key={shown.key} />} />
      <Route path="/colleges/:locationSlug" element={<CollegesPage key={shown.key} />} />
      <Route path="/college/:slug" element={<CollegeOverviewPage key={shown.pathname} />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

/** The whole site, without a router: main.tsx and entry-server.tsx each bring their own */
export function App() {
  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col">
      <Navbar />
      <div className="flex-1 w-full">
        <Pages />
      </div>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default App;

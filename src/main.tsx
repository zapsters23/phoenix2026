import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import './index.css';
import App from './App.tsx';
import { NOT_FOUND, headIsBuiltFor, pageMeta } from './lib/seo';

// Hosts may also serve a page at /about/ or /about.html. Every page has one address: /about
const { pathname, search, hash } = window.location;
const clean = pathname.replace(/(\/index)?\.html$/, '').replace(/\/+$/, '') || '/';
if (clean !== pathname) window.history.replaceState(window.history.state, '', clean + search + hash);

const start = () => {
  const root = document.getElementById('root')!;
  const app = (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );

  // The build writes the page name on the root. In development it is empty, and a host
  // may answer an unknown address with some other page; then the page is drawn from scratch.
  const built = root.dataset.page;
  const { path } = pageMeta(clean);
  // An unknown college has its own message, which the general 404 page does not hold.
  const sameText = path === clean || (path === NOT_FOUND && !/^\/college\/[^/]+$/i.test(clean));
  if (built === path && sameText) {
    headIsBuiltFor(path);
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
};

// The built script is async (see scripts/prerender.mjs), so it may run before the whole page is there
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

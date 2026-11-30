import React, { useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import CrmShell from './components/CrmShell.jsx';

// Tiny hash router – works on GitHub Pages without server rewrites.
// #/            → project landing page
// #/app/<view>  → CRM (dashboard | Leads | Customers | Orders | Invoices | Products | Tasks | ErrorLog)
function parseHash() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'app') return { page: 'app', view: decodeURIComponent(parts[1] || 'dashboard') };
  return { page: 'home', view: null };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { if (route.page === 'home') window.scrollTo(0, 0); }, [route.page]);

  return route.page === 'app' ? <CrmShell view={route.view} /> : <Landing />;
}

export const navigate = (path) => { window.location.hash = path; };

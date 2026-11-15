import { useCallback, useEffect, useState } from 'react';
import App from './App';
import AgenticEnginePage from './pages/AgenticEnginePage';

function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0] || '/';
  if (clean === '/agentic-engine.html') return '/agentic-engine';
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

export default function RootRouter({ initialPath }: { initialPath?: string }) {
  const [pathname, setPathname] = useState(() =>
    normalizePath(initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')),
  );

  const navigate = useCallback((target: string) => {
    if (typeof window === 'undefined') return;
    const [rawPath, hashPart] = target.split('#');
    const nextPath = normalizePath(rawPath || '/');
    const nextUrl = hashPart ? `${nextPath}#${hashPart}` : nextPath;

    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }

    setPathname(nextPath);

    if (hashPart) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(hashPart);
          if (el) el.scrollIntoView({ behavior: 'auto' });
          else window.scrollTo(0, 0);
        }, 40);
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.title =
      pathname === '/agentic-engine'
        ? 'Autonomous Agentic Engine & Cloud Video Pipeline — R_HMT OFC'
        : 'Rohmatulloh (RHMT / R_HMT OFC) — Portofolio Pelajar MA';
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (pathname === '/agentic-engine') {
    return <AgenticEnginePage onNavigate={navigate} />;
  }

  return <App onNavigate={navigate} />;
}

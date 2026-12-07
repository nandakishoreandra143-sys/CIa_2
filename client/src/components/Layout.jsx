import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Compass, PlusCircle, ShieldCheck } from 'lucide-react';
import { fetchModerationQueue } from '../api/locations.js';

export function Layout({ children }) {
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let active = true;
    const refreshPendingCount = () => {
      fetchModerationQueue()
        .then((data) => {
          if (active) {
            setPendingCount(data?.counts?.totalPending || 0);
          }
        })
        .catch(() => {
          // Non-blocking badge fetch
        });
    };

    refreshPendingCount();
    window.addEventListener('campusmap:moderation-updated', refreshPendingCount);
    return () => {
      active = false;
      window.removeEventListener('campusmap:moderation-updated', refreshPendingCount);
    };
  }, [location.pathname]);

  const navLinkClass = ({ isActive }) =>
    `inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-blue-700 text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg py-1 text-slate-950 hover:text-blue-700"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-xs">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-base font-bold tracking-tight sm:text-lg">
                CampusMap Notes
              </span>
              <span className="block text-xs font-medium text-slate-600">
                Accessible Campus Place Guide
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Directory
            </NavLink>
            <NavLink to="/add" className={navLinkClass}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Add Place
            </NavLink>
            <NavLink to="/review" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Moderation</span>
              {pendingCount > 0 && (
                <span
                  aria-label={`${pendingCount} pending review items`}
                  className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-900"
                >
                  {pendingCount}
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-slate-600 sm:flex-row sm:items-center sm:px-6">
          <p>
            <strong className="font-semibold text-slate-800">CampusMap Notes</strong> — Verified
            navigation notes &amp; step-free route details maintained by students and campus staff.
          </p>
          <p>WCAG 2.1 AA keyboard &amp; screen-reader friendly directory</p>
        </div>
      </footer>
    </div>
  );
}

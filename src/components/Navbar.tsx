import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, Mic, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, UI_COPY } from '../data/translations';
import type { Language } from '../types';

export function Navbar() {
  const { language, setLanguage } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[language].nav;

  const navLinks = [
    { to: '/', label: copy.home, end: true },
    { to: '/schemes', label: copy.schemes, end: false },
    { to: '/how-it-works', label: copy.howItWorks, end: false },
    { to: '/about', label: copy.about, end: false },
  ];

  const handleLangChange = (value: string) => {
    if (value === 'en' || value === 'te' || value === 'hi') {
      setLanguage(value as Language);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-mist-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 text-pine hover:opacity-90 transition-opacity"
          aria-label="VoiceSahay Home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white shadow-soft">
            <Mic className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight text-pine">
            Voice<span className="text-forest">Sahay</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-forest font-semibold' : 'text-pine-soft hover:text-forest'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <label className="relative flex items-center">
            <span className="sr-only">Select language</span>
            <Globe className="pointer-events-none absolute left-3 h-4 w-4 text-pine-muted" aria-hidden="true" />
            <select
              value={language}
              onChange={(e) => handleLangChange(e.target.value)}
              aria-label="Preferred language"
              className="h-10 rounded-lg border border-mist-border bg-white pl-9 pr-3 text-sm font-medium leading-none text-pine hover:border-forest/50 focus:border-forest cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <Link
            to="/talk"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-forest-dark"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>{copy.talkToAi}</span>
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/talk"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest px-3.5 text-sm font-semibold text-white"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.talkToAi}</span>
            <span className="sm:hidden">Talk</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-mist-border text-pine hover:bg-mist"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-mist-border bg-white px-4 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-base font-medium ${
                    isActive ? 'bg-forest-light text-forest font-semibold' : 'text-pine hover:bg-mist'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-mist-border pt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-pine-muted mb-2">
              Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    setMobileOpen(false);
                  }}
                  aria-pressed={language === opt.code}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium ${
                    language === opt.code
                      ? 'border-forest bg-forest text-white'
                      : 'border-mist-border bg-white text-pine hover:bg-mist'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

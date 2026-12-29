import { Link } from 'react-router-dom';
import { ExternalLink, Mic, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_PORTALS } from '../data/schemes';
import { UI_COPY } from '../data/translations';

export function Footer() {
  const { language } = useApp();

  return (
    <footer className="border-t border-mist-border bg-mist-soft">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 text-pine">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-white">
                <Mic className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Voice<span className="text-forest">Sahay</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-pine-muted">
              {UI_COPY[language].brandTagline}
            </p>
            <div className="mt-4 inline-flex items-start gap-2 rounded-lg border border-mist-border bg-white p-3 text-xs leading-relaxed text-pine-soft">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
              <span>
                AI-powered guidance assistant. Not an official government portal or representative.
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-pine">Support Categories</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-pine-muted">
              <li>
                <Link to="/senior-citizens" className="hover:text-forest transition-colors">
                  Senior Citizens
                </Link>
              </li>
              <li>
                <Link to="/women" className="hover:text-forest transition-colors">
                  Women
                </Link>
              </li>
              <li>
                <Link to="/children-with-disabilities" className="hover:text-forest transition-colors">
                  Children with Disabilities
                </Link>
              </li>
              <li>
                <Link to="/persons-with-disabilities" className="hover:text-forest transition-colors">
                  Persons with Disabilities
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-pine">Platform</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-pine-muted">
              <li>
                <Link to="/talk" className="hover:text-forest transition-colors">
                  Talk to VoiceSahay
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-forest transition-colors">
                  Explore Government Schemes
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-forest transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-forest transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-forest transition-colors">
                  Privacy &amp; Accessibility
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-pine">Verified Official Sources</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-pine-muted">
              {OFFICIAL_PORTALS.map((portal) => (
                <li key={portal.url}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
                  >
                    <span>{portal.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-mist-border pt-6 text-xs text-pine-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VoiceSahay. Built for accessible public welfare guidance.</p>
          <p>Always verify eligibility, amounts, and deadlines on official .gov.in / .nic.in portals.</p>
        </div>
      </div>
    </footer>
  );
}

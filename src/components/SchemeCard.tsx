import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Info,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { speakTextSmart } from '../services/voiceService';
import type { GovernmentScheme } from '../types';

interface SchemeCardProps {
  scheme: GovernmentScheme;
}

export function SchemeCard({ scheme }: SchemeCardProps) {
  const { language } = useApp();
  const [expanded, setExpanded] = useState(false);

  const name = scheme.name[language] || scheme.name.en;
  const description = scheme.shortDescription[language] || scheme.shortDescription.en;
  const benefits = scheme.benefits[language] || scheme.benefits.en;

  const handleReadAloud = () => {
    void speakTextSmart(`${name}. ${description}. Benefits: ${benefits}`, language);
  };

  return (
    <article className="flex flex-col rounded-2xl border border-mist-border bg-white p-6 transition-all duration-200 hover:border-forest/35 hover:shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
              scheme.level === 'central'
                ? 'bg-forest-light text-forest'
                : 'bg-mist text-pine'
            }`}
          >
            {scheme.level === 'central' ? 'Central Government' : `${scheme.states.join(', ')} State`}
          </span>
          <span className="text-xs text-pine-muted">Verified {scheme.lastVerified}</span>
        </div>

        <button
          type="button"
          onClick={handleReadAloud}
          aria-label={`Read aloud details for ${name}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-mist-border px-3 text-xs font-semibold text-pine transition-colors hover:border-forest hover:text-forest"
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Listen</span>
        </button>
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug text-pine">{name}</h3>
      <p className="mt-1 text-xs font-medium text-pine-muted">{scheme.department}</p>
      <p className="mt-3 text-sm leading-relaxed text-pine-soft">{description}</p>

      <div className="mt-4 rounded-xl bg-mist-soft p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-forest">Key Benefits</p>
        <p className="mt-1 text-sm leading-relaxed text-pine">{benefits}</p>
      </div>

      {expanded && (
        <div className="mt-5 space-y-5 border-t border-mist-border pt-5 text-sm">
          <div>
            <h4 className="mb-2 flex items-center gap-2 font-semibold text-pine">
              <CheckCircle2 className="h-4 w-4 text-forest" aria-hidden="true" />
              Eligibility Criteria
            </h4>
            <ul className="space-y-1.5 pl-6 list-disc text-pine-soft leading-relaxed">
              {scheme.eligibility.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-2 font-semibold text-pine">
              <FileText className="h-4 w-4 text-forest" aria-hidden="true" />
              Documents Required
            </h4>
            <ul className="space-y-1.5 pl-6 list-disc text-pine-soft leading-relaxed">
              {scheme.documentsRequired.map((doc, idx) => (
                <li key={idx}>{doc}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-2 font-semibold text-pine">How to Apply</h4>
            <ol className="space-y-1.5 pl-6 list-decimal text-pine-soft leading-relaxed">
              {scheme.applicationProcess.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-mist-border bg-white p-3.5 text-xs text-pine-muted">
            <p className="font-medium text-pine">Official Contact &amp; Help</p>
            <p className="mt-1">{scheme.contactInfo}</p>
            <p className="mt-2 flex items-start gap-1.5 text-pine-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
              <span>{scheme.verificationNote}</span>
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-mist-border pt-4">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-pine hover:text-forest transition-colors"
        >
          {expanded ? (
            <>
              Hide Details <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </>
          ) : (
            <>
              Eligibility &amp; Steps <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>

        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
        >
          <span>Official Portal</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

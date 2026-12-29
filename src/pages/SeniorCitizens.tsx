import { Link } from 'react-router-dom';
import { HeartHandshake, Mic, ShieldCheck } from 'lucide-react';
import { SchemeCard } from '../components/SchemeCard';
import { VERIFIED_SCHEMES } from '../data/schemes';

export function SeniorCitizens() {
  const schemes = VERIFIED_SCHEMES.filter((s) => s.categories.includes('senior-citizens'));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-mist-border bg-mist-soft p-8 sm:p-12">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-forest-light text-forest">
          <HeartHandshake className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
          Support for Senior Citizens
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-pine-muted">
          Discover old-age pension guidance, free health insurance coverage under Ayushman Vay Vandana (70+), assisted-living devices, and state social security pensions — explained simply by voice.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/talk?category=senior-citizens&q=My%20pension%20hasn%27t%20arrived%20yet."
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-dark transition-colors"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            Ask about Pension Delays
          </Link>
          <Link
            to="/talk?category=senior-citizens&q=Tell%20me%20about%20Ayushman%20Bharat%20for%20senior%20citizens%2070%20plus."
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-mist-border bg-white px-6 text-sm font-semibold text-pine hover:border-forest transition-colors"
          >
            Ask about Ayushman 70+
          </Link>
        </div>

        <div className="mt-6 flex items-start gap-2 text-xs text-pine-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <span>
            Suvidha Ai cannot view personal bank or pension payment status. Always verify live payment status on your state portal or at your local office.
          </span>
        </div>
      </div>

      <h2 className="mt-12 text-2xl font-bold tracking-tight text-pine">
        Verified Senior Citizen Schemes ({schemes.length})
      </h2>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}

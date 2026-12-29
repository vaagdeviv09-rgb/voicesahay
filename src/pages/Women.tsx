import { Link } from 'react-router-dom';
import { Mic, Users } from 'lucide-react';
import { SchemeCard } from '../components/SchemeCard';
import { VERIFIED_SCHEMES } from '../data/schemes';

export function Women() {
  const schemes = VERIFIED_SCHEMES.filter((s) => s.categories.includes('women'));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-mist-border bg-mist-soft p-8 sm:p-12">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-forest-light text-forest">
          <Users className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
          Welfare &amp; Empowerment for Women
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-pine-muted">
          Explore verified maternity benefits, widow pensions, clean cooking gas connections, girl-child savings, entrepreneurship loans, and state financial assistance programs.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/talk?category=women&q=I%20am%20a%20woman.%20Are%20there%20any%20government%20financial%20assistance%20schemes%20available%20to%20me%3F"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-dark transition-colors"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            Ask About Women’s Schemes
          </Link>
          <Link
            to="/talk?category=women&q=Tell%20me%20about%20maternity%20benefits%20under%20PMMVY."
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-mist-border bg-white px-6 text-sm font-semibold text-pine hover:border-forest transition-colors"
          >
            Ask about PMMVY
          </Link>
        </div>
      </div>

      <h2 className="mt-12 text-2xl font-bold tracking-tight text-pine">
        Verified Women’s Welfare Schemes ({schemes.length})
      </h2>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { SchemeCard } from '../components/SchemeCard';
import { AGE_GROUPS, INDIAN_STATES, VERIFIED_SCHEMES } from '../data/schemes';
import { fetchSchemes, filterSchemesLocal } from '../services/schemeService';
import type {
  AssistanceType,
  BeneficiaryCategory,
  GovernmentLevel,
  GovernmentScheme,
} from '../types';

const CATEGORY_OPTIONS: Array<{ value: BeneficiaryCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Citizens' },
  { value: 'senior-citizens', label: 'Senior Citizens' },
  { value: 'women', label: 'Women' },
  { value: 'children-with-disabilities', label: 'Children with Disabilities' },
  { value: 'persons-with-disabilities', label: 'Persons with Disabilities' },
];

const ASSISTANCE_OPTIONS: Array<{ value: AssistanceType | 'all'; label: string }> = [
  { value: 'all', label: 'All Types' },
  { value: 'pension', label: 'Pensions' },
  { value: 'healthcare', label: 'Healthcare & Insurance' },
  { value: 'financial-assistance', label: 'Financial Assistance' },
  { value: 'scholarship', label: 'Scholarships' },
  { value: 'assistive-devices', label: 'Assistive Devices' },
  { value: 'certification', label: 'Disability Certification (UDID)' },
  { value: 'savings', label: 'Savings Schemes' },
  { value: 'entrepreneurship', label: 'Business Loans' },
  { value: 'lpg-clean-energy', label: 'Clean Cooking (LPG)' },
];

export function Schemes() {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<string>('All India');
  const [category, setCategory] = useState<BeneficiaryCategory | 'all'>('all');
  const [level, setLevel] = useState<GovernmentLevel | 'all'>('all');
  const [assistanceType, setAssistanceType] = useState<AssistanceType | 'all'>('all');
  const [ageGroup, setAgeGroup] = useState<string>('All Ages');
  const [schemes, setSchemes] = useState<GovernmentScheme[]>(VERIFIED_SCHEMES);
  const [dataSource, setDataSource] = useState<'supabase' | 'api' | 'verified-local'>('verified-local');

  useEffect(() => {
    const criteria = { query, state, category, level, assistanceType, ageGroup };
    // Instant local update avoids transient stale result counts
    setSchemes(filterSchemesLocal(VERIFIED_SCHEMES, criteria));

    let active = true;
    fetchSchemes(criteria).then((result) => {
      if (active) {
        setSchemes(result.schemes);
        setDataSource(result.source);
      }
    });
    return () => {
      active = false;
    };
  }, [query, state, category, level, assistanceType, ageGroup]);

  const handleReset = () => {
    setQuery('');
    setState('All India');
    setCategory('all');
    setLevel('all');
    setAssistanceType('all');
    setAgeGroup('All Ages');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Verified Scheme Finder
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            Explore Government Welfare Schemes
          </h1>
          <p className="mt-3 text-base leading-relaxed text-pine-muted">
            Filter verified central and state schemes by state, age group, beneficiary category, or assistance needed — or simply speak your question aloud.
          </p>
        </div>

        <Link
          to="/talk"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          <span>Find by Voice Instead</span>
        </Link>
      </div>

      {/* Interactive Scheme Finder panel */}
      <section
        aria-label="Scheme finder filters"
        className="mt-9 rounded-2xl border border-mist-border bg-mist-soft p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-pine">
            <SlidersHorizontal className="h-4 w-4 text-forest" aria-hidden="true" />
            <span>Filter Schemes</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-pine-soft hover:text-forest"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filters
          </button>
        </div>

        {/* Search input */}
        <div className="relative mb-5">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-pine-muted"
            aria-hidden="true"
          />
          <label htmlFor="scheme-search" className="sr-only">
            Search government schemes
          </label>
          <input
            id="scheme-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by scheme name, keyword, or benefit (e.g., pension, UDID, maternity, Ayushman)..."
            className="h-12 w-full rounded-xl border border-mist-border bg-white pl-12 pr-4 text-sm text-pine focus:border-forest"
          />
        </div>

        {/* Category chips */}
        <div className="mb-5 flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategory(opt.value)}
              aria-pressed={category === opt.value}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                category === opt.value
                  ? 'border-forest bg-forest text-white'
                  : 'border-mist-border bg-white text-pine hover:border-forest'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Dropdown selectors */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-pine-soft">State</span>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="h-11 w-full rounded-xl border border-mist-border bg-white px-3 text-sm text-pine focus:border-forest"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-pine-soft">Age Group</span>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="h-11 w-full rounded-xl border border-mist-border bg-white px-3 text-sm text-pine focus:border-forest"
            >
              {AGE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-pine-soft">
              Assistance Type
            </span>
            <select
              value={assistanceType}
              onChange={(e) => setAssistanceType(e.target.value as AssistanceType | 'all')}
              className="h-11 w-full rounded-xl border border-mist-border bg-white px-3 text-sm text-pine focus:border-forest"
            >
              {ASSISTANCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-pine-soft">
              Government Level
            </span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as GovernmentLevel | 'all')}
              className="h-11 w-full rounded-xl border border-mist-border bg-white px-3 text-sm text-pine focus:border-forest"
            >
              <option value="all">Central &amp; State</option>
              <option value="central">Central Government Only</option>
              <option value="state">State Government Only</option>
            </select>
          </label>
        </div>
      </section>

      {/* Results meta */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-sm text-pine-muted">
        <p>
          Showing <strong className="text-pine">{schemes.length}</strong> verified{' '}
          {schemes.length === 1 ? 'scheme' : 'schemes'}
        </p>
        <p className="text-xs">
          Data source:{' '}
          <span className="font-medium text-pine">
            {dataSource === 'supabase'
              ? 'Supabase PostgreSQL'
              : dataSource === 'api'
              ? 'VoiceSahay API'
              : 'Embedded Verified Catalog'}
          </span>
        </p>
      </div>

      {/* Results grid */}
      {schemes.length > 0 ? (
        <div className="mt-5 grid items-start gap-6 md:grid-cols-2">
          {schemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-mist-border bg-mist-soft p-10 text-center">
          <p className="text-lg font-semibold text-pine">No exact matches found</p>
          <p className="mt-2 text-sm text-pine-muted">
            Try clearing one or more filters, or ask VoiceSahay directly to guide you.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-11 items-center rounded-lg border border-mist-border bg-white px-5 text-sm font-semibold text-pine hover:border-forest"
            >
              Show All Schemes
            </button>
            <Link
              to="/talk"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-white hover:bg-forest-dark"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              Ask VoiceSahay
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

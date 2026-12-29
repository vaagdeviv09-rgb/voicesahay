import { Link } from 'react-router-dom';
import { Accessibility, Baby, Mic } from 'lucide-react';
import { SchemeCard } from '../components/SchemeCard';
import { VERIFIED_SCHEMES } from '../data/schemes';

interface DisabilitySupportProps {
  focus: 'children' | 'adults';
}

export function DisabilitySupport({ focus }: DisabilitySupportProps) {
  const isChildren = focus === 'children';
  const categoryKey = isChildren ? 'children-with-disabilities' : 'persons-with-disabilities';
  const schemes = VERIFIED_SCHEMES.filter((s) => s.categories.includes(categoryKey));

  const Icon = isChildren ? Baby : Accessibility;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-mist-border bg-mist-soft p-8 sm:p-12">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-forest-light text-forest">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
          {isChildren
            ? 'Support for Children with Disabilities'
            : 'Support for Persons with Disabilities'}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-pine-muted">
          {isChildren
            ? 'Guidance for parents and guardians on UDID certification, Pre-Matric and Post-Matric scholarships, assistive devices under ADIP, and Niramaya health insurance.'
            : 'Discover disability pensions, UDID national certification, assistive appliances, healthcare coverage, higher education scholarships, and state support programs.'}
        </p>

        {/* Quick switch between Children and Adults */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/children-with-disabilities"
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
              isChildren
                ? 'border-forest bg-forest text-white'
                : 'border-mist-border bg-white text-pine hover:border-forest'
            }`}
          >
            Children with Disabilities
          </Link>
          <Link
            to="/persons-with-disabilities"
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
              !isChildren
                ? 'border-forest bg-forest text-white'
                : 'border-mist-border bg-white text-pine hover:border-forest'
            }`}
          >
            Persons with Disabilities
          </Link>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to={
              isChildren
                ? '/talk?category=children-with-disabilities&q=My%20child%20has%20a%20disability.%20What%20government%20assistance%20can%20we%20receive%3F'
                : '/talk?category=persons-with-disabilities&q=What%20disability%20pension%20and%20UDID%20benefits%20are%20available%3F'
            }
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-dark transition-colors"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            {isChildren ? 'Ask About Child Disability Support' : 'Ask About Disability Benefits'}
          </Link>
        </div>
      </div>

      <h2 className="mt-12 text-2xl font-bold tracking-tight text-pine">
        {isChildren
          ? `Scholarships, Certification & Care (${schemes.length})`
          : `Pensions, Certification & Devices (${schemes.length})`}
      </h2>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}

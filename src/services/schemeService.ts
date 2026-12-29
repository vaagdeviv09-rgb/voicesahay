import { VERIFIED_SCHEMES } from '../data/schemes';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { GovernmentScheme, SchemeFinderCriteria } from '../types';

export function filterSchemesLocal(
  schemes: GovernmentScheme[],
  criteria: Partial<SchemeFinderCriteria>
): GovernmentScheme[] {
  const query = (criteria.query ?? '').trim().toLowerCase();
  const state = criteria.state && criteria.state !== 'All India' ? criteria.state : '';
  const category = criteria.category && criteria.category !== 'all' ? criteria.category : '';
  const level = criteria.level && criteria.level !== 'all' ? criteria.level : '';
  const assistance =
    criteria.assistanceType && criteria.assistanceType !== 'all' ? criteria.assistanceType : '';
  const ageGroup = criteria.ageGroup && criteria.ageGroup !== 'All Ages' ? criteria.ageGroup : '';

  return schemes.filter((scheme) => {
    if (category && !scheme.categories.includes(category)) return false;
    if (level && scheme.level !== level) return false;
    if (assistance && !scheme.assistanceTypes.includes(assistance)) return false;
    if (
      state &&
      !scheme.states.includes('All India') &&
      !scheme.states.some((s) => s.toLowerCase() === state.toLowerCase())
    ) {
      return false;
    }
    if (
      ageGroup &&
      !scheme.ageGroups.includes('All Ages') &&
      !scheme.ageGroups.includes(ageGroup)
    ) {
      return false;
    }

    if (query) {
      const haystack = [
        scheme.code,
        scheme.name.en,
        scheme.name.te,
        scheme.name.hi,
        scheme.shortDescription.en,
        scheme.shortDescription.te,
        scheme.shortDescription.hi,
        scheme.department,
        scheme.states.join(' '),
        scheme.keywords.join(' '),
        scheme.benefits.en,
      ]
        .join(' ')
        .toLowerCase();

      const terms = query.split(/\s+/).filter(Boolean);
      const matchesAll = terms.every((term) => haystack.includes(term));
      if (!matchesAll) return false;
    }

    return true;
  });
}

export async function fetchSchemes(
  criteria: Partial<SchemeFinderCriteria> = {}
): Promise<{ schemes: GovernmentScheme[]; source: 'supabase' | 'api' | 'verified-local' }> {
  // 1. Try Supabase if configured on the client
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('schemes').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map((row) => ({
          id: row.id as string,
          code: row.code as string,
          name: row.name as GovernmentScheme['name'],
          shortDescription: row.short_description as GovernmentScheme['shortDescription'],
          department: row.department as string,
          level: row.level as GovernmentScheme['level'],
          states: (row.states as string[]) ?? ['All India'],
          categories: (row.categories as GovernmentScheme['categories']) ?? [],
          assistanceTypes: (row.assistance_types as GovernmentScheme['assistanceTypes']) ?? [],
          ageGroups: (row.age_groups as string[]) ?? ['All Ages'],
          eligibility: (row.eligibility as string[]) ?? [],
          benefits: row.benefits as GovernmentScheme['benefits'],
          documentsRequired: (row.documents_required as string[]) ?? [],
          applicationProcess: (row.application_process as string[]) ?? [],
          officialUrl: row.official_url as string,
          secondaryUrl: (row.secondary_url as string | undefined) ?? undefined,
          contactInfo: row.contact_info as string,
          lastVerified: row.last_verified as string,
          verificationNote: row.verification_note as string,
          keywords: (row.keywords as string[]) ?? [],
        }));
        return { schemes: filterSchemesLocal(mapped, criteria), source: 'supabase' };
      }
    } catch {
      // Gracefully fall through to API / verified local catalog
    }
  }

  // 2. Try backend API (/api/schemes)
  try {
    const params = new URLSearchParams();
    if (criteria.query) params.set('q', criteria.query);
    if (criteria.state && criteria.state !== 'All India') params.set('state', criteria.state);
    if (criteria.category && criteria.category !== 'all') params.set('category', criteria.category);
    if (criteria.level && criteria.level !== 'all') params.set('level', criteria.level);
    if (criteria.assistanceType && criteria.assistanceType !== 'all') {
      params.set('assistance', criteria.assistanceType);
    }
    if (criteria.ageGroup && criteria.ageGroup !== 'All Ages') params.set('ageGroup', criteria.ageGroup);

    const res = await fetch(`/api/schemes?${params.toString()}`);
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const payload = (await res.json()) as { schemes?: GovernmentScheme[] };
      if (Array.isArray(payload.schemes)) {
        return { schemes: payload.schemes, source: 'api' };
      }
    }
  } catch {
    // Gracefully fall back to embedded verified dataset
  }

  // 3. Verified embedded catalog fallback
  return { schemes: filterSchemesLocal(VERIFIED_SCHEMES, criteria), source: 'verified-local' };
}

export function getSchemeById(id: string): GovernmentScheme | undefined {
  return VERIFIED_SCHEMES.find((scheme) => scheme.id === id);
}

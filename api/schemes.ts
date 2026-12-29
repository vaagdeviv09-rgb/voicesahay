import { VERIFIED_SCHEMES } from '../src/data/schemes.ts';
import type { AssistanceType, BeneficiaryCategory, GovernmentLevel } from '../src/types/index.ts';

interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function asSingle(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed. Use GET.' });
    return;
  }

  const q = asSingle(req.query?.q).trim().toLowerCase();
  const state = asSingle(req.query?.state).trim();
  const category = asSingle(req.query?.category).trim() as BeneficiaryCategory | '';
  const level = asSingle(req.query?.level).trim() as GovernmentLevel | '';
  const assistance = asSingle(req.query?.assistance).trim() as AssistanceType | '';
  const ageGroup = asSingle(req.query?.ageGroup).trim();

  const schemes = VERIFIED_SCHEMES.filter((scheme) => {
    if (category && !scheme.categories.includes(category)) return false;
    if (level && scheme.level !== level) return false;
    if (assistance && !scheme.assistanceTypes.includes(assistance)) return false;
    if (
      state &&
      state !== 'All India' &&
      !scheme.states.includes('All India') &&
      !scheme.states.some((s) => s.toLowerCase() === state.toLowerCase())
    ) {
      return false;
    }
    if (
      ageGroup &&
      ageGroup !== 'All Ages' &&
      !scheme.ageGroups.includes('All Ages') &&
      !scheme.ageGroups.includes(ageGroup)
    ) {
      return false;
    }
    if (q) {
      const text = [
        scheme.code,
        scheme.name.en,
        scheme.name.te,
        scheme.name.hi,
        scheme.shortDescription.en,
        scheme.department,
        scheme.keywords.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((token) => text.includes(token));
    }
    return true;
  });

  res.status(200).json({
    schemes,
    total: schemes.length,
    source: 'verified-catalog',
    lastVerified: '2026-12-30',
  });
}

import { useSearchParams } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { VoiceAssistant } from '../components/VoiceAssistant';
import type { BeneficiaryCategory } from '../types';

const VALID_CATEGORIES: BeneficiaryCategory[] = [
  'senior-citizens',
  'women',
  'children-with-disabilities',
  'persons-with-disabilities',
];

export function VoiceAssistantPage() {
  const [params] = useSearchParams();
  const catParam = params.get('category') as BeneficiaryCategory | null;
  const promptParam = params.get('q') ?? undefined;
  const initialCategory =
    catParam && VALID_CATEGORIES.includes(catParam) ? catParam : undefined;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-mist-soft/70 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-forest-light px-3.5 py-1 text-xs font-semibold text-forest">
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Talk to VoiceSahay</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            Your voice-first government guide
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-base text-pine-muted">
            Speak naturally in English, Telugu, or Hindi. Ask follow-up questions or interrupt anytime.
          </p>
        </div>

        <VoiceAssistant initialCategory={initialCategory} initialPrompt={promptParam} />
      </div>
    </div>
  );
}

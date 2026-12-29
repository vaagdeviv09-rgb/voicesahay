import { VERIFIED_SCHEMES } from '../src/data/schemes.ts';

interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(_req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasSarvam = Boolean(process.env.SARVAM_API_KEY);
  const hasSupabase = Boolean(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  );

  res.status(200).json({
    status: 'ok',
    aiMode: hasGroq || hasGemini || hasOpenAI ? 'live-ai' : 'demo',
    aiProvider: hasGroq
      ? 'Groq + Verified RAG'
      : hasGemini
      ? 'Google Gemini + Verified RAG'
      : hasOpenAI
      ? 'OpenAI + Verified RAG'
      : 'Suvidha Ai Verified RAG Demo Mode',
    sarvamConfigured: hasSarvam,
    ttsProvider: hasSarvam ? 'Sarvam AI Bulbul (Indian Voices)' : 'Browser Speech Synthesis',
    supabaseConfigured: hasSupabase,
    schemesCount: VERIFIED_SCHEMES.length,
    lastUpdated: '2026-12-30',
  });
}

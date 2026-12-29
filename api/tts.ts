import type { Language } from '../src/types/index.ts';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const LANG_CODE_MAP: Record<Language, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

function parseBody(body: unknown): { text?: string; language?: string } {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as { text?: string; language?: string };
    } catch {
      return {};
    }
  }
  if (body && typeof body === 'object') {
    return body as { text?: string; language?: string };
  }
  return {};
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'SARVAM_API_KEY is not configured.',
      fallback: true,
    });
    return;
  }

  const parsed = parseBody(req.body);
  const rawText = typeof parsed.text === 'string' ? parsed.text.trim() : '';
  if (!rawText) {
    res.status(400).json({ error: 'Text is required for speech synthesis.' });
    return;
  }

  const language: Language =
    parsed.language === 'te' || parsed.language === 'hi' ? parsed.language : 'en';
  const languageCode = LANG_CODE_MAP[language];

  // Clean URLs & stay within Sarvam TTS limit (2500 chars)
  const spokenText = rawText
    .replace(/https?:\/\/[^\s)]+/g, 'the official government portal shown on screen')
    .replace(/[*#_`]+/g, '')
    .slice(0, 2200);

  const model = process.env.SARVAM_TTS_MODEL || 'bulbul:v3';
  const payload: Record<string, unknown> = {
    text: spokenText,
    language_code: languageCode,
    model,
    pace: 0.96,
    speech_sample_rate: 22050,
    output_audio_codec: 'wav',
  };

  if (process.env.SARVAM_TTS_SPEAKER) {
    payload.speaker = process.env.SARVAM_TTS_SPEAKER;
  }

  try {
    const response = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      res.status(response.status).json({
        error: `Sarvam TTS error (${response.status}): ${errText.slice(0, 200)}`,
        fallback: true,
      });
      return;
    }

    const data = (await response.json()) as { audios?: string[] };
    const audioBase64 = data.audios?.[0];
    if (!audioBase64) {
      res.status(502).json({
        error: 'Sarvam TTS returned empty audio.',
        fallback: true,
      });
      return;
    }

    res.status(200).json({
      audioBase64,
      mimeType: 'audio/wav',
      languageCode,
      provider: 'Sarvam AI Bulbul',
      model,
    });
  } catch {
    res.status(502).json({
      error: 'Could not reach Sarvam AI TTS endpoint.',
      fallback: true,
    });
  }
}

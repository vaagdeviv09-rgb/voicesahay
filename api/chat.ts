import { generateContextualDemoReply, retrieveRelevantSchemes } from '../src/services/localRagEngine.ts';
import type { ChatRequest, ChatResponse, Language } from '../src/types/index.ts';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function parseBody(body: unknown): Partial<ChatRequest> {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as Partial<ChatRequest>;
    } catch {
      return {};
    }
  }
  if (body && typeof body === 'object') {
    return body as Partial<ChatRequest>;
  }
  return {};
}

function buildSystemPrompt(language: Language, ragContext: string): string {
  const langName = language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English';
  return [
    `You are Suvidha Ai, a calm, empathetic, voice-first AI guide helping Indian citizens (senior citizens, women, parents/guardians of children with disabilities, and persons with disabilities) understand verified government welfare schemes.`,
    `Respond in simple, conversational ${langName} suitable for being read aloud over a voice call (keep answers concise: 2–5 short sentences). Do not use markdown formatting such as **bold**, asterisks, bullet symbols, or headings — write plain natural sentences.`,
    `STRICT RULES:`,
    `1. Clearly remember you are an AI guide, never an official government representative.`,
    `2. NEVER ask for OTPs, passwords, bank PINs, CVVs, or Aadhaar authentication credentials.`,
    `3. NEVER claim to know an individual's live pension/application payment status.`,
    `4. NEVER fabricate scheme names, benefit amounts, eligibility rules, deadlines, or URLs. Use ONLY the verified scheme facts provided below. If unsure, tell the user to verify on myscheme.gov.in, india.gov.in, or the official portal.`,
    `5. Ask at most ONE simple follow-up question at a time.`,
    ``,
    `VERIFIED GOVERNMENT SCHEME CONTEXT:`,
    ragContext || 'No specific schemes matched yet. Ask the user who needs assistance or which state they live in.',
  ].join('\n');
}

async function callGemini(apiKey: string, req: ChatRequest, ragContext: string): Promise<string | null> {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const contents = [
    ...req.history.slice(-8).map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.text }],
    })),
    { role: 'user', parts: [{ text: req.message }] },
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: buildSystemPrompt(req.language, ragContext) }] },
      contents,
      generationConfig: { temperature: 0.3, maxOutputTokens: 350 },
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
}

async function callGroq(apiKey: string, req: ChatRequest, ragContext: string): Promise<string | null> {
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 600,
      messages: [
        { role: 'system', content: buildSystemPrompt(req.language, ragContext) },
        ...req.history.slice(-8).map((item) => ({
          role: item.role === 'assistant' ? 'assistant' : 'user',
          content: item.text,
        })),
        { role: 'user', content: req.message },
      ],
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

async function callOpenAI(apiKey: string, req: ChatRequest, ragContext: string): Promise<string | null> {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 350,
      messages: [
        { role: 'system', content: buildSystemPrompt(req.language, ragContext) },
        ...req.history.slice(-8).map((item) => ({
          role: item.role === 'assistant' ? 'assistant' : 'user',
          content: item.text,
        })),
        { role: 'user', content: req.message },
      ],
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const parsed = parseBody(req.body);
  const message = typeof parsed.message === 'string' ? parsed.message.trim() : '';
  if (!message) {
    res.status(400).json({ error: 'Message text is required.' });
    return;
  }

  const language: Language =
    parsed.language === 'te' || parsed.language === 'hi' ? parsed.language : 'en';

  const chatRequest: ChatRequest = {
    message,
    language,
    history: Array.isArray(parsed.history) ? parsed.history.slice(-10) : [],
    context: parsed.context,
  };

  // RAG retrieval against verified schemes
  const matched = retrieveRelevantSchemes(
    message,
    chatRequest.context?.state,
    chatRequest.context?.category,
    4
  );

  const ragContext = matched
    .map(
      (s) =>
        `- ${s.name.en} (${s.level.toUpperCase()}): ${s.benefits.en} | Eligibility: ${s.eligibility.join(' ')} | Official URL: ${s.officialUrl}`
    )
    .join('\n');

  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  try {
    let liveReply: string | null = null;
    let provider = '';

    if (groqKey) {
      liveReply = await callGroq(groqKey, chatRequest, ragContext);
      provider = 'Groq + Verified RAG';
    } else if (geminiKey) {
      liveReply = await callGemini(geminiKey, chatRequest, ragContext);
      provider = 'Gemini + Verified RAG';
    } else if (openAiKey) {
      liveReply = await callOpenAI(openAiKey, chatRequest, ragContext);
      provider = 'OpenAI + Verified RAG';
    }

    if (liveReply) {
      const responsePayload: ChatResponse = {
        reply: liveReply,
        language,
        mode: 'live-ai',
        provider,
        recommendedSchemes: matched.map((s) => ({
          id: s.id,
          name: s.name[language] || s.name.en,
          level: s.level,
          officialUrl: s.officialUrl,
          summary: s.shortDescription[language] || s.shortDescription.en,
        })),
        followUpSuggestions: [],
      };
      res.status(200).json(responsePayload);
      return;
    }
  } catch {
    // Fall back safely to demo RAG mode
  }

  const demoPayload = generateContextualDemoReply(chatRequest);
  res.status(200).json(demoPayload);
}

import { generateContextualDemoReply } from './localRagEngine';
import type { ChatRequest, ChatResponse, HealthStatus } from '../types';

export async function sendAssistantMessage(request: ChatRequest): Promise<ChatResponse> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
      const data = (await response.json()) as ChatResponse;
      if (data && typeof data.reply === 'string') {
        return data;
      }
    }
  } catch {
    // Gracefully use local verified RAG demo engine when running without backend API server
  }

  return generateContextualDemoReply(request);
}

export async function fetchHealthStatus(): Promise<HealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as HealthStatus;
    }
  } catch {
    // Ignore when static preview is running standalone
  }

  return {
    status: 'ok',
    aiMode: 'demo',
    aiProvider: 'Local Verified RAG Demo Mode',
    sarvamConfigured: false,
    ttsProvider: 'Browser Speech Synthesis',
    supabaseConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
    schemesCount: 18,
    lastUpdated: '2026-12-30',
  };
}

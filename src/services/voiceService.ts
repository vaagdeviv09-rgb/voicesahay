import { LANGUAGE_OPTIONS } from '../data/translations';
import type { Language } from '../types';

// Minimal TypeScript declarations for Web Speech API across browsers
interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

export interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export function getBcp47Locale(language: Language): string {
  return LANGUAGE_OPTIONS.find((opt) => opt.code === language)?.bcp47 ?? 'en-IN';
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window;
}

export function createSpeechRecognition(language: Language): SpeechRecognitionInstance | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const Constructor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Constructor) return null;

  const recognition = new Constructor();
  recognition.lang = getBcp47Locale(language);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  return recognition;
}

export async function requestMicrophoneStream(): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone access is not supported in this browser.');
  }
  return navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
}

function pickBestVoice(language: Language): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const target = getBcp47Locale(language).toLowerCase();
  const langPrefix = language.toLowerCase();

  return (
    voices.find((v) => v.lang.toLowerCase() === target) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${langPrefix}-`)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
    (language === 'en' ? voices.find((v) => v.lang.toLowerCase().startsWith('en')) : null) ||
    null
  );
}

let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeSpeechToken = 0;

export function stopSpeaking(): void {
  activeSpeechToken += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export async function speakTextSmart(
  text: string,
  language: Language,
  options: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  } = {}
): Promise<{ supported: boolean; usedFallbackVoice: boolean; provider: 'sarvam' | 'browser' }> {
  stopSpeaking();
  const token = activeSpeechToken;

  // 1. Try Sarvam AI Bulbul TTS via backend /api/tts for natural Indian voices
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language }),
    });

    if (token !== activeSpeechToken) {
      return { supported: true, usedFallbackVoice: false, provider: 'sarvam' };
    }

    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        activeAudio = audio;
        activeAudioUrl = url;

        audio.onplay = () => {
          if (token === activeSpeechToken) options.onStart?.();
        };
        audio.onended = () => {
          if (token === activeSpeechToken) {
            stopSpeaking();
            options.onEnd?.();
          }
        };
        audio.onerror = () => {
          if (token === activeSpeechToken) {
            stopSpeaking();
            options.onError?.();
          }
        };

        await audio.play();
        return { supported: true, usedFallbackVoice: false, provider: 'sarvam' };
      }
    }
  } catch {
    // Gracefully fall back to browser speech synthesis
  }

  if (token !== activeSpeechToken) {
    return { supported: true, usedFallbackVoice: false, provider: 'browser' };
  }

  const fallback = speakText(text, language, options);
  return { ...fallback, provider: 'browser' };
}

export function speakText(
  text: string,
  language: Language,
  options: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  } = {}
): { supported: boolean; usedFallbackVoice: boolean } {
  if (!isSpeechSynthesisSupported()) {
    options.onEnd?.();
    return { supported: false, usedFallbackVoice: false };
  }

  window.speechSynthesis.cancel();

  // Strip raw URLs for smoother spoken telephone-like reading
  const spokenText = text.replace(/https?:\/\/[^\s)]+/g, 'the official government portal shown on screen');
  const utterance = new SpeechSynthesisUtterance(spokenText);
  const voice = pickBestVoice(language);
  const usedFallbackVoice = !voice && language !== 'en';

  utterance.lang = getBcp47Locale(language);
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = options.rate ?? 0.95;
  utterance.pitch = 1;

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

  window.speechSynthesis.speak(utterance);
  return { supported: true, usedFallbackVoice };
}

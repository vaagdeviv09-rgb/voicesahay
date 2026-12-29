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

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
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

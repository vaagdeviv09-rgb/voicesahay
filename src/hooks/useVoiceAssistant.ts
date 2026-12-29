import { useCallback, useEffect, useRef, useState } from 'react';
import { sendAssistantMessage } from '../services/aiService';
import {
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  requestMicrophoneStream,
  speakText,
  stopSpeaking,
  type SpeechRecognitionInstance,
} from '../services/voiceService';
import type { BeneficiaryCategory, ConversationMessage, Language, VoiceStatus } from '../types';

interface UseVoiceAssistantOptions {
  language: Language;
  initialCategory?: BeneficiaryCategory;
  initialState?: string;
}

export function useVoiceAssistant({
  language,
  initialCategory,
  initialState,
}: UseVoiceAssistantOptions) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [processingStage, setProcessingStage] = useState<'understanding' | 'preparing'>('understanding');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [aiMode, setAiMode] = useState<'live-ai' | 'demo'>('demo');
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [saveHistory, setSaveHistory] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const activeSessionRef = useRef(false);
  const isMutedRef = useRef(false);
  const statusRef = useRef<VoiceStatus>('idle');
  const languageRef = useRef<Language>(language);
  const contextRef = useRef<{ state?: string; category?: BeneficiaryCategory }>({
    state: initialState,
    category: initialCategory,
  });
  const messagesRef = useRef<ConversationMessage[]>([]);

  isMutedRef.current = isMuted;
  statusRef.current = status;
  languageRef.current = language;
  messagesRef.current = messages;

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
  }, []);

  const startAudioMeter = useCallback(async () => {
    try {
      const stream = await requestMicrophoneStream();
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!activeSessionRef.current || statusRef.current !== 'listening' || isMutedRef.current) {
          setAudioLevel(0);
        } else {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
          setAudioLevel(Math.min(1, avg / 95));
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // If meter fails while recognition works, continue silently
    }
  }, []);

  const appendMessage = useCallback(
    (msg: ConversationMessage) => {
      setMessages((prev) => {
        const next = [...prev, msg];
        if (saveHistory) {
          try {
            localStorage.setItem('voicesahay.history', JSON.stringify(next.slice(-30)));
          } catch {
            // Ignore
          }
        }
        return next;
      });
    },
    [saveHistory]
  );

  // Forward ref to allow continuous listen loop after AI finishes speaking
  const listenRef = useRef<() => void>(() => undefined);

  const processUserQuery = useCallback(
    async (text: string, continueVoice = true) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      stopRecognition();
      stopSpeaking();
      setInterimTranscript('');
      setErrorMessage(null);
      setStatus('processing');
      setProcessingStage('understanding');

      const userMsg: ConversationMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
        language: languageRef.current,
        timestamp: new Date().toISOString(),
      };
      appendMessage(userMsg);

      const stageTimer = window.setTimeout(() => {
        setProcessingStage('preparing');
      }, 450);

      try {
        const response = await sendAssistantMessage({
          message: trimmed,
          language: languageRef.current,
          history: messagesRef.current.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          context: contextRef.current,
        });

        window.clearTimeout(stageTimer);
        setAiMode(response.mode);

        if (response.detectedContext) {
          contextRef.current = {
            state: response.detectedContext.state ?? contextRef.current.state,
            category: response.detectedContext.category ?? contextRef.current.category,
          };
        }

        const assistantMsg: ConversationMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          language: response.language,
          timestamp: new Date().toISOString(),
          recommendedSchemes: response.recommendedSchemes,
          mode: response.mode,
          followUpSuggestions: response.followUpSuggestions,
          safetyNotice: response.safetyNotice,
        };
        appendMessage(assistantMsg);

        if (isMutedRef.current) {
          if (continueVoice && activeSessionRef.current) {
            listenRef.current();
          } else {
            setStatus('idle');
          }
          return;
        }

        setStatus('speaking');
        const speakResult = speakText(response.reply, languageRef.current, {
          onEnd: () => {
            if (continueVoice && activeSessionRef.current && !isMutedRef.current) {
              window.setTimeout(() => {
                if (activeSessionRef.current) listenRef.current();
              }, 260);
            } else if (!activeSessionRef.current) {
              setStatus('ended');
            } else {
              setStatus('idle');
            }
          },
          onError: () => {
            setStatus(activeSessionRef.current ? 'idle' : 'ended');
          },
        });

        if (!speakResult.supported) {
          setVoiceWarning('Spoken audio is not supported in this browser; the answer is shown below.');
        } else if (speakResult.usedFallbackVoice) {
          setVoiceWarning(
            languageRef.current === 'te'
              ? 'Your device has no Telugu speech voice installed. Text answer is displayed in Telugu.'
              : 'Your device has no Hindi speech voice installed. Text answer is displayed in Hindi.'
          );
        } else {
          setVoiceWarning(null);
        }
      } catch {
        window.clearTimeout(stageTimer);
        setStatus('error');
        setErrorMessage('Could not reach the guidance service. Please try asking again.');
      }
    },
    [appendMessage, stopRecognition]
  );

  const startListeningLoop = useCallback(() => {
    if (!activeSessionRef.current || isMutedRef.current) return;
    setErrorMessage(null);
    setInterimTranscript('');

    if (!isSpeechRecognitionSupported()) {
      setStatus('error');
      setErrorMessage(
        'Voice input requires a browser with Web Speech support (such as Google Chrome or Microsoft Edge). You can still type your question below.'
      );
      return;
    }

    stopRecognition();
    const recognition = createSpeechRecognition(languageRef.current);
    if (!recognition) return;

    recognitionRef.current = recognition;
    let finalText = '';

    recognition.onstart = () => {
      setStatus('listening');
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalText += ` ${piece}`;
        } else {
          interim += piece;
        }
      }
      setInterimTranscript((finalText + ' ' + interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'aborted') return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        activeSessionRef.current = false;
        stopAudioMeter();
        setStatus('error');
        setErrorMessage(
          'Microphone permission was denied. Please allow microphone access in your browser settings, or type your question below.'
        );
        return;
      }
      if (event.error === 'no-speech') {
        if (activeSessionRef.current && !isMutedRef.current) {
          setStatus('idle');
        }
        return;
      }
      setStatus('error');
      setErrorMessage('Could not hear clearly. Tap the microphone button to try again.');
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      const cleaned = finalText.trim();
      if (cleaned) {
        void processUserQuery(cleaned, activeSessionRef.current);
      } else if (statusRef.current === 'listening') {
        setStatus('idle');
      }
    };

    try {
      recognition.start();
    } catch {
      setStatus('idle');
    }
  }, [processUserQuery, stopAudioMeter, stopRecognition]);

  listenRef.current = startListeningLoop;

  const startConversation = useCallback(async () => {
    setErrorMessage(null);
    setVoiceWarning(null);

    // If AI is speaking, interrupt immediately and listen!
    if (statusRef.current === 'speaking') {
      stopSpeaking();
      activeSessionRef.current = true;
      setIsMuted(false);
      startListeningLoop();
      return;
    }

    // If currently listening, stop listening
    if (statusRef.current === 'listening') {
      stopRecognition();
      setStatus('idle');
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setStatus('error');
      setErrorMessage(
        'Voice recognition is not supported in this browser. Please try Chrome/Edge, or use the accessible text input below.'
      );
      return;
    }

    setStatus('requesting-permission');
    try {
      if (!streamRef.current) {
        await startAudioMeter();
      }
      activeSessionRef.current = true;
      setIsMuted(false);
      startListeningLoop();
    } catch {
      setStatus('error');
      setErrorMessage(
        'Microphone access is needed for live voice conversations. You can enable it in your browser bar or type below.'
      );
    }
  }, [startAudioMeter, startListeningLoop, stopRecognition]);

  const endConversation = useCallback(() => {
    activeSessionRef.current = false;
    stopRecognition();
    stopSpeaking();
    stopAudioMeter();
    setInterimTranscript('');
    setStatus('ended');
  }, [stopAudioMeter, stopRecognition]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stopRecognition();
        stopSpeaking();
        if (activeSessionRef.current) setStatus('idle');
      } else if (activeSessionRef.current) {
        startListeningLoop();
      }
      return next;
    });
  }, [startListeningLoop, stopRecognition]);

  const repeatLastAnswer = useCallback(() => {
    const lastAssistant = [...messagesRef.current].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant || !isSpeechSynthesisSupported()) return;

    stopRecognition();
    setStatus('speaking');
    speakText(lastAssistant.text, lastAssistant.language, {
      onEnd: () => {
        if (activeSessionRef.current && !isMutedRef.current) {
          startListeningLoop();
        } else {
          setStatus('idle');
        }
      },
      onError: () => setStatus('idle'),
    });
  }, [startListeningLoop, stopRecognition]);

  const askTextQuestion = useCallback(
    async (text: string) => {
      await processUserQuery(text, activeSessionRef.current);
    },
    [processUserQuery]
  );

  const clearConversation = useCallback(() => {
    endConversation();
    setMessages([]);
    contextRef.current = { state: initialState, category: initialCategory };
    setStatus('idle');
    setErrorMessage(null);
    setVoiceWarning(null);
    try {
      localStorage.removeItem('voicesahay.history');
    } catch {
      // Ignore
    }
  }, [endConversation, initialCategory, initialState]);

  useEffect(() => {
    return () => {
      activeSessionRef.current = false;
      stopRecognition();
      stopSpeaking();
      stopAudioMeter();
    };
  }, [stopAudioMeter, stopRecognition]);

  // Preload browser speech voices
  useEffect(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // Optional opt-in history restore
  useEffect(() => {
    if (saveHistory) {
      try {
        const stored = localStorage.getItem('voicesahay.history');
        if (stored && messagesRef.current.length === 0) {
          const parsed = JSON.parse(stored) as ConversationMessage[];
          if (Array.isArray(parsed)) setMessages(parsed);
        }
      } catch {
        // Ignore
      }
    }
  }, [saveHistory]);

  return {
    status,
    processingStage,
    interimTranscript,
    messages,
    isMuted,
    errorMessage,
    voiceWarning,
    audioLevel,
    aiMode,
    saveHistory,
    setSaveHistory,
    startConversation,
    endConversation,
    toggleMute,
    repeatLastAnswer,
    askTextQuestion,
    clearConversation,
    speechSupported: isSpeechRecognitionSupported(),
    ttsSupported: isSpeechSynthesisSupported(),
  };
}

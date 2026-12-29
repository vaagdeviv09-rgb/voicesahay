import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Keyboard,
  MessageSquareText,
  MicOff,
  PhoneOff,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, UI_COPY } from '../data/translations';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import type { BeneficiaryCategory, Language } from '../types';
import { MicrophoneButton } from './MicrophoneButton';
import { SoundWave } from './SoundWave';

interface VoiceAssistantProps {
  initialCategory?: BeneficiaryCategory;
  initialPrompt?: string;
}

export function VoiceAssistant({ initialCategory, initialPrompt }: VoiceAssistantProps) {
  const { language, setLanguage } = useApp();
  const copy = UI_COPY[language].voice;
  const {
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
  } = useVoiceAssistant({ language, initialCategory });

  const [showTranscript, setShowTranscript] = useState(true);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textDraft, setTextDraft] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const sentInitialPrompt = useRef(false);

  useEffect(() => {
    if (initialPrompt && !sentInitialPrompt.current) {
      sentInitialPrompt.current = true;
      void askTextQuestion(initialPrompt);
    }
  }, [initialPrompt, askTextQuestion]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, interimTranscript]);

  const statusLabel = (() => {
    switch (status) {
      case 'requesting-permission':
        return copy.requestingMic;
      case 'listening':
        return copy.listening;
      case 'processing':
        return processingStage === 'understanding' ? copy.understanding : copy.preparing;
      case 'speaking':
        return copy.speaking;
      case 'ended':
        return copy.ended;
      case 'error':
        return 'Unable to listen right now';
      default:
        return copy.tapToStart;
    }
  })();

  const statusDotClass =
    status === 'listening'
      ? 'bg-forest animate-pulse'
      : status === 'speaking'
      ? 'bg-pine animate-pulse'
      : status === 'processing' || status === 'requesting-permission'
      ? 'bg-forest/70 animate-pulse'
      : status === 'error'
      ? 'bg-amber-600'
      : 'bg-pine-muted/50';

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');

  const quickStarters =
    language === 'te'
      ? [
          'నా పెన్షన్ ఇంకా రాలేదు',
          'నేను మహిళను. నాకు ఏ ప్రభుత్వ ఆర్థిక సహాయ పథకాలు ఉన్నాయి?',
          'నా దివ్యాంగ బిడ్డకు స్కాలర్‌షిప్‌లు ఉన్నాయా?',
        ]
      : language === 'hi'
      ? [
          'मेरी पेंशन अभी तक नहीं आई है',
          'मैं महिला हूँ। मेरे लिए कौन सी वित्तीय सहायता योजनाएं हैं?',
          'मेरे दिव्यांग बच्चे के लिए कौन सी छात्रवृत्ति उपलब्ध है?',
        ]
      : [
          'My pension hasn’t arrived yet.',
          'I am a woman. Are there financial assistance schemes for me?',
          'My child has a disability. What government help can we receive?',
        ];

  const handleTextSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = textDraft.trim();
    if (!cleaned) return;
    setTextDraft('');
    await askTextQuestion(cleaned);
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Main live voice stage */}
      <section
        aria-label="Live AI voice assistant"
        className="rounded-3xl border border-mist-border bg-white px-5 py-8 shadow-card sm:px-10 sm:py-12"
      >
        {/* Top bar inside call interface */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mist-border pb-5">
          <div className="flex items-center gap-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass}`} aria-hidden="true" />
            <span
              className="text-sm font-semibold text-pine"
              role="status"
              aria-live="polite"
            >
              {statusLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                aiMode === 'live-ai'
                  ? 'bg-forest-light text-forest'
                  : 'bg-mist text-pine-soft'
              }`}
            >
              {aiMode === 'live-ai' ? 'Live AI Mode' : 'Demo Mode (Verified Data)'}
            </span>

            <label className="relative flex items-center">
              <span className="sr-only">Voice language</span>
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-pine-muted" aria-hidden="true" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                aria-label="Conversation language"
                className="h-9 rounded-lg border border-mist-border bg-white pl-8 pr-2.5 text-xs font-semibold leading-none text-pine cursor-pointer hover:border-forest"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Center voice orb & sound wave */}
        <div className="flex flex-col items-center py-10 text-center sm:py-12">
          <MicrophoneButton
            status={status}
            isMuted={isMuted}
            onClick={() => void startConversation()}
            ariaLabel={
              status === 'speaking'
                ? 'Interrupt AI and speak your question'
                : status === 'listening'
                ? 'Stop listening'
                : 'Tap to start talking to VoiceSahay'
            }
          />

          <div className="mt-8 w-full max-w-sm">
            <SoundWave status={status} audioLevel={audioLevel} bars={13} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-pine sm:text-3xl">
            {statusLabel}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-pine-muted">
            {status === 'speaking'
              ? copy.interruptHint
              : status === 'listening'
              ? 'Speak naturally in your preferred language. Pause when you finish your question.'
              : 'Press the green microphone button once to begin a natural hands-free conversation.'}
          </p>

          {/* Live interim caption while user speaks */}
          {interimTranscript && (
            <div className="mt-5 max-w-xl rounded-xl border border-forest/25 bg-forest-light/60 px-5 py-3 text-base font-medium text-pine">
              “{interimTranscript}”
            </div>
          )}

          {/* Latest spoken AI excerpt directly on the stage */}
          {!interimTranscript && latestAssistant && status !== 'error' && (
            <div className="mt-6 max-w-2xl rounded-2xl bg-mist-soft px-6 py-4 text-left">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-forest">
                Latest Guidance
              </p>
              <p className="text-base leading-relaxed text-pine">{latestAssistant.text}</p>
            </div>
          )}

          {/* Error or warning banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex max-w-xl items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-sm text-amber-950"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {voiceWarning && !errorMessage && (
            <div className="mt-4 flex max-w-xl items-center gap-2 rounded-lg bg-mist px-4 py-2.5 text-xs text-pine-soft">
              <Volume2 className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
              <span>{voiceWarning}</span>
            </div>
          )}
        </div>

        {/* Call action controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-mist-border pt-6">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={isMuted}
            className={`inline-flex h-12 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
              isMuted
                ? 'border-pine bg-pine text-white'
                : 'border-mist-border bg-white text-pine hover:bg-mist'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                <span>{copy.unmute}</span>
              </>
            ) : (
              <>
                <MicOff className="h-4 w-4" aria-hidden="true" />
                <span>{copy.mute}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={repeatLastAnswer}
            disabled={!latestAssistant}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-mist-border bg-white px-4 text-sm font-semibold text-pine transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{copy.repeat}</span>
          </button>

          <button
            type="button"
            onClick={endConversation}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
          >
            <PhoneOff className="h-4 w-4" aria-hidden="true" />
            <span>{copy.end}</span>
          </button>
        </div>

        {/* Secondary accessibility controls row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-pine-muted">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowTranscript((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-medium text-pine-soft hover:text-forest"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              {showTranscript ? 'Hide Transcript' : 'Show Transcript'} ({messages.length})
            </button>

            <button
              type="button"
              onClick={() => setShowTextInput((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-medium text-pine-soft hover:text-forest"
            >
              <Keyboard className="h-4 w-4" aria-hidden="true" />
              {copy.typeInstead}
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={saveHistory}
              onChange={(e) => setSaveHistory(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            <span>Save transcript on this device</span>
          </label>
        </div>

        {/* Optional text input for accessibility */}
        {showTextInput && (
          <form onSubmit={handleTextSubmit} className="mt-4 flex gap-2">
            <label htmlFor="accessible-question-input" className="sr-only">
              Type your question
            </label>
            <input
              id="accessible-question-input"
              type="text"
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              placeholder="Ask about pensions, women's welfare, scholarships, or disability support..."
              className="h-12 flex-1 rounded-xl border border-mist-border bg-white px-4 text-sm text-pine focus:border-forest"
            />
            <button
              type="submit"
              disabled={!textDraft.trim() || status === 'processing'}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{copy.send}</span>
            </button>
          </form>
        )}

        {/* Privacy disclaimer */}
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-mist-border bg-mist-soft px-4 py-3 text-xs leading-relaxed text-pine-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <p>{copy.aiDisclaimer}</p>
        </div>
      </section>

      {/* Try saying prompts */}
      {messages.length === 0 && (
        <div className="mt-6 rounded-2xl border border-mist-border bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
            Try saying or tapping a sample question
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {quickStarters.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void askTextQuestion(prompt)}
                className="rounded-xl border border-mist-border bg-mist-soft px-4 py-2.5 text-left text-sm font-medium text-pine transition-colors hover:border-forest hover:bg-forest-light hover:text-pine"
              >
                “{prompt}”
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Optional Conversation Transcript + Verified Scheme Cards */}
      {showTranscript && messages.length > 0 && (
        <section
          aria-label="Conversation transcript"
          className="mt-6 rounded-2xl border border-mist-border bg-white p-6"
        >
          <div className="mb-4 flex items-center justify-between border-b border-mist-border pb-3">
            <h3 className="text-sm font-semibold text-pine">Conversation Transcript</h3>
            <button
              type="button"
              onClick={clearConversation}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-pine-muted hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear session
            </button>
          </div>

          <div className="space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-forest text-white'
                      : msg.safetyNotice
                      ? 'border border-amber-300 bg-amber-50 text-amber-950'
                      : 'bg-mist-soft text-pine'
                  }`}
                >
                  {msg.safetyNotice && (
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      Safety Reminder
                    </div>
                  )}
                  <p>{msg.text}</p>
                </div>

                {msg.recommendedSchemes && msg.recommendedSchemes.length > 0 && (
                  <div className="mt-3 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
                    {msg.recommendedSchemes.map((scheme) => (
                      <a
                        key={scheme.id}
                        href={scheme.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col justify-between rounded-xl border border-mist-border bg-white p-3.5 transition-colors hover:border-forest"
                      >
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-forest">
                            {scheme.level === 'central' ? 'Central' : 'State'}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-pine group-hover:text-forest">
                            {scheme.name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-pine-muted">
                            {scheme.summary}
                          </p>
                        </div>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                          Official Portal
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </a>
                    ))}
                  </div>
                )}

                {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {msg.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void askTextQuestion(s)}
                        className="rounded-lg border border-mist-border bg-white px-3 py-1.5 text-xs font-medium text-pine hover:border-forest hover:text-forest"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>
        </section>
      )}
    </div>
  );
}

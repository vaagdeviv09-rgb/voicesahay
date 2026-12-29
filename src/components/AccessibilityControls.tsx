import { useState } from 'react';
import { Accessibility, Contrast, Type, Volume2, ZapOff, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { speakTextSmart } from '../services/voiceService';
import type { FontScale } from '../types';

export function AccessibilityControls() {
  const [open, setOpen] = useState(false);
  const { language, accessibility, setFontScale, toggleHighContrast, toggleReducedMotion } = useApp();

  const handleReadPage = () => {
    const main = document.getElementById('main-content');
    const summary = main?.querySelector('h1')?.textContent || 'Welcome to Suvidha Ai.';
    const sub = main?.querySelector('p')?.textContent || '';
    void speakTextSmart(`${summary}. ${sub}`, language);
  };

  const fontOptions: Array<{ value: FontScale; label: string }> = [
    { value: 'normal', label: 'A' },
    { value: 'large', label: 'A+' },
    { value: 'xlarge', label: 'A++' },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility controls"
          className="mb-3 w-72 rounded-2xl border border-mist-border bg-white p-4 shadow-card"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-pine">
              <Accessibility className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>Accessibility</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility controls"
              className="rounded-lg p-1 text-pine-muted hover:bg-mist hover:text-pine"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-pine-muted">
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Text size
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {fontOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFontScale(opt.value)}
                    aria-pressed={accessibility.fontScale === opt.value}
                    className={`rounded-lg border px-2.5 py-2 text-sm font-semibold transition-colors ${
                      accessibility.fontScale === opt.value
                        ? 'border-forest bg-forest text-white'
                        : 'border-mist-border bg-white text-pine hover:bg-mist'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleHighContrast}
              aria-pressed={accessibility.highContrast}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                accessibility.highContrast
                  ? 'border-pine bg-pine text-white'
                  : 'border-mist-border bg-white text-pine hover:bg-mist'
              }`}
            >
              <span className="flex items-center gap-2">
                <Contrast className="h-4 w-4" aria-hidden="true" />
                High Contrast
              </span>
              <span className="text-xs font-semibold">
                {accessibility.highContrast ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={accessibility.reducedMotion}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                accessibility.reducedMotion
                  ? 'border-forest bg-forest-light text-pine'
                  : 'border-mist-border bg-white text-pine hover:bg-mist'
              }`}
            >
              <span className="flex items-center gap-2">
                <ZapOff className="h-4 w-4" aria-hidden="true" />
                Reduce Motion
              </span>
              <span className="text-xs font-semibold">
                {accessibility.reducedMotion ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReadPage}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-forest/30 bg-forest-light px-3 py-2.5 text-sm font-semibold text-forest hover:bg-forest-muted transition-colors"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Read Page Heading Aloud
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open accessibility settings"
        className="flex h-12 items-center gap-2 rounded-full border border-mist-border bg-white px-4 text-sm font-semibold text-pine shadow-card transition-colors hover:border-forest hover:text-forest"
      >
        <Accessibility className="h-5 w-5 text-forest" aria-hidden="true" />
        <span className="hidden sm:inline">Accessibility</span>
      </button>
    </div>
  );
}

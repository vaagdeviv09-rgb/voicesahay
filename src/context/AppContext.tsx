import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchHealthStatus } from '../services/aiService';
import type { AccessibilitySettings, FontScale, HealthStatus, Language } from '../types';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  accessibility: AccessibilitySettings;
  setFontScale: (scale: FontScale) => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  health: HealthStatus;
}

const STORAGE_LANG_KEY = 'voicesahay.lang';
const STORAGE_A11Y_KEY = 'voicesahay.a11y';

const defaultHealth: HealthStatus = {
  status: 'ok',
  aiMode: 'demo',
  aiProvider: 'VoiceSahay Verified RAG Demo Mode',
  supabaseConfigured: false,
  schemesCount: 18,
  lastUpdated: '2026-12-30',
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function readInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'te' || saved === 'hi') return saved;
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

function readInitialA11y(): AccessibilitySettings {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  try {
    const raw = localStorage.getItem(STORAGE_A11Y_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
      return {
        fontScale:
          parsed.fontScale === 'large' || parsed.fontScale === 'xlarge'
            ? parsed.fontScale
            : 'normal',
        highContrast: Boolean(parsed.highContrast),
        reducedMotion: Boolean(parsed.reducedMotion ?? prefersReduced),
      };
    }
  } catch {
    // Ignore storage issues
  }
  return { fontScale: 'normal', highContrast: false, reducedMotion: prefersReduced };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readInitialLanguage);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(readInitialA11y);
  const [health, setHealth] = useState<HealthStatus>(defaultHealth);

  useEffect(() => {
    document.documentElement.lang = language === 'te' ? 'te' : language === 'hi' ? 'hi' : 'en';
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = accessibility.fontScale;
    root.dataset.highContrast = String(accessibility.highContrast);
    root.dataset.reducedMotion = String(accessibility.reducedMotion);
    try {
      localStorage.setItem(STORAGE_A11Y_KEY, JSON.stringify(accessibility));
    } catch {
      // Ignore
    }
  }, [accessibility]);

  useEffect(() => {
    let active = true;
    fetchHealthStatus().then((status) => {
      if (active) setHealth(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const setFontScale = (fontScale: FontScale) =>
    setAccessibility((prev) => ({ ...prev, fontScale }));
  const toggleHighContrast = () =>
    setAccessibility((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  const toggleReducedMotion = () =>
    setAccessibility((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        accessibility,
        setFontScale,
        toggleHighContrast,
        toggleReducedMotion,
        health,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

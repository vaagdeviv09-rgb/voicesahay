export type Language = 'en' | 'te' | 'hi';

export type BeneficiaryCategory =
  | 'senior-citizens'
  | 'women'
  | 'children-with-disabilities'
  | 'persons-with-disabilities';

export type GovernmentLevel = 'central' | 'state';

export type AssistanceType =
  | 'pension'
  | 'healthcare'
  | 'financial-assistance'
  | 'scholarship'
  | 'assistive-devices'
  | 'certification'
  | 'savings'
  | 'entrepreneurship'
  | 'lpg-clean-energy';

export type VoiceStatus =
  | 'idle'
  | 'requesting-permission'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'ended'
  | 'error';

export type FontScale = 'normal' | 'large' | 'xlarge';

export interface LocalizedText {
  en: string;
  te: string;
  hi: string;
}

export interface GovernmentScheme {
  id: string;
  code: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  department: string;
  level: GovernmentLevel;
  states: string[]; // ['All India'] or specific state names
  categories: BeneficiaryCategory[];
  assistanceTypes: AssistanceType[];
  ageGroups: string[];
  eligibility: string[];
  benefits: LocalizedText;
  documentsRequired: string[];
  applicationProcess: string[];
  officialUrl: string;
  secondaryUrl?: string;
  contactInfo: string;
  lastVerified: string;
  verificationNote: string;
  keywords: string[];
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: Language;
  timestamp: string;
  recommendedSchemes?: SchemeReference[];
  mode?: 'live-ai' | 'demo';
  followUpSuggestions?: string[];
  safetyNotice?: boolean;
}

export interface SchemeReference {
  id: string;
  name: string;
  level: GovernmentLevel;
  officialUrl: string;
  summary: string;
}

export interface ChatRequest {
  message: string;
  language: Language;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  context?: {
    state?: string;
    category?: BeneficiaryCategory;
    ageGroup?: string;
  };
}

export interface ChatResponse {
  reply: string;
  language: Language;
  mode: 'live-ai' | 'demo';
  provider: string;
  recommendedSchemes: SchemeReference[];
  followUpSuggestions: string[];
  safetyNotice?: boolean;
  detectedContext?: {
    state?: string;
    category?: BeneficiaryCategory;
    topic?: string;
  };
}

export interface SchemeFinderCriteria {
  query: string;
  state: string;
  category: BeneficiaryCategory | 'all';
  level: GovernmentLevel | 'all';
  assistanceType: AssistanceType | 'all';
  ageGroup: string;
}

export interface AccessibilitySettings {
  fontScale: FontScale;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface HealthStatus {
  status: 'ok';
  aiMode: 'live-ai' | 'demo';
  aiProvider: string;
  sarvamConfigured?: boolean;
  ttsProvider?: string;
  supabaseConfigured: boolean;
  schemesCount: number;
  lastUpdated: string;
}

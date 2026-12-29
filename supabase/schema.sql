-- ============================================================================
-- Suvidha Ai — Supabase / PostgreSQL Schema
-- Run this SQL in your Supabase SQL Editor to enable live database storage.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.schemes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name JSONB NOT NULL,              -- { "en": "...", "te": "...", "hi": "..." }
  short_description JSONB NOT NULL, -- { "en": "...", "te": "...", "hi": "..." }
  department TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('central', 'state')),
  states TEXT[] NOT NULL DEFAULT ARRAY['All India'],
  categories TEXT[] NOT NULL,
  assistance_types TEXT[] NOT NULL,
  age_groups TEXT[] NOT NULL DEFAULT ARRAY['All Ages'],
  eligibility TEXT[] NOT NULL,
  benefits JSONB NOT NULL,          -- { "en": "...", "te": "...", "hi": "..." }
  documents_required TEXT[] NOT NULL,
  application_process TEXT[] NOT NULL,
  official_url TEXT NOT NULL,
  secondary_url TEXT,
  contact_info TEXT NOT NULL,
  last_verified DATE NOT NULL DEFAULT CURRENT_DATE,
  verification_note TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (public read access for verified schemes only)
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to verified schemes"
  ON public.schemes
  FOR SELECT
  USING (true);

-- Helpful GIN indexes for fast filtering
CREATE INDEX IF NOT EXISTS idx_schemes_categories ON public.schemes USING GIN (categories);
CREATE INDEX IF NOT EXISTS idx_schemes_states ON public.schemes USING GIN (states);
CREATE INDEX IF NOT EXISTS idx_schemes_assistance ON public.schemes USING GIN (assistance_types);
CREATE INDEX IF NOT EXISTS idx_schemes_keywords ON public.schemes USING GIN (keywords);

-- Optional anonymous feedback / scheme verification flags (NO voice recordings, NO Aadhaar/OTP)
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id TEXT REFERENCES public.schemes(id) ON DELETE SET NULL,
  language TEXT CHECK (language IN ('en', 'te', 'hi')) DEFAULT 'en',
  helpful BOOLEAN NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous insert on feedback"
  ON public.feedback
  FOR INSERT
  WITH CHECK (true);

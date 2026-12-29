# Suvidha Ai

**Government Help. Just a Conversation Away.**

Suvidha Ai is a modern, accessible, multilingual, **voice-first AI platform** helping:
- **Senior Citizens**
- **Women**
- **Parents and Guardians of Children with Disabilities**
- **Persons with Disabilities**

discover verified Indian government welfare schemes, understand eligibility, explore pensions, healthcare coverage, scholarships, assistive devices, and reach official `.gov.in` / `.nic.in` portals through natural spoken conversation in **English**, **Telugu (తెలుగు)**, and **Hindi (हिन्दी)**.

---

## Key Features

- **Live Voice-First Calling Interface (`/talk`)**: One large animated microphone button, real-time sound waves driven by microphone audio levels, continuous hands-free turn-taking, tap-to-interrupt (barge-in), mute, repeat answer, end conversation, optional live transcript, and secondary accessible text input.
- **Multilingual Support**: English (`en-IN`), Telugu (`te-IN`), and Hindi (`hi-IN`) UI, speech recognition, AI responses, and speech synthesis.
- **Grounded RAG Welfare Intelligence (`/api/chat`)**: Retrieves strictly verified Indian government schemes before calling Gemini or OpenAI (when keys are set). When no API key is configured, runs cleanly in clearly labeled **Demo Mode (Verified Data)** with stateful multi-turn flows (pension delays, women's welfare, child disability & UDID, safety guardrails refusing OTP/PIN/Aadhaar auth).
- **Verified Scheme Database & Finder (`/schemes`)**: Searchable directory of 18 verified central and state schemes sourced from official portals (`myscheme.gov.in`, `india.gov.in`, `nsap.nic.in`, `pmjay.gov.in`, `pmmvy.wcd.gov.in`, `swavlambancard.gov.in`, `scholarships.gov.in`, `adip.depwd.gov.in`, `thenationaltrust.in`, and official state portals).
- **Accessibility First**: Adjustable text sizes (`A / A+ / A++`), High-Contrast mode, Reduced Motion toggle, skip-to-content link, keyboard navigation, ARIA live status announcements, and per-scheme **Listen** read-aloud buttons.
- **Privacy & Trust**: Explicitly identifies itself as an AI guide (never an official government representative), never records audio by default, keeps transcript saving opt-in, and warns against sharing OTPs, PINs, or Aadhaar credentials.

---

## 1. Install Dependencies

Requires Node.js 20+ (tested on Node.js 22 LTS).

```bash
npm install
```

## 2. Run Locally

Start the Vite frontend development server:

```bash
npm run dev
```

*(Optional)* In a second terminal, start the local Node.js API server so `/api/chat`, `/api/schemes`, and `/api/health` execute locally:

```bash
npm run dev:api
```

> Without the local API server or API keys, Suvidha Ai automatically runs in **Demo Mode (Verified Data)** so you can demonstrate every voice flow right away.

## 3. Configure API Keys (Optional Live AI)

Copy `.env.example` to `.env.local` (never commit `.env.local` to GitHub):

```bash
cp .env.example .env.local
```

Set **one** server-side LLM key (never prefix with `VITE_`):

- `GROQ_API_KEY` (default model: `openai/gpt-oss-120b`)
- **or** `GEMINI_API_KEY` (default model: `gemini-2.0-flash`)
- **or** `OPENAI_API_KEY` (default model: `gpt-4o-mini`)

*(Optional Indian-language Text-to-Speech)* Add `SARVAM_API_KEY` (uses **Sarvam AI Bulbul** via `/api/tts` for natural English, Telugu, and Hindi voices, automatically falling back to browser speech synthesis if omitted).

## 4. Connect Supabase (Optional PostgreSQL)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Seed the `schemes` table with your verified scheme records (matching the JSONB structure in `src/data/schemes.ts`).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` (and Vercel environment variables).

If Supabase credentials are omitted, Suvidha Ai uses the embedded verified catalog in `src/data/schemes.ts`.

## 5. Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial Suvidha Ai accessible voice-first AI platform"
git branch -M main
git remote add origin https://github.com/<your-username>/voicesahay.git
git push -u origin main
```

`.gitignore` automatically excludes `node_modules/`, `dist/`, `.env*`, and `.vercel/`.

## 6. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and click **Add New Project**.
2. Import your GitHub repository.
3. Framework Preset: **Vite** (build command `npm run build`, output directory `dist`).
4. Add environment variables in **Settings → Environment Variables** (`GEMINI_API_KEY` or `OPENAI_API_KEY`, and optionally `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`).
5. Click **Deploy**. `vercel.json` automatically configures SPA routing and leaves `/api/*` serverless functions untouched.

---

## Project Structure

```text
voicesahay/
├── api/                         # Vercel-compatible serverless API routes
│   ├── chat.ts                  # RAG + Groq/Gemini/OpenAI + Demo Mode handler
│   ├── health.ts                # Runtime AI / Sarvam / Supabase status endpoint
│   ├── schemes.ts               # Search/filter verified schemes API
│   └── tts.ts                   # Sarvam AI Bulbul TTS (EN/TE/HI) endpoint
├── server/
│   └── index.ts                 # Optional local Node.js API server
├── supabase/
│   └── schema.sql               # PostgreSQL schema with RLS policies
├── src/
│   ├── components/              # Reusable accessible UI & voice components
│   ├── context/                 # Language & accessibility preference context
│   ├── data/                    # Verified schemes & EN/TE/HI translations
│   ├── hooks/                   # useVoiceAssistant continuous voice engine
│   ├── lib/                     # Supabase client setup
│   ├── pages/                   # Home, Talk, Schemes, Audiences, How, About, Privacy
│   ├── services/                # AI, Voice (Web Speech/Audio), Scheme & RAG services
│   └── types/                   # Shared TypeScript definitions
├── .env.example
├── vercel.json
└── README.md
```

---

## Browser Voice Support Note

- Best experienced in **Google Chrome** or **Microsoft Edge** for native Web Speech Recognition (`en-IN`, `te-IN`, `hi-IN`).
- In browsers without speech recognition or when microphone permission is denied, Suvidha Ai shows a clear message and provides a secondary accessible text input so no user is blocked.
- Spoken Telugu/Hindi voice playback quality depends on the voices installed on the user's operating system/device.

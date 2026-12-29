import { Accessibility, Lock, Mic, ShieldAlert, ShieldCheck } from 'lucide-react';

export function PrivacyAccessibility() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-forest">
        Trust, Privacy &amp; Accessibility
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
        Your privacy and dignity come first.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-pine-muted">
        VoiceSahay is built with strict privacy-by-design and accessibility-first standards so senior citizens, women, and persons with disabilities can use it safely and comfortably.
      </p>

      <div className="mt-10 space-y-6">
        <section className="rounded-2xl border border-mist-border bg-white p-7">
          <div className="flex items-center gap-2.5 text-lg font-semibold text-pine">
            <ShieldAlert className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2>AI Identity Disclaimer</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-pine-soft">
            VoiceSahay is an AI-powered informational guide. It is <strong>not</strong> an official government department, portal, or representative. It cannot submit applications, check personal payment status, or guarantee eligibility decisions. Always verify final rules on official <code className="rounded bg-mist px-1.5 py-0.5 text-xs">.gov.in</code> / <code className="rounded bg-mist px-1.5 py-0.5 text-xs">.nic.in</code> websites.
          </p>
        </section>

        <section className="rounded-2xl border border-mist-border bg-white p-7">
          <div className="flex items-center gap-2.5 text-lg font-semibold text-pine">
            <Mic className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2>Microphone Permission &amp; Audio Handling</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-pine-soft">
            VoiceSahay requests microphone permission only after you tap the microphone button. Audio is processed in real time using your browser’s speech recognition API solely to turn your spoken question into text. VoiceSahay does <strong>not</strong> record or store your voice audio by default.
          </p>
        </section>

        <section className="rounded-2xl border border-mist-border bg-white p-7">
          <div className="flex items-center gap-2.5 text-lg font-semibold text-pine">
            <Lock className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2>Data Minimization &amp; Sensitive Information</h2>
          </div>
          <ul className="mt-3 space-y-2 list-disc pl-5 text-sm leading-relaxed text-pine-soft">
            <li>Never share OTPs, bank PINs, passwords, CVVs, or Aadhaar authentication credentials.</li>
            <li>Conversation history saving is <strong>OFF by default</strong> and strictly opt-in on your own device.</li>
            <li>You can clear the active transcript anytime with one click.</li>
            <li>API keys for optional AI providers remain strictly server-side via environment variables.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-mist-border bg-white p-7">
          <div className="flex items-center gap-2.5 text-lg font-semibold text-pine">
            <Accessibility className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2>Accessibility Commitments</h2>
          </div>
          <ul className="mt-3 space-y-2 list-disc pl-5 text-sm leading-relaxed text-pine-soft">
            <li><strong>Adjustable Text Size:</strong> Switch between Normal, Large, and Extra Large text from the floating Accessibility button.</li>
            <li><strong>High-Contrast Mode:</strong> Sharper borders, deeper text, and high-contrast green accents for low-vision comfort.</li>
            <li><strong>Reduced Motion:</strong> Respects your system preference and includes a manual toggle.</li>
            <li><strong>Keyboard &amp; Screen-Reader Ready:</strong> Skip-to-content link, visible focus rings, ARIA live status announcements, and descriptive labels.</li>
            <li><strong>Read-Aloud Support:</strong> Every scheme card includes a Listen button so you do not have to read long blocks of text.</li>
          </ul>
        </section>

        <div className="flex items-start gap-2.5 rounded-xl bg-forest-light p-4 text-sm text-pine">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
          <p>
            Need official assistance without AI? Visit <a className="font-semibold text-forest underline" href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">myscheme.gov.in</a> or <a className="font-semibold text-forest underline" href="https://services.india.gov.in/" target="_blank" rel="noopener noreferrer">services.india.gov.in</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  Mic,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Tap one button and speak naturally',
      description:
        'No typing or long forms. Press the big green microphone button and ask in English, Telugu, or Hindi just like speaking with a helpful guide over the phone.',
      icon: Mic,
    },
    {
      number: '02',
      title: 'Smart follow-up questions in your language',
      description:
        'VoiceSahay detects your need — whether it is a delayed pension, maternity benefit, or disability scholarship — and asks one simple follow-up question at a time to narrow down relevant schemes.',
      icon: Globe,
    },
    {
      number: '03',
      title: 'Grounded in verified government sources',
      description:
        'Every answer pulls from a structured welfare scheme catalog built strictly from official portals such as myscheme.gov.in, india.gov.in, nsap.nic.in, and swavlambancard.gov.in.',
      icon: ShieldCheck,
    },
    {
      number: '04',
      title: 'Spoken answers with interruption support',
      description:
        'Responses are automatically read aloud. Need to clarify or ask something else? Tap the microphone button at any time to interrupt and continue the conversation.',
      icon: Volume2,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest">
          How It Works
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
          Designed to feel like a calm, helpful phone call.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-pine-muted">
          Government welfare portals contain valuable information, but navigating dozens of pages is overwhelming for many citizens. VoiceSahay turns discovery into a simple voice conversation.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="rounded-2xl border border-mist-border bg-white p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-light text-forest">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-pine-muted">{step.number}</span>
              </div>
              <h2 className="mt-5 text-xl font-semibold text-pine">{step.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-pine-muted">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-mist-border bg-mist-soft p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Built with Retrieval-Augmented Guidance (RAG)</span>
        </div>
        <h2 className="mt-2 text-2xl font-bold text-pine">
          Why VoiceSahay refuses to guess
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-pine-soft">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>Never invents pension amounts, application deadlines, or scheme names.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>Never pretends to know your private payment or Aadhaar status.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>Never asks for OTPs, bank PINs, passwords, or biometric authentication.</span>
          </li>
        </ul>

        <div className="mt-7">
          <Link
            to="/talk"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-dark transition-colors"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            Try VoiceSahay Now
          </Link>
        </div>
      </div>
    </div>
  );
}

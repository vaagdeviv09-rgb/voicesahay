import { Link } from 'react-router-dom';
import { ExternalLink, HeartHandshake, Mic, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_PORTALS } from '../data/schemes';

export function About() {
  const { health } = useApp();

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest">
          About VoiceSahay
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
          Making public welfare truly accessible through voice.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-pine-muted">
          Millions of eligible citizens — especially senior citizens, women managing households, parents of children with disabilities, and persons with disabilities — miss out on benefits simply because digital portals feel complicated. VoiceSahay replaces cluttered menus with a calm, multilingual conversation.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-mist-border bg-white p-7">
          <HeartHandshake className="h-6 w-6 text-forest" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-pine">Our Mission</h2>
          <p className="mt-2 text-sm leading-relaxed text-pine-muted">
            To ensure every citizen can understand their rights, pensions, healthcare benefits, and scholarships simply by speaking in their own language.
          </p>
        </div>

        <div className="rounded-2xl border border-mist-border bg-white p-7">
          <ShieldCheck className="h-6 w-6 text-forest" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-pine">Honest &amp; Transparent AI</h2>
          <p className="mt-2 text-sm leading-relaxed text-pine-muted">
            VoiceSahay is an independent AI information guide. We clearly identify demo vs. live AI modes, link every scheme to official government websites, and never collect sensitive authentication secrets.
          </p>
        </div>
      </div>

      {/* Live system status panel (transparent for hackathon evaluators) */}
      <div className="mt-10 rounded-2xl border border-mist-border bg-mist-soft p-7">
        <h2 className="text-base font-semibold text-pine">Platform Configuration Status</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div className="rounded-xl border border-mist-border bg-white p-4">
            <p className="text-xs text-pine-muted">AI Guidance Mode</p>
            <p className="mt-1 font-semibold text-pine">
              {health.aiMode === 'live-ai' ? health.aiProvider : 'Demo Mode (Verified RAG)'}
            </p>
          </div>
          <div className="rounded-xl border border-mist-border bg-white p-4">
            <p className="text-xs text-pine-muted">Voice Output (TTS)</p>
            <p className="mt-1 font-semibold text-pine">
              {health.sarvamConfigured ? 'Sarvam AI Bulbul (EN/TE/HI)' : 'Browser Speech Synthesis'}
            </p>
          </div>
          <div className="rounded-xl border border-mist-border bg-white p-4">
            <p className="text-xs text-pine-muted">Database Backend</p>
            <p className="mt-1 font-semibold text-pine">
              {health.supabaseConfigured ? 'Supabase PostgreSQL' : 'Local Verified Catalog'}
            </p>
          </div>
          <div className="rounded-xl border border-mist-border bg-white p-4">
            <p className="text-xs text-pine-muted">Verified Schemes Indexed</p>
            <p className="mt-1 font-semibold text-pine">{health.schemesCount} schemes</p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-bold text-pine">Primary Official Sources Referenced</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-mist-border bg-white p-5 transition-colors hover:border-forest"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-pine group-hover:text-forest">{portal.name}</p>
                <ExternalLink className="h-4 w-4 text-pine-muted group-hover:text-forest" aria-hidden="true" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-pine-muted">{portal.description}</p>
            </a>
          ))}
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          to="/talk"
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-dark"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          Start Talking
        </Link>
        <Link
          to="/privacy"
          className="inline-flex h-12 items-center rounded-xl border border-mist-border bg-white px-6 text-sm font-semibold text-pine hover:border-forest"
        >
          Read Privacy &amp; Accessibility
        </Link>
      </div>
    </div>
  );
}

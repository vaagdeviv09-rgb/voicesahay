import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Accessibility,
  ArrowRight,
  Baby,
  HeartHandshake,
  MessageCircle,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import { CategoryCard } from '../components/CategoryCard';
import { SoundWave } from '../components/SoundWave';
import { useApp } from '../context/AppContext';
import { CATEGORY_META, OFFICIAL_PORTALS, VERIFIED_SCHEMES } from '../data/schemes';
import { UI_COPY } from '../data/translations';
import { speakTextSmart } from '../services/voiceService';
import type { BeneficiaryCategory } from '../types';

export function Home() {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const countByCategory = (cat: BeneficiaryCategory) =>
    VERIFIED_SCHEMES.filter((s) => s.categories.includes(cat)).length;

  const handleHeroPreview = () => {
    setPreviewPlaying(true);
    void speakTextSmart(
      language === 'te'
        ? 'నమస్కారం. నేను Suvidha Ai. మీరు ఏ ప్రభుత్వ పథకం గురించి తెలుసుకోవాలనుకుంటున్నారు? మాట్లాడటానికి స్టార్ట్ టాకింగ్ బటన్ నొక్కండి.'
        : language === 'hi'
        ? 'नमस्ते। मैं Suvidha Ai हूँ। आप किस सरकारी योजना के बारे में जानना चाहते हैं? बातचीत शुरू करने के लिए स्टार्ट टॉकिंग बटन दबाएं।'
        : 'Hello. I am Suvidha Ai. I help you discover verified government welfare schemes in your own language. Press Start Talking whenever you are ready.',
      language,
      {
        onEnd: () => setPreviewPlaying(false),
        onError: () => setPreviewPlaying(false),
      }
    );
  };

  const audiences: Array<{
    key: BeneficiaryCategory;
    icon: typeof Users;
  }> = [
    { key: 'senior-citizens', icon: HeartHandshake },
    { key: 'women', icon: Users },
    { key: 'children-with-disabilities', icon: Baby },
    { key: 'persons-with-disabilities', icon: Accessibility },
  ];

  const stepIcons = [Mic, Sparkles, MessageCircle];

  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-mist-border bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-forest-light px-4 py-1.5 text-xs font-semibold text-forest">
              <span className="h-2 w-2 rounded-full bg-forest" aria-hidden="true" />
              <span>{copy.hero.label}</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-pine sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
              {copy.hero.heading}
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pine-muted">
              {copy.hero.subheading}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/talk"
                className="inline-flex h-14 items-center gap-2.5 rounded-xl bg-forest px-7 text-base font-semibold text-white shadow-voice transition-all hover:bg-forest-dark"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
                <span>{copy.hero.primaryCta}</span>
              </Link>

              <Link
                to="/schemes"
                className="inline-flex h-14 items-center gap-2 rounded-xl border border-mist-border bg-white px-7 text-base font-semibold text-pine transition-colors hover:border-forest hover:text-forest"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>{copy.hero.secondaryCta}</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-pine-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-forest" aria-hidden="true" />
                Grounded in official .gov.in portals
              </span>
              <span>English · తెలుగు · हिन्दी</span>
            </div>
          </motion.div>

          {/* Prominent voice assistant hero preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div className="mx-auto max-w-sm rounded-3xl border border-mist-border bg-mist-soft p-8 text-center shadow-card">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-pine-soft">
                <span
                  className={`h-2 w-2 rounded-full ${
                    previewPlaying ? 'bg-forest animate-pulse' : 'bg-forest'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {previewPlaying
                    ? language === 'te'
                      ? 'స్వాగత సందేశం వినపడుతోంది...'
                      : language === 'hi'
                      ? 'स्वागत संदेश बोला जा रहा है...'
                      : 'Speaking greeting...'
                    : language === 'te'
                    ? 'వాయిస్ సహాయకుడు సిద్ధంగా ఉన్నాడు'
                    : language === 'hi'
                    ? 'वॉइस सहायक तैयार है'
                    : 'Voice-First Assistant Ready'}
                </span>
              </div>

              <div className="my-8 flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleHeroPreview}
                  aria-label="Play Suvidha Ai voice greeting preview"
                  className="relative flex h-28 w-28 items-center justify-center rounded-full bg-forest text-white shadow-voice transition-transform hover:scale-105 active:scale-95"
                >
                  {previewPlaying && (
                    <span
                      className="absolute inset-0 rounded-full border-2 border-forest/40 animate-ping"
                      aria-hidden="true"
                    />
                  )}
                  <Mic className="h-11 w-11" aria-hidden="true" />
                </button>

                <div className="mt-7 w-full">
                  <SoundWave status={previewPlaying ? 'speaking' : 'idle'} compact bars={9} />
                </div>
              </div>

              <p className="text-sm font-medium text-pine">
                {language === 'te'
                  ? '“నా పెన్షన్ ఇంకా రాలేదు.”'
                  : language === 'hi'
                  ? '“मेरी पेंशन अभी तक नहीं आई।”'
                  : '“My pension hasn’t arrived yet.”'}
              </p>
              <p className="mt-1.5 text-xs text-pine-muted">
                {language === 'te'
                  ? 'మీ భాషలో సహజమైన సంభాషణ — చదవాల్సిన ఫారమ్‌లు లేవు.'
                  : language === 'hi'
                  ? 'आपकी भाषा में सरल बातचीत — लंबे फॉर्म पढ़ने की ज़रूरत नहीं।'
                  : 'Natural conversation in your language — no forms to read.'}
              </p>

              <button
                type="button"
                onClick={handleHeroPreview}
                className="mt-6 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-mist-border bg-white px-4 text-xs font-semibold text-pine hover:border-forest hover:text-forest transition-colors"
              >
                <Volume2 className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                <span>{copy.hero.demoHint}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Four audience sections */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Accessible Guidance
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            {copy.audiencesTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-pine-muted">
            {copy.audiencesSubtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map(({ key, icon }) => {
            const meta = CATEGORY_META[key];
            return (
              <CategoryCard
                key={key}
                title={meta.label[language] || meta.label.en}
                description={meta.description[language] || meta.description.en}
                to={meta.route}
                icon={icon}
                schemeCount={countByCategory(key)}
              />
            );
          })}
        </div>
      </section>

      {/* How Suvidha Ai Helps */}
      <section className="border-y border-mist-border bg-mist-soft">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Simple by Design
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
              {copy.howTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-pine-muted">
              {copy.howSubtitle}
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {copy.steps.map((step, index) => {
              const Icon = stepIcons[index] ?? Mic;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-mist-border bg-white p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest-light text-forest">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-pine-muted">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-pine">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-pine-muted">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified official source trust strip */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-2xl border border-mist-border bg-white p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Verified Sources Only
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine">
              Every scheme links directly to official Indian government portals.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-pine-muted">
              Suvidha Ai never fabricates benefit amounts, deadlines, or payment status. Always verify final eligibility on official portals.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {OFFICIAL_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-mist-border bg-mist-soft px-4 text-sm font-semibold text-pine transition-colors hover:border-forest hover:text-forest"
              >
                <span>{portal.name.replace(/\s+Portal$/, '')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-pine px-6 py-16 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.finalCtaHeading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/80">
            {copy.finalCtaSubtitle}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/talk"
              className="inline-flex h-14 items-center gap-2.5 rounded-xl bg-forest px-8 text-base font-semibold text-white transition-colors hover:bg-forest-dark"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              <span>Start Talking</span>
            </Link>
            <Link
              to="/schemes"
              className="inline-flex h-14 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-8 text-base font-semibold text-white transition-colors hover:bg-white/20"
            >
              <span>Explore Schemes</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

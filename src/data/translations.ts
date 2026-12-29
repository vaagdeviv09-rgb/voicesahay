import type { Language } from '../types';

export const LANGUAGE_OPTIONS: Array<{
  code: Language;
  label: string;
  nativeLabel: string;
  bcp47: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English', bcp47: 'en-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', bcp47: 'hi-IN' },
];

export const UI_COPY = {
  en: {
    brandTagline: 'Government Help. Just a Conversation Away.',
    nav: {
      home: 'Home',
      schemes: 'Explore Schemes',
      howItWorks: 'How It Works',
      about: 'About',
      talkToAi: 'Talk to AI',
    },
    hero: {
      label: 'AI-Powered Government Assistance',
      heading: 'Government Help, Just a Conversation Away.',
      subheading:
        'Speak in your language. Understand your rights. Discover the benefits and support available to you.',
      primaryCta: 'Start Talking',
      secondaryCta: 'Explore Schemes',
      demoHint: 'Tap to hear how VoiceSahay works',
    },
    audiencesTitle: 'Who VoiceSahay Helps',
    audiencesSubtitle:
      'Clear, spoken guidance tailored for citizens who should never have to struggle with confusing forms or complex portals.',
    howTitle: 'How VoiceSahay Helps',
    howSubtitle: 'Three calm, simple steps from a spoken question to verified official next steps.',
    steps: [
      {
        title: 'Speak',
        description: 'Ask your question naturally in English, Telugu, or Hindi — no formal wording required.',
      },
      {
        title: 'Understand',
        description: 'VoiceSahay searches verified government scheme data and asks only simple follow-up questions.',
      },
      {
        title: 'Get Guidance',
        description: 'Hear plain-language explanations, required documents, and official links spoken back to you.',
      },
    ],
    finalCtaHeading: 'Everyone deserves access to government support.',
    finalCtaSubtitle:
      'Start a calm, private voice conversation — or browse verified central and state schemes at your own pace.',
    voice: {
      tapToStart: 'Tap to Start Talking',
      requestingMic: 'Requesting microphone permission...',
      listening: 'Listening...',
      understanding: 'Understanding your question...',
      preparing: 'Preparing your answer...',
      speaking: 'Speaking...',
      ended: 'Conversation ended',
      interruptHint: 'Tap microphone anytime to interrupt and ask another question.',
      mute: 'Mute',
      unmute: 'Unmute',
      end: 'End conversation',
      repeat: 'Repeat answer',
      typeInstead: 'Type a question instead (accessibility option)',
      send: 'Ask',
      aiDisclaimer: 'VoiceSahay is an AI guide — not an official government representative. Never share OTPs, bank PINs, or Aadhaar authentication credentials.',
    },
  },
  te: {
    brandTagline: 'ప్రభుత్వ సహాయం. ఒక సంభాషణ దూరంలో.',
    nav: {
      home: 'హోమ్',
      schemes: 'పథకాలు చూడండి',
      howItWorks: 'ఇది ఎలా పనిచేస్తుంది',
      about: 'మా గురించి',
      talkToAi: 'AI తో మాట్లాడండి',
    },
    hero: {
      label: 'AI-ఆధారిత ప్రభుత్వ సహాయకుడు',
      heading: 'ప్రభుత్వ సహాయం, ఒక సంభాషణ దూరంలో.',
      subheading:
        'మీ భాషలో మాట్లాడండి. మీ హక్కులను తెలుసుకోండి. మీకు అందుబాటులో ఉన్న ప్రభుత్వ ప్రయోజనాలను కనుగొనండి.',
      primaryCta: 'మాట్లాడటం ప్రారంభించండి',
      secondaryCta: 'పథకాలు చూడండి',
      demoHint: 'VoiceSahay ఎలా పనిచేస్తుందో వినడానికి నొక్కండి',
    },
    audiencesTitle: 'VoiceSahay ఎవరికి సహాయం చేస్తుంది',
    audiencesSubtitle:
      'కష్టమైన ఫారమ్‌లు లేదా క్లిష్టమైన వెబ్‌సైట్ల అవసరం లేకుండా అందరికీ స్పష్టమైన వాయిస్ మార్గదర్శనం.',
    howTitle: 'VoiceSahay ఎలా సహాయం చేస్తుంది',
    howSubtitle: 'మీ ప్రశ్న నుండి అధికారిక తదుపరి దశల వరకు కేవలం మూడు సులభమైన దశలు.',
    steps: [
      {
        title: 'మాట్లాడండి',
        description: 'ఇంగ్లీష్, తెలుగు లేదా హిందీలో మీ ప్రశ్నను సహజంగా అడగండి.',
      },
      {
        title: 'అర్థం చేసుకోండి',
        description: 'VoiceSahay ధృవీకరించిన ప్రభుత్వ పథకాల సమాచారాన్ని శోధించి సులభమైన తదుపరి ప్రశ్నలను అడుగుతుంది.',
      },
      {
        title: 'మార్గదర్శనం పొందండి',
        description: 'అర్హత, పత్రాలు మరియు అధికారిక లింకులను మీ భాషలోనే వినండి.',
      },
    ],
    finalCtaHeading: 'ప్రతి ఒక్కరికీ ప్రభుత్వ సహాయం అందాలి.',
    finalCtaSubtitle: 'ప్రశాంతమైన, సురక్షితమైన వాయిస్ సంభాషణను ఇప్పుడే ప్రారంభించండి.',
    voice: {
      tapToStart: 'మాట్లాడటానికి నొక్కండి',
      requestingMic: 'మైక్రోఫోన్ అనుమతి కోరుతున్నాము...',
      listening: 'వింటున్నాను...',
      understanding: 'మీ ప్రశ్నను అర్థం చేసుకుంటున్నాను...',
      preparing: 'మీ సమాధానాన్ని సిద్ధం చేస్తున్నాను...',
      speaking: 'మాట్లాడుతున్నాను...',
      ended: 'సంభాషణ ముగిసింది',
      interruptHint: 'మధ్యలో ఆపి కొత్త ప్రశ్న అడగడానికి మైక్రోఫోన్‌ను నొక్కండి.',
      mute: 'మ్యూట్',
      unmute: 'అన్‌మ్యూట్',
      end: 'సంభాషణ ముగించు',
      repeat: 'మళ్లీ వినండి',
      typeInstead: 'బదులుగా టైప్ చేయండి (యాక్సెసిబిలిటీ ఎంపిక)',
      send: 'అడగండి',
      aiDisclaimer: 'VoiceSahay ఒక AI సహాయకుడు — అధికారిక ప్రభుత్వ ప్రతినిధి కాదు. OTPలు, బ్యాంక్ PINలు లేదా ఆధార్ ధృవీకరణ వివరాలను ఎప్పుడూ పంచుకోవద్దు.',
    },
  },
  hi: {
    brandTagline: 'सरकारी मदद। बस एक बातचीत दूर।',
    nav: {
      home: 'होम',
      schemes: 'योजनाएं देखें',
      howItWorks: 'यह कैसे काम करता है',
      about: 'हमारे बारे में',
      talkToAi: 'AI से बात करें',
    },
    hero: {
      label: 'AI-संचालित सरकारी सहायता',
      heading: 'सरकारी मदद, बस एक बातचीत दूर।',
      subheading:
        'अपनी भाषा में बोलें। अपने अधिकार समझें। अपने लिए उपलब्ध लाभ और सहायता खोजें।',
      primaryCta: 'बातचीत शुरू करें',
      secondaryCta: 'योजनाएं देखें',
      demoHint: 'VoiceSahay कैसे काम करता है, सुनने के लिए टैप करें',
    },
    audiencesTitle: 'VoiceSahay किनकी मदद करता है',
    audiencesSubtitle:
      'जटिल वेबसाइटों और लंबे फॉर्म की परेशानी के बिना सरल और स्पष्ट आवाज़ में मार्गदर्शन।',
    howTitle: 'VoiceSahay कैसे मदद करता है',
    howSubtitle: 'आपके सवाल से आधिकारिक अगले कदम तक तीन सरल चरण।',
    steps: [
      {
        title: 'बोलें',
        description: 'अंग्रेज़ी, तेलुगु या हिंदी में अपना सवाल सहजता से पूछें।',
      },
      {
        title: 'समझें',
        description: 'VoiceSahay सत्यापित सरकारी जानकारी खोजता है और केवल सरल अगले सवाल पूछता है।',
      },
      {
        title: 'मार्गदर्शन पाएं',
        description: 'पात्रता, ज़रूरी दस्तावेज़ और आधिकारिक वेबसाइट लिंक सरल भाषा में सुनें।',
      },
    ],
    finalCtaHeading: 'हर किसी को सरकारी सहायता का अधिकार है।',
    finalCtaSubtitle: 'एक शांत, निजी वॉइस बातचीत शुरू करें या सत्यापित योजनाएं अपनी गति से देखें।',
    voice: {
      tapToStart: 'बात करने के लिए टैप करें',
      requestingMic: 'माइक्रोफ़ोन अनुमति ली जा रही है...',
      listening: 'सुन रहा हूँ...',
      understanding: 'आपका सवाल समझ रहा हूँ...',
      preparing: 'आपका जवाब तैयार कर रहा हूँ...',
      speaking: 'बोल रहा हूँ...',
      ended: 'बातचीत समाप्त हुई',
      interruptHint: 'बीच में रोककर नया सवाल पूछने के लिए माइक्रोफ़ोन टैप करें।',
      mute: 'म्यूट',
      unmute: 'अनम्यूट',
      end: 'बातचीत समाप्त करें',
      repeat: 'दोहराएं',
      typeInstead: 'बोलने के बजाय लिखें (सुगम्यता विकल्प)',
      send: 'पूछें',
      aiDisclaimer: 'VoiceSahay एक AI सहायक है — आधिकारिक सरकारी प्रतिनिधि नहीं। OTP, बैंक PIN या आधार प्रमाणीकरण विवरण कभी साझा न करें।',
    },
  },
} as const;

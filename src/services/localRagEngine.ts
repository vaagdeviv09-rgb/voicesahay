import { INDIAN_STATES, VERIFIED_SCHEMES } from '../data/schemes.ts';
import type {
  BeneficiaryCategory,
  ChatRequest,
  ChatResponse,
  GovernmentScheme,
  Language,
  SchemeReference,
} from '../types/index.ts';

const SENSITIVE_PATTERN =
  /\b(otp|one time password|pin|atm pin|cvv|password|bank password|mpin|aadhaar otp|biometric)\b/i;

function detectState(text: string): string | undefined {
  const lower = text.toLowerCase();
  const stateAliases: Array<[string, string[]]> = [
    ['Andhra Pradesh', ['andhra pradesh', 'andhra', 'ap', 'ఆంధ్రప్రదేశ్', 'ఆంధ్ర', 'आंध्र प्रदेश']],
    ['Telangana', ['telangana', 'hyderabad', 'ts', 'తెలంగాణ', 'तेलंगाना']],
    ['Karnataka', ['karnataka', 'bengaluru', 'bangalore', 'కర్ణాటక', 'कर्नाटक']],
    ['Maharashtra', ['maharashtra', 'mumbai', 'pune', 'మహారాష్ట్ర', 'महाराष्ट्र']],
    ['Tamil Nadu', ['tamil nadu', 'chennai', 'తమిళనాడు', 'तमिलनाडु']],
    ['Kerala', ['kerala', 'కేరళ', 'केरल']],
    ['Uttar Pradesh', ['uttar pradesh', 'up', 'उत्तर प्रदेश']],
    ['Bihar', ['bihar', 'बिहार']],
    ['West Bengal', ['west bengal', 'kolkata', 'पश्चिम बंगाल']],
    ['Rajasthan', ['rajasthan', 'राजस्थान']],
    ['Gujarat', ['gujarat', 'गुजरात']],
    ['Madhya Pradesh', ['madhya pradesh', 'मध्य प्रदेश']],
    ['Odisha', ['odisha', 'orissa', 'ओडिशा']],
    ['Delhi (NCT)', ['delhi', 'दिल्ली']],
  ];

  for (const [canonical, aliases] of stateAliases) {
    if (aliases.some((alias) => lower.includes(alias))) return canonical;
  }

  for (const st of INDIAN_STATES) {
    if (st !== 'All India' && lower.includes(st.toLowerCase())) return st;
  }
  return undefined;
}

function detectCategory(text: string): BeneficiaryCategory | undefined {
  const lower = text.toLowerCase();
  if (
    /(child|son|daughter|kid|student|school|class 9|class 10|పిల్ల|కొడుకు|కూతురు|విద్యార్థి|बच्चे|बेटी|बेटा|छात्र)/.test(
      lower
    ) &&
    /(disab|divyang|handicap|autism|cerebral|udid|scholarship|వైకల్య|దివ్యాంగ|స్కాలర్|दिव्यांग|ऑटिज्म|छात्रवृत्ति)/.test(
      lower
    )
  ) {
    return 'children-with-disabilities';
  }
  if (/(senior|old age|elderly|retired|60|70|80|grandfather|grandmother|వృద్ధ|పెద్దవా|బుజుర్గ|वरिष्ठ|बुजुर्ग|वृद्धा)/.test(lower)) {
    return 'senior-citizens';
  }
  if (/(disab|divyang|wheelchair|hearing|udid|sadarem|prosthes|blind|వైకల్య|దివ్యాంగ|వీల్|दिव्यांग|विकलांग|व्हीलचेयर)/.test(lower)) {
    return 'persons-with-disabilities';
  }
  if (/(woman|women|mother|pregnant|maternity|widow|girl|lady|wife|మహిళ|గర్భిణి|వితంతు|ఆడపిల్ల|महिला|गर्भवती|विधवा|माता|बेटी)/.test(lower)) {
    return 'women';
  }
  return undefined;
}

export function retrieveRelevantSchemes(
  query: string,
  state?: string,
  category?: BeneficiaryCategory,
  limit = 4
): GovernmentScheme[] {
  const lower = query.toLowerCase();
  const scored = VERIFIED_SCHEMES.map((scheme) => {
    let score = 0;

    if (category && scheme.categories.includes(category)) score += 6;
    if (state) {
      if (scheme.states.includes(state)) score += 8;
      else if (scheme.states.includes('All India')) score += 2;
      else score -= 4;
    }

    for (const kw of scheme.keywords) {
      if (lower.includes(kw.toLowerCase())) score += 5;
    }

    const tokens = lower
      .split(/\s+/)
      .map((t) => t.replace(/[^a-z0-9\u0C00-\u0C7F\u0900-\u097F]/gi, ''))
      .filter((t) => t.length > 2);

    const textBlob = `${scheme.name.en} ${scheme.shortDescription.en} ${scheme.assistanceTypes.join(' ')}`.toLowerCase();
    for (const token of tokens) {
      if (textBlob.includes(token)) score += 1.5;
    }

    return { scheme, score };
  });

  return scored
    .filter((entry) => entry.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.scheme);
}

function toRefs(schemes: GovernmentScheme[], language: Language): SchemeReference[] {
  return schemes.map((s) => ({
    id: s.id,
    name: s.name[language] || s.name.en,
    level: s.level,
    officialUrl: s.officialUrl,
    summary: s.shortDescription[language] || s.shortDescription.en,
  }));
}

export function generateContextualDemoReply(request: ChatRequest): ChatResponse {
  const { message, language, history, context } = request;
  const combinedHistory = [...history.map((h) => h.text), message].join(' ');
  const detectedState = context?.state || detectState(message) || detectState(combinedHistory);
  const detectedCategory = context?.category || detectCategory(message) || detectCategory(combinedHistory);
  const lower = message.toLowerCase();

  // Safety guard: Never accept OTP / PIN / credentials
  if (SENSITIVE_PATTERN.test(message) && /\b\d{4,6}\b/.test(message)) {
    const replies: Record<Language, string> = {
      en: 'Please stop and do not share OTPs, bank PINs, passwords, or Aadhaar authentication details with Suvidha Ai or anyone over a call. Suvidha Ai never needs those details to guide you. Tell me only your state and the type of government help you are looking for.',
      te: 'దయచేసి OTPలు, బ్యాంక్ PINలు, పాస్‌వర్డ్‌లు లేదా ఆధార్ ధృవీకరణ వివరాలను Suvidha Ai తో లేదా ఎవరితోనూ పంచుకోవద్దు. మార్గదర్శనం చేయడానికి మాకు ఆ వివరాలు అవసరం లేదు. దయచేసి మీ రాష్ట్రం మరియు మీకు కావాల్సిన ప్రభుత్వ సహాయం గురించి మాత్రమే చెప్పండి.',
      hi: 'कृपया रुकें और OTP, बैंक PIN, पासवर्ड या आधार प्रमाणीकरण विवरण Suvidha Ai या किसी के भी साथ साझा न करें। मार्गदर्शन के लिए हमें इन विवरणों की आवश्यकता नहीं है। कृपया केवल अपना राज्य और जिस प्रकार की सरकारी मदद चाहिए, वही बताएं।',
    };
    return {
      reply: replies[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: [],
      followUpSuggestions:
        language === 'te'
          ? ['వృద్ధాప్య పెన్షన్ వివరాలు', 'మహిళల ఆర్థిక సహాయ పథకాలు']
          : language === 'hi'
          ? ['वृद्धावस्था पेंशन की जानकारी', 'महिलाओं के लिए सहायता योजनाएं']
          : ['Check old age pension rules', 'Women financial assistance'],
      safetyNotice: true,
    };
  }

  // Case 1: Pension delay or pension arrival inquiry (persists cleanly across state follow-ups)
  const isNewUnrelatedTopic =
    /(child|son|daughter|kid|scholarship|udid|maternity|pregnant|ujjwala|lpg|business|loan|sukanya|ayushman|70\+|పిల్ల|స్కాలర్|గర్భిణి|గ్యాస్|बच्चे|छात्रवृत्ति|गर्भवती|उज्ज्वला|आयुष्मान)/.test(
      lower
    );
  const hadPensionInHistory =
    !isNewUnrelatedTopic &&
    history.some(
      (h) =>
        /(pension|పెన్షన్|पेंशन)/.test(h.text.toLowerCase()) &&
        /(not arrived|delay|late|pending|రాలేదు|ఆలస్యం|नहीं आई|देरी|रुकी|payment status|which state)/.test(
          h.text.toLowerCase()
        )
    );
  const isPensionQuery =
    hadPensionInHistory ||
    (/(pension|పెన్షన్|पेंशन)/.test(lower) &&
      /(not arrived|delay|late|pending|arrive|payment|status|రాలేదు|ఆలస్యం|డబ్బు|नहीं आई|देरी|रुकी|किस्त)/.test(
        lower
      ));

  // Handle follow-up for documents to carry on pension delay
  if (
    isPensionQuery &&
    /(document|paper|carry|bring|పత్రాలు|కాగితాలు|दस्तावेज़|कागज़)/.test(lower)
  ) {
    const docReply: Record<Language, string> = {
      en: `When visiting your local Gram Panchayat, Ward Sachivalayam, BDO, or Municipal office for a delayed pension${detectedState ? ` in ${detectedState}` : ''}, carry: (1) your Aadhaar card, (2) bank or post office passbook showing DBT/Aadhaar link status, (3) ration card or pension ID/acknowledgement slip, and (4) your active mobile number for verification. Remember: never share your bank PIN or OTP with anyone.`,
      te: `${detectedState ? `${detectedState} లో ` : ''}పెన్షన్ ఆలస్యం కోసం మీ గ్రామ/వార్డు సచివాలయం, BDO లేదా మున్సిపల్ కార్యాలయానికి వెళ్లేటప్పుడు తీసుకెళ్లాల్సినవి: (1) ఆధార్ కార్డ్, (2) DBT/ఆధార్ లింక్ ఉన్న బ్యాంక్ లేదా పోస్టాఫీస్ పాస్‌బుక్, (3) రేషన్ కార్డ్ లేదా పెన్షన్ ID స్లిప్, (4) మీ మొబైల్ నంబర్. గుర్తుంచుకోండి: బ్యాంక్ PIN లేదా OTP ఎవరితోనూ పంచుకోవద్దు.`,
      hi: `${detectedState ? `${detectedState} में ` : ''}रुकी हुई पेंशन के लिए स्थानीय ग्राम पंचायत, बीडीओ या नगर पालिका कार्यालय जाते समय ये साथ रखें: (1) आधार कार्ड, (2) बैंक या डाकघर पासबुक (DBT लिंकिंग जांच हेतु), (3) राशन कार्ड या पेंशन आईडी/पावती पर्ची, और (4) आपका मोबाइल नंबर। याद रखें: किसी को भी बैंक PIN या OTP कभी न बताएं।`,
    };
    return {
      reply: docReply[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(
        retrieveRelevantSchemes(`pension ${detectedState ?? ''}`, detectedState, detectedCategory, 2),
        language
      ),
      followUpSuggestions:
        language === 'te'
          ? ['ఆయుష్మాన్ 70+ ఆరోగ్య బీమా', 'దివ్యాంగుల సహాయం']
          : language === 'hi'
          ? ['आयुष्मान 70+ स्वास्थ्य बीमा', 'दिव्यांग सहायता योजनाएं']
          : ['Tell me about Ayushman 70+', 'Schemes for women'],
      detectedContext: { state: detectedState, category: detectedCategory ?? 'senior-citizens', topic: 'pension-delay' },
    };
  }

  if (isPensionQuery) {
    const pensionSchemes = retrieveRelevantSchemes(
      `${message} pension ${detectedState ?? ''}`,
      detectedState,
      detectedCategory,
      3
    );

    if (!detectedState) {
      const replyMap: Record<Language, string> = {
        en: 'I cannot check your personal pension payment status because I do not have access to government payment systems. However, I can guide you on the right official portal and common reasons for delays. First, which state do you live in, and is this an old age, widow, or disability pension?',
        te: 'ప్రభుత్వ చెల్లింపు వ్యవస్థలకు నాకు యాక్సెస్ లేదు కాబట్టి మీ వ్యక్తిగత పెన్షన్ స్థితిని నేను చూడలేను. కానీ సరైన అధికారిక పోర్టల్ మరియు ఆలస్యానికి సాధారణ కారణాలను నేను వివరించగలను. ముందుగా, మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారు? ఇది వృద్ధాప్య, వితంతు లేదా వైకల్య పెన్షనా?',
        hi: 'मेरे पास सरकारी भुगतान प्रणालियों की पहुंच नहीं है, इसलिए मैं आपकी व्यक्तिगत पेंशन स्थिति नहीं देख सकता। लेकिन मैं आपको सही आधिकारिक पोर्टल और देरी के सामान्य कारण बता सकता हूँ। सबसे पहले, आप किस राज्य में रहते हैं, और यह वृद्धावस्था, विधवा या दिव्यांगता पेंशन है?',
      };
      return {
        reply: replyMap[language],
        language,
        mode: 'demo',
        provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
        recommendedSchemes: toRefs(pensionSchemes, language),
        followUpSuggestions:
          language === 'te'
            ? ['నేను ఆంధ్రప్రదేశ్‌లో ఉంటాను', 'నేను తెలంగాణలో ఉంటాను', 'కేంద్ర NSAP పెన్షన్']
            : language === 'hi'
            ? ['मैं आंध्र प्रदेश में रहता हूँ', 'मैं महाराष्ट्र में रहता हूँ', 'केंद्रीय NSAP पेंशन']
            : ['I live in Andhra Pradesh', 'I live in Telangana', 'It is a central NSAP pension'],
        detectedContext: { category: detectedCategory ?? 'senior-citizens', topic: 'pension-delay' },
      };
    }

    const portalHint =
      detectedState === 'Andhra Pradesh'
        ? 'sspensions.ap.gov.in (or your Village / Ward Sachivalayam)'
        : detectedState === 'Telangana'
        ? 'cheyutha.telangana.gov.in (or your local Mandal / Municipal office)'
        : 'nsap.nic.in, the UMANG app, or your state social security pension portal';

    const replyMap: Record<Language, string> = {
      en: `I understand you are asking about a delayed pension in ${detectedState}. I cannot see live personal payment records, so please check directly at ${portalHint}. Common verified reasons for pension delays include pending e-KYC or life certificate verification, Aadhaar-to-bank DBT/NPCI mapping issues, bank account dormancy, or monthly batch processing delays. Would you like me to explain the documents to carry when visiting your local office?`,
      te: `${detectedState} లో ఆలస్యమైన పెన్షన్ గురించి మీరు అడుగుతున్నారని అర్థమైంది. నేను ప్రత్యక్ష చెల్లింపు రికార్డులను చూడలేను కాబట్టి దయచేసి ${portalHint} లో తనిఖీ చేయండి. ఆలస్యానికి సాధారణ కారణాలు: పెండింగ్ e-KYC లేదా లైఫ్ సర్టిఫికెట్, బ్యాంక్ ఖాతాకు ఆధార్ DBT/NPCI లింక్ సమస్య, ఖాతా నిష్క్రియంగా ఉండటం, లేదా నెలవారీ ప్రాసెసింగ్ ఆలస్యం. మీ స్థానిక కార్యాలయానికి వెళ్లేటప్పుడు తీసుకెళ్లాల్సిన పత్రాల గురించి చెప్పమంటారా?`,
      hi: `मैं समझ गया कि आप ${detectedState} में रुकी हुई पेंशन के बारे में पूछ रहे हैं। मैं आपके निजी भुगतान रिकॉर्ड नहीं देख सकता, इसलिए कृपया सीधे ${portalHint} पर जांच करें। देरी के सामान्य कारण हैं: लंबित e-KYC या जीवन प्रमाण पत्र, बैंक खाते से आधार DBT/NPCI लिंकिंग की समस्या, निष्क्रिय बैंक खाता या मासिक प्रोसेसिंग देरी। क्या आप जानना चाहेंगे कि स्थानीय कार्यालय में कौन से दस्तावेज़ ले जाएं?`,
    };

    return {
      reply: replyMap[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(pensionSchemes, language),
      followUpSuggestions:
        language === 'te'
          ? ['అవసరమైన పత్రాలు చెప్పండి', 'ఆయుష్మాన్ 70+ ఆరోగ్య బీమా']
          : language === 'hi'
          ? ['ज़रूरी दस्तावेज़ बताएं', 'आयुष्मान 70+ स्वास्थ्य बीमा']
          : ['What documents should I carry?', 'Tell me about Ayushman 70+'],
      detectedContext: { state: detectedState, category: detectedCategory ?? 'senior-citizens', topic: 'pension-delay' },
    };
  }

  // Case 2: Child with disability / scholarship / UDID
  if (
    detectedCategory === 'children-with-disabilities' ||
    /(child|son|daughter|kid|student|disabled child|పిల్ల|బాల|విద్యార్థి|बच्चे|बच्चा|छात्र)/.test(lower)
  ) {
    const schemes = retrieveRelevantSchemes('child disability scholarship udid adip niramaya', detectedState, 'children-with-disabilities', 4);
    const replyMap: Record<Language, string> = {
      en: 'For a child with a disability, the first helpful step is applying for a Unique Disability ID (UDID) card at swavlambancard.gov.in, because most schemes use it. Once you have 40% or more disability certification, your child may qualify for Pre-Matric (Class 9–10) or Post-Matric scholarships on scholarships.gov.in (for family income up to ₹2.5 lakh/year), assistive devices under the ADIP scheme, and up to ₹1 lakh health insurance under Niramaya for autism, cerebral palsy, intellectual, or multiple disabilities. How old is your child, and which state do you live in?',
      te: 'దివ్యాంగుడైన బిడ్డ కోసం మొదటి ముఖ్యమైన దశ swavlambancard.gov.in లో యూనిక్ డిసేబిలిటీ ఐడి (UDID) కార్డ్ కోసం దరఖాస్తు చేసుకోవడం. 40% లేదా అంతకంటే ఎక్కువ వైకల్య ధృవీకరణ ఉంటే, ఏడాదికి ₹2.5 లక్షల లోపు ఆదాయం ఉన్న కుటుంబాలకు scholarships.gov.in లో ప్రీ-మెట్రిక్ మరియు పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్‌లు, ADIP కింద సహాయక పరికరాలు, మరియు ఆటిజం లేదా సెరెబ్రల్ పాల్సీ వంటి పరిస్థితులకు నిరామయ కింద ₹1 లక్ష ఆరోగ్య బీమా లభిస్తాయి. మీ బిడ్డ వయస్సు ఎంత, మీరు ఏ రాష్ట్రంలో ఉంటారు?',
      hi: 'दिव्यांग बच्चे के लिए सबसे पहला उपयोगी कदम swavlambancard.gov.in पर यूडीआईडी (UDID) कार्ड के लिए आवेदन करना है। 40% या अधिक दिव्यांगता प्रमाण पत्र होने पर, ₹2.5 लाख/वर्ष तक की पारिवारिक आय वाले छात्र scholarships.gov.in पर प्री-मैट्रिक और पोस्ट-मैट्रिक छात्रवृत्ति, ADIP योजना के तहत सहायक उपकरण, और ऑटिज्म, सेरेब्रल पाल्सी या बहु-दिव्यांगता के लिए निरामय के तहत ₹1 लाख स्वास्थ्य बीमा के पात्र हो सकते हैं। आपके बच्चे की उम्र कितनी है और आप किस राज्य में रहते हैं?',
    };
    return {
      reply: replyMap[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(schemes, language),
      followUpSuggestions:
        language === 'te'
          ? ['UDID కార్డ్ ఎలా అప్లై చేయాలి?', 'ADIP సహాయక పరికరాలు']
          : language === 'hi'
          ? ['UDID कार्ड के लिए कैसे आवेदन करें?', 'ADIP सहायक उपकरण']
          : ['How do I apply for a UDID card?', 'Tell me about assistive devices'],
      detectedContext: { state: detectedState, category: 'children-with-disabilities', topic: 'child-disability' },
    };
  }

  // Case 3: Women welfare & financial assistance
  if (detectedCategory === 'women') {
    const schemes = retrieveRelevantSchemes(`women financial assistance maternity widow ${detectedState ?? ''}`, detectedState, 'women', 4);
    if (!detectedState) {
      const replyMap: Record<Language, string> = {
        en: 'Several verified central schemes support women — including PMMVY for maternity benefits (₹5,000 for the first child, ₹6,000 for a second girl child), Pradhan Mantri Ujjwala Yojana for clean cooking gas, IGNWPS for eligible widows, Sukanya Samriddhi Yojana for a girl child’s savings, and Stand-Up India for business loans. States also run monthly financial assistance schemes. Which state do you live in, and what kind of help matters most right now?',
        te: 'మహిళల కోసం అనేక ధృవీకరించిన కేంద్ర పథకాలు ఉన్నాయి — ప్రసూతి సహాయం కోసం PMMVY (మొదటి బిడ్డకు ₹5,000, రెండవ ఆడపిల్లకు ₹6,000), LPG కోసం ఉజ్వల యోజన, వితంతువులకు IGNWPS, ఆడపిల్లల పొదుపు కోసం సుకన్య సమృద్ధి యోజన మరియు వ్యాపార రుణాలకు స్టాండ్-అప్ ఇండియా. రాష్ట్రాలు కూడా నెలవారీ సహాయ పథకాలను అందిస్తాయి. మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారు, మీకు ప్రస్తుతం ఏ సహాయం ముఖ్యం?',
        hi: 'महिलाओं के लिए कई सत्यापित केंद्रीय योजनाएं हैं — मातृत्व लाभ के लिए PMMVY (पहले बच्चे पर ₹5,000, दूसरी बेटी पर ₹6,000), गैस कनेक्शन के लिए उज्ज्वला योजना, विधवाओं के लिए IGNWPS, बेटी की बचत के लिए सुकन्या समृद्धि योजना और व्यवसाय ऋण के लिए स्टैंड-अप इंडिया। राज्य भी मासिक सहायता योजनाएं चलाते हैं। आप किस राज्य में रहती हैं और आपको किस प्रकार की सहायता चाहिए?',
      };
      return {
        reply: replyMap[language],
        language,
        mode: 'demo',
        provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
        recommendedSchemes: toRefs(schemes, language),
        followUpSuggestions:
          language === 'te'
            ? ['నేను కర్ణాటకలో ఉంటాను', 'ప్రసూతి సహాయ పథకాలు']
            : language === 'hi'
            ? ['मैं महाराष्ट्र में रहती हूँ', 'मातृत्व सहायता योजना']
            : ['I live in Karnataka', 'I live in Maharashtra', 'Tell me about maternity support'],
        detectedContext: { category: 'women', topic: 'women-welfare' },
      };
    }

    const replyMap: Record<Language, string> = {
      en: `Based on your state (${detectedState}), I have matched relevant central and state women’s welfare schemes shown below. Eligibility rules such as income limits, ration card type, and e-KYC vary, so please verify directly on the linked official portal before applying. Would you like step-by-step documents and application help for one of these schemes?`,
      te: `మీ రాష్ట్రం (${detectedState}) ఆధారంగా క్రింద సంబంధిత కేంద్ర మరియు రాష్ట్ర మహిళా సంక్షేమ పథకాలను చూపించాను. ఆదాయ పరిమితులు, రేషన్ కార్డ్ మరియు e-KYC నియమాలు మారవచ్చు కాబట్టి దరఖాస్తు చేసే ముందు అధికారిక పోర్టల్‌లో ధృవీకరించండి. వీటిలో ఏదైనా ఒక పథకం పత్రాలు మరియు దరఖాస్తు దశలు చెప్పమంటారా?`,
      hi: `आपके राज्य (${detectedState}) के आधार पर मैंने नीचे संबंधित केंद्रीय और राज्य महिला कल्याण योजनाएं सूचीबद्ध की हैं। आय सीमा, राशन कार्ड और e-KYC नियम भिन्न हो सकते हैं, इसलिए आवेदन से पहले आधिकारिक पोर्टल पर जांच अवश्य करें। क्या आप किसी एक योजना के दस्तावेज़ और आवेदन प्रक्रिया जानना चाहेंगी?`,
    };
    return {
      reply: replyMap[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(schemes, language),
      followUpSuggestions:
        language === 'te'
          ? ['దరఖాస్తు పత్రాలు చూపండి', 'వితంతు పెన్షన్ పథకాలు']
          : language === 'hi'
          ? ['आवेदन के दस्तावेज़ बताएं', 'विधवा पेंशन योजना']
          : ['What documents do I need?', 'Tell me about widow pension'],
      detectedContext: { state: detectedState, category: 'women', topic: 'women-welfare' },
    };
  }

  // Case 4: Senior Citizens or Persons with Disabilities
  if (detectedCategory === 'senior-citizens' || detectedCategory === 'persons-with-disabilities') {
    const schemes = retrieveRelevantSchemes(`${message} ${detectedState ?? ''}`, detectedState, detectedCategory, 4);
    const labelEn = detectedCategory === 'senior-citizens' ? 'senior citizens' : 'persons with disabilities';
    const replyMap: Record<Language, string> = {
      en: `Here are verified government support options for ${labelEn}${detectedState ? ` in ${detectedState}` : ''}. I have included pensions, healthcare coverage, and assistive device programs with official portal links below. Please confirm current state top-ups and income requirements on the official portal. Would you like me to explain how to apply for one of these?`,
      te: `${detectedState ? `${detectedState} లోని ` : ''}ఈ వర్గం కోసం ధృవీకరించిన ప్రభుత్వ సహాయ పథకాలను క్రింద చూపించాను. పెన్షన్లు, ఆరోగ్య బీమా మరియు సహాయక పరికరాల అధికారిక లింకులు ఉన్నాయి. తాజా రాష్ట్ర నియమాలను అధికారిక పోర్టల్‌లో ధృవీకరించండి. వీటిలో ఒకదానికి ఎలా దరఖాస్తు చేయాలో చెప్పమంటారా?`,
      hi: `${detectedState ? `${detectedState} में ` : ''}इन सत्यापित सरकारी सहायता योजनाओं को नीचे देखें। इनमें पेंशन, स्वास्थ्य कवरेज और सहायक उपकरण कार्यक्रमों के आधिकारिक लिंक शामिल हैं। कृपया वर्तमान राज्य नियम आधिकारिक पोर्टल पर जांचें। क्या मैं किसी एक में आवेदन करने का तरीका बताऊं?`,
    };
    return {
      reply: replyMap[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(schemes, language),
      followUpSuggestions:
        language === 'te'
          ? ['ఆరోగ్య బీమా వివరాలు', 'ఎలా దరఖాస్తు చేయాలి?']
          : language === 'hi'
          ? ['स्वास्थ्य बीमा की जानकारी', 'आवेदन कैसे करें?']
          : ['Tell me about healthcare benefits', 'How do I apply step by step?'],
      detectedContext: { state: detectedState, category: detectedCategory },
    };
  }

  // Case 5: General scheme discovery assessment (ask 1 simple question at a time)
  const matched = retrieveRelevantSchemes(message, detectedState, undefined, 3);
  if (matched.length > 0 && message.trim().split(/\s+/).length > 3) {
    const replyMap: Record<Language, string> = {
      en: 'I found a few verified government schemes related to your question. To narrow down the best options for you, could you tell me which state you live in?',
      te: 'మీ ప్రశ్నకు సంబంధించిన కొన్ని ధృవీకరించిన ప్రభుత్వ పథకాలు కనిపించాయి. మీకు అత్యంత సరైన వాటిని ఎంచుకోవడానికి, మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారో చెప్పగలరా?',
      hi: 'मुझे आपके सवाल से जुड़ी कुछ सत्यापित सरकारी योजनाएं मिली हैं। आपके लिए सबसे सही योजनाएं चुनने हेतु, क्या आप बता सकते हैं कि आप किस राज्य में रहते हैं?',
    };
    return {
      reply: replyMap[language],
      language,
      mode: 'demo',
      provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
      recommendedSchemes: toRefs(matched, language),
      followUpSuggestions:
        language === 'te'
          ? ['నేను సీనియర్ సిటిజన్', 'మహిళల పథకాలు', 'దివ్యాంగుల సహాయం']
          : language === 'hi'
          ? ['मैं वरिष्ठ नागरिक हूँ', 'महिलाओं की योजनाएं', 'दिव्यांग सहायता']
          : ['I am a senior citizen', 'Schemes for women', 'Support for a child with disability'],
    };
  }

  const defaultReply: Record<Language, string> = {
    en: 'Hello, I am Suvidha Ai, your AI government assistance guide. I can help you explore verified pensions, women’s welfare, scholarships, healthcare, and disability benefits. To begin, tell me in your own words who needs help — for example, a senior citizen, a woman, a child with a disability, or a person with a disability.',
    te: 'నమస్కారం, నేను Suvidha Ai — మీ AI ప్రభుత్వ సహాయ మార్గదర్శిని. పెన్షన్లు, మహిళా సంక్షేమం, స్కాలర్‌షిప్‌లు, ఆరోగ్య బీమా మరియు వైకల్య ప్రయోజనాల గురించి నేను సులభంగా వివరించగలను. ముందుగా ఎవరికి సహాయం కావాలో చెప్పండి — ఉదాహరణకు సీనియర్ సిటిజన్, మహిళ, దివ్యాంగ బిడ్డ, లేదా దివ్యాంగ వ్యక్తి.',
    hi: 'नमस्ते, मैं Suvidha Ai हूँ — आपका AI सरकारी सहायता मार्गदर्शक। मैं आपको सत्यापित पेंशन, महिला कल्याण, छात्रवृत्ति, स्वास्थ्य बीमा और दिव्यांग लाभ खोजने में मदद कर सकता हूँ। शुरू करने के लिए बताएं कि किसे मदद चाहिए — जैसे वरिष्ठ नागरिक, महिला, दिव्यांग बच्चा या दिव्यांग व्यक्ति।',
  };

  return {
    reply: defaultReply[language],
    language,
    mode: 'demo',
    provider: 'Suvidha Ai Verified RAG Guide (Demo Mode)',
    recommendedSchemes: [],
    followUpSuggestions:
      language === 'te'
        ? ['నా పెన్షన్ ఇంకా రాలేదు', 'మహిళల ఆర్థిక సహాయం', 'నా దివ్యాంగ బిడ్డకు స్కాలర్‌షిప్']
        : language === 'hi'
        ? ['मेरी पेंशन अभी तक नहीं आई', 'महिलाओं के लिए वित्तीय सहायता', 'मेरे दिव्यांग बच्चे के लिए छात्रवृत्ति']
        : [
            'My pension hasn’t arrived yet',
            'Financial assistance schemes for women',
            'Scholarships for my child with a disability',
          ],
  };
}

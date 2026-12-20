import { LanguageCode, ShortLangCode } from '../types/saarthi';

export interface UIStrings {
  appName: string;
  navChat: string;
  navModels: string;
  navKnowledge: string;
  navTests: string;
  newChat: string;
  clearChat: string;
  askPlaceholder: string;
  send: string;
  stop: string;
  listening: string;
  transcribing: string;
  thinking: string;
  speaking: string;
  idle: string;
  finished: string;
  autoSpeak: string;
  muted: string;
  replay: string;
  stopAudio: string;
  moreDetails: string;
  autoSubmitVoice: string;
  reviewBeforeSend: string;
  offlineReady: string;
  setupNeeded: string;
  offlineMode: string;
  onlineMode: string;
  uploadDoc: string;
  openCamera: string;
  uploadImage: string;
  installApp: string;
  downloadAll: string;
  verifyNow: string;
  welcomeTitle: string;
  welcomeBody: string;
  suggestedPrompts: string[];
  modelMissingBanner: string;
  openModelManager: string;
  voiceMissingError: string;
  downloadVoice: string;
  micPermissionHint: string;
  localOnlyNote: string;
  catAll: string;
  catSchemes: string;
  catEducation: string;
  catHealth: string;
  catAgriculture: string;
  catTech: string;
  addKnowledgeTitle: string;
  saveDocument: string;
  cancel: string;
  exportOfflineStatus: string;
  detailConcise: string;
  detailDetailed: string;
}

const EN: UIStrings = {
  appName: 'Saarthi AI',
  navChat: 'Assistant',
  navModels: 'Offline Models',
  navKnowledge: 'Knowledge Base',
  navTests: 'Diagnostics',
  newChat: 'New Chat',
  clearChat: 'Clear Chat',
  askPlaceholder: 'Ask in Telugu, Hindi, English, or Tamil…',
  send: 'Send',
  stop: 'Stop',
  listening: 'Listening locally…',
  transcribing: 'Transcribing speech offline…',
  thinking: 'Generating answer locally…',
  speaking: 'Speaking…',
  idle: 'Ready when you are',
  finished: 'Answer complete',
  autoSpeak: 'Auto-Speak',
  muted: 'Muted',
  replay: 'Replay',
  stopAudio: 'Stop Voice',
  moreDetails: 'Explain in more detail',
  autoSubmitVoice: 'Auto-send voice',
  reviewBeforeSend: 'Edit voice text first',
  offlineReady: 'Offline Ready',
  setupNeeded: 'Setup Required',
  offlineMode: 'Offline',
  onlineMode: 'Online',
  uploadDoc: 'Document',
  openCamera: 'Camera',
  uploadImage: 'Image',
  installApp: 'Install App',
  downloadAll: 'Download All Required Models',
  verifyNow: 'Run Self-Test',
  welcomeTitle: 'Your offline multilingual guide',
  welcomeBody:
    'Ask by voice or text about government schemes, education, healthcare awareness, agriculture, and technology. Everything runs privately inside your browser after one-time model setup.',
  suggestedPrompts: [
    'What is artificial intelligence? Explain with examples.',
    'What government schemes are available for students?',
    'What is Python and where is it used?',
    'How does the human heart work?',
    'What is PM-KISAN and who can apply?',
  ],
  modelMissingBanner:
    'Local AI model is not downloaded yet. Open Offline Models to download and run the verification test before chatting.',
  openModelManager: 'Open Offline Models',
  voiceMissingError: 'Offline voice model for this language is not ready yet.',
  downloadVoice: 'Download Voice',
  micPermissionHint: 'Microphone runs locally in your browser. Requires HTTPS or localhost.',
  localOnlyNote: 'Zero cloud APIs · Conversations stay in IndexedDB on this device',
  catAll: 'All Topics',
  catSchemes: 'Government Schemes',
  catEducation: 'Education',
  catHealth: 'Healthcare',
  catAgriculture: 'Agriculture',
  catTech: 'Technology & GK',
  addKnowledgeTitle: 'Add Local Document',
  saveDocument: 'Save Locally',
  cancel: 'Cancel',
  exportOfflineStatus: 'Storage',
  detailConcise: 'Concise',
  detailDetailed: 'Detailed',
};

const TE: UIStrings = {
  ...EN,
  navChat: 'సహాయకుడు',
  navModels: 'ఆఫ్‌లైన్ మోడళ్లు',
  navKnowledge: 'విజ్ఞాన నిధి',
  navTests: 'పరీక్షలు',
  newChat: 'కొత్త చాట్',
  clearChat: 'చాట్ తుడిచివేయి',
  askPlaceholder: 'తెలుగు, హిందీ, ఇంగ్లీష్ లేదా తమిళంలో అడగండి…',
  send: 'పంపు',
  stop: 'ఆపు',
  listening: 'లోకల్‌గా వింటున్నాను…',
  transcribing: 'ఆఫ్‌లైన్‌లో టెక్స్ట్‌గా మారుస్తున్నాను…',
  thinking: 'సమాధానం సిద్ధం చేస్తున్నాను…',
  speaking: 'మాట్లాడుతున్నాను…',
  idle: 'మీ ప్రశ్నకు సిద్ధంగా ఉన్నాను',
  finished: 'సమాధానం పూర్తయింది',
  autoSpeak: 'స్వయంచాలక స్వరం',
  muted: 'మ్యూట్',
  replay: 'మళ్ళీ విను',
  stopAudio: 'స్వరం ఆపు',
  moreDetails: 'మరింత వివరంగా చెప్పండి',
  autoSubmitVoice: 'వాయిస్ నేరుగా పంపు',
  reviewBeforeSend: 'ముందుగా సరిదిద్దండి',
  offlineReady: 'ఆఫ్‌లైన్ సిద్ధం',
  setupNeeded: 'సెటప్ అవసరం',
  offlineMode: 'ఆఫ్‌లైన్',
  onlineMode: 'ఆన్‌లైన్',
  uploadDoc: 'పత్రం',
  openCamera: 'కెమెరా',
  uploadImage: 'చిత్రం',
  installApp: 'యాప్ ఇన్‌స్టాల్',
  downloadAll: 'అవసరమైన అన్ని మోడళ్లను డౌన్‌లోడ్ చేయండి',
  verifyNow: 'పరీక్ష నడపండి',
  welcomeTitle: 'మీ ఆఫ్‌లైన్ బహుభాషా మార్గదర్శి',
  welcomeBody:
    'ప్రభుత్వ పథకాలు, విద్య, ఆరోగ్య అవగాహన, వ్యవసాయం మరియు సాంకేతికత గురించి మాటల ద్వారా లేదా టెక్స్ట్ ద్వారా అడగండి. మోడల్ సెటప్ తర్వాత అన్నీ మీ పరికరంలోనే సురక్షితంగా పనిచేస్తాయి.',
  suggestedPrompts: [
    'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ అంటే ఏమిటి? ఉదాహరణలతో వివరించండి.',
    'విద్యార్థులకు అందుబాటులో ఉన్న ప్రభుత్వ పథకాలు ఏవి?',
    'పైథాన్ ప్రోగ్రామింగ్ అంటే ఏమిటి?',
    'మానవ గుండె ఎలా పనిచేస్తుంది?',
    'పీఎం కిసాన్ పథకం గురించి వివరించండి.',
  ],
  modelMissingBanner:
    'లోకల్ AI మోడల్ ఇంకా డౌన్‌లోడ్ కాలేదు. చాట్ చేసే ముందు ఆఫ్‌లైన్ మోడళ్ల విభాగంలో డౌన్‌లోడ్ చేసి పరీక్షించండి.',
  openModelManager: 'ఆఫ్‌లైన్ మోడళ్లను తెరవండి',
  voiceMissingError: 'ఈ భాషకు ఆఫ్‌లైన్ వాయిస్ మోడల్ ఇంకా సిద్ధంగా లేదు.',
  downloadVoice: 'వాయిస్ డౌన్‌లోడ్',
  micPermissionHint: 'మైక్రోఫోన్ మీ బ్రౌజర్‌లో లోకల్‌గా పనిచేస్తుంది (HTTPS లేదా localhost అవసరం).',
  localOnlyNote: 'క్లౌడ్ APIలు లేవు · సంభాషణలు ఈ పరికరంలోనే నిల్వ ఉంటాయి',
  catAll: 'అన్నీ',
  catSchemes: 'ప్రభుత్వ పథకాలు',
  catEducation: 'విద్య',
  catHealth: 'ఆరోగ్యం',
  catAgriculture: 'వ్యవసాయం',
  catTech: 'సాంకేతికత',
  addKnowledgeTitle: 'లోకల్ పత్రం జోడించండి',
  saveDocument: 'లోకల్‌గా సేవ్ చేయి',
  cancel: 'రద్దు',
  detailConcise: 'సంక్షిప్తం',
  detailDetailed: 'వివరంగా',
};

const HI: UIStrings = {
  ...EN,
  navChat: 'सहायक',
  navModels: 'ऑफ़लाइन मॉडल',
  navKnowledge: 'ज्ञान केंद्र',
  navTests: 'परीक्षण',
  newChat: 'नई चैट',
  clearChat: 'चैट साफ़ करें',
  askPlaceholder: 'तेलुगु, हिन्दी, अंग्रेज़ी या तमिल में पूछें…',
  send: 'भेजें',
  stop: 'रोकें',
  listening: 'स्थानीय रूप से सुन रहा हूँ…',
  transcribing: 'ऑफ़लाइन ट्रांसक्राइब कर रहा हूँ…',
  thinking: 'स्थानीय उत्तर तैयार हो रहा है…',
  speaking: 'बोल रहा हूँ…',
  idle: 'आपकी सहायता के लिए तैयार',
  finished: 'उत्तर पूर्ण हुआ',
  autoSpeak: 'ऑटो-स्पीक',
  muted: 'म्यूट',
  replay: 'दोबारा सुनें',
  stopAudio: 'आवाज़ रोकें',
  moreDetails: 'और विस्तार से बताएं',
  autoSubmitVoice: 'आवाज़ स्वतः भेजें',
  reviewBeforeSend: 'पहले टेक्स्ट जांचें',
  offlineReady: 'ऑफ़लाइन तैयार',
  setupNeeded: 'सेटअप आवश्यक',
  offlineMode: 'ऑफ़लाइन',
  onlineMode: 'ऑनलाइन',
  uploadDoc: 'दस्तावेज़',
  openCamera: 'कैमरा',
  uploadImage: 'छवि',
  installApp: 'ऐप इंस्टॉल करें',
  downloadAll: 'सभी आवश्यक मॉडल डाउनलोड करें',
  verifyNow: 'स्व-परीक्षण करें',
  welcomeTitle: 'आपका ऑफ़लाइन बहुभाषी मार्गदर्शक',
  welcomeBody:
    'सरकारी योजनाओं, शिक्षा, स्वास्थ्य जागरूकता, कृषि और तकनीक के बारे में बोलकर या लिखकर पूछें। एक बार मॉडल डाउनलोड करने के बाद सब कुछ आपके डिवाइस पर ही चलता है।',
  suggestedPrompts: [
    'आर्टिफिशियल इंटेलिजेंस क्या है? उदाहरण सहित समझाइए।',
    'छात्रों के लिए कौन-सी सरकारी योजनाएं उपलब्ध हैं?',
    'पायथन क्या है और इसका उपयोग कहां होता है?',
    'मानव हृदय कैसे काम करता है?',
    'पीएम किसान योजना क्या है और कौन आवेदन कर सकता है?',
  ],
  modelMissingBanner:
    'स्थानीय AI मॉडल अभी डाउनलोड नहीं हुआ है। कृपया पहले ऑफ़लाइन मॉडल अनुभाग से मॉडल डाउनलोड व सत्यापित करें।',
  openModelManager: 'ऑफ़लाइन मॉडल खोलें',
  voiceMissingError: 'इस भाषा के लिए ऑफ़लाइन आवाज़ मॉडल अभी तैयार नहीं है।',
  downloadVoice: 'आवाज़ डाउनलोड करें',
  micPermissionHint: 'माइक्रोफ़ोन आपके ब्राउज़र में स्थानीय रूप से चलता है (HTTPS या localhost आवश्यक)।',
  localOnlyNote: 'कोई क्लाउड API नहीं · बातचीत इसी डिवाइस पर सुरक्षित रहती है',
  catAll: 'सभी विषय',
  catSchemes: 'सरकारी योजनाएं',
  catEducation: 'शिक्षा',
  catHealth: 'स्वास्थ्य',
  catAgriculture: 'कृषि',
  catTech: 'तकनीक और ज्ञान',
  addKnowledgeTitle: 'स्थानीय दस्तावेज़ जोड़ें',
  saveDocument: 'स्थानीय सहेजें',
  cancel: 'रद्द करें',
  detailConcise: 'संक्षिप्त',
  detailDetailed: 'विस्तृत',
};

const TA: UIStrings = {
  ...EN,
  navChat: 'உதவியாளர்',
  navModels: 'ஆஃப்லைன் மாதிரிகள்',
  navKnowledge: 'அறிவுத் தளம்',
  navTests: 'சோதனைகள்',
  newChat: 'புதிய உரையாடல்',
  clearChat: 'வரலாறு அழி',
  askPlaceholder: 'தெலுங்கு, இந்தி, ஆங்கிலம் அல்லது தமிழில் கேளுங்கள்…',
  send: 'அனுப்பு',
  stop: 'நிறுத்து',
  listening: 'உள்ளூரில் கேட்கிறேன்…',
  transcribing: 'ஆஃப்லைனில் உரையாக மாற்றுகிறேன்…',
  thinking: 'பதில் தயாராகிறது…',
  speaking: 'பேசுகிறேன்…',
  idle: 'உங்கள் கேள்விக்குத் தயார்',
  finished: 'பதில் முடிந்தது',
  autoSpeak: 'தானியங்கி குரல்',
  muted: 'ஒலி முடக்கம்',
  replay: 'மீண்டும் கேள்',
  stopAudio: 'குரலை நிறுத்து',
  moreDetails: 'மேலும் விரிவாகக் கூறுக',
  autoSubmitVoice: 'குரல் நேரடி அனுப்பு',
  reviewBeforeSend: 'முதலில் திருத்துக',
  offlineReady: 'ஆஃப்லைன் தயார்',
  setupNeeded: 'அமைப்பு தேவை',
  offlineMode: 'ஆஃப்லைன்',
  onlineMode: 'ஆன்லைன்',
  uploadDoc: 'ஆவணம்',
  openCamera: 'கேமரா',
  uploadImage: 'படம்',
  installApp: 'செயலி நிறுவு',
  downloadAll: 'தேவையான மாதிரிகளைப் பதிவிறக்கு',
  verifyNow: 'சுய சோதனை',
  welcomeTitle: 'உங்கள் ஆஃப்லைன் பன்மொழி வழிகாட்டி',
  welcomeBody:
    'அரசு திட்டங்கள், கல்வி, சுகாதார விழிப்புணர்வு, வேளாண்மை மற்றும் தொழில்நுட்பம் குறித்து குரல் அல்லது உரை மூலம் கேளுங்கள்.',
  suggestedPrompts: [
    'செயற்கை நுண்ணறிவு என்றால் என்ன? எடுத்துக்காட்டுடன் விளக்குங்கள்.',
    'மாணவர்களுக்கான அரசு திட்டங்கள் எவை?',
    'பைதான் நிரலாக்கம் என்றால் என்ன?',
    'மனித இதயம் எவ்வாறு செயல்படுகிறது?',
  ],
  modelMissingBanner:
    'உள்ளூர் AI மாதிரி இன்னும் பதிவிறக்கப்படவில்லை. ஆஃப்லைன் மாதிரிகள் பக்கத்தில் பதிவிறக்கம் செய்து சரிபார்க்கவும்.',
  openModelManager: 'ஆஃப்லைன் மாதிரிகள் திற',
  voiceMissingError: 'இந்த மொழிக்கான ஆஃப்லைன் குரல் மாதிரி இன்னும் தயாராகவில்லை.',
  downloadVoice: 'குரல் பதிவிறக்கு',
  catAll: 'அனைத்தும்',
  catSchemes: 'அரசு திட்டங்கள்',
  catEducation: 'கல்வி',
  catHealth: 'சுகாதாரம்',
  catAgriculture: 'வேளாண்மை',
  catTech: 'தொழில்நுட்பம்',
  detailConcise: 'சுருக்கம்',
  detailDetailed: 'விரிவாக',
};

const MAP: Record<LanguageCode, UIStrings> = {
  'te-IN': TE,
  'hi-IN': HI,
  'en-IN': EN,
  'ta-IN': TA,
};

export function getUIStrings(code: LanguageCode): UIStrings {
  return MAP[code] ?? EN;
}

const TELUGU_RE = /[\u0C00-\u0C7F]/g;
const DEVANAGARI_RE = /[\u0900-\u097F]/g;
const TAMIL_RE = /[\u0B80-\u0BFF]/g;

const ROMAN_TELUGU_HINTS = [
  'emiti', 'enti', 'ela', 'evari', 'naaku', 'naku', 'cheppandi', 'vivarinchandi',
  'namaskaram', 'gurinchi', 'avunu', 'ledu', 'kavali', 'vidyarthulu', 'prabhutva',
  'pathakam', 'pathakalu', 'rythu', 'vyavasayam', 'arogyam', 'chaduvu',
];

const ROMAN_HINDI_HINTS = [
  'kya', 'hai', 'hain', 'kaise', 'kaun', 'batao', 'bataiye', 'samjhao', 'samjhaiye',
  'namaste', 'mujhe', 'yojana', 'chhatra', 'kisan', 'sarkar', 'sarkari', 'swasthya',
  'kheti', 'dastavez', 'patrata', 'labh', 'kahan', 'kyon', 'baare', 'mein',
];

const ROMAN_TAMIL_HINTS = [
  'enna', 'eppadi', 'sollunga', 'vilakkungal', 'vanakkam', 'thittam', 'maanavar',
  'arasaangam', 'vivasaayam', 'nalamaaga', 'enakku', 'kedaikkum',
];

export function detectLanguage(text: string, fallback: LanguageCode): LanguageCode {
  if (!text.trim()) return fallback;
  const teCount = (text.match(TELUGU_RE) || []).length;
  const hiCount = (text.match(DEVANAGARI_RE) || []).length;
  const taCount = (text.match(TAMIL_RE) || []).length;

  const maxScript = Math.max(teCount, hiCount, taCount);
  if (maxScript >= 2) {
    if (teCount === maxScript) return 'te-IN';
    if (hiCount === maxScript) return 'hi-IN';
    if (taCount === maxScript) return 'ta-IN';
  }

  // Check common romanized Telugu / Hindi / Tamil tokens if mostly Latin script
  const tokens = text.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (tokens.length > 0) {
    const score = (hints: string[]) => tokens.filter((t) => hints.includes(t)).length;
    const sTe = score(ROMAN_TELUGU_HINTS);
    const sHi = score(ROMAN_HINDI_HINTS);
    const sTa = score(ROMAN_TAMIL_HINTS);
    const best = Math.max(sTe, sHi, sTa);
    if (best >= 2) {
      if (sTe === best) return 'te-IN';
      if (sHi === best) return 'hi-IN';
      if (sTa === best) return 'ta-IN';
    }
  }

  return fallback;
}

export function shortToLangCode(short: string | undefined, fallback: LanguageCode): LanguageCode {
  const normalized = (short || '').toLowerCase();
  if (normalized.startsWith('te')) return 'te-IN';
  if (normalized.startsWith('hi')) return 'hi-IN';
  if (normalized.startsWith('ta')) return 'ta-IN';
  if (normalized.startsWith('en')) return 'en-IN';
  return fallback;
}

export function langCodeToShort(code: LanguageCode): ShortLangCode {
  if (code === 'te-IN') return 'te';
  if (code === 'hi-IN') return 'hi';
  if (code === 'ta-IN') return 'ta';
  return 'en';
}

export function langCodeToName(code: LanguageCode): string {
  switch (code) {
    case 'te-IN':
      return 'Telugu (తెలుగు)';
    case 'hi-IN':
      return 'Hindi (हिन्दी)';
    case 'ta-IN':
      return 'Tamil (தமிழ்)';
    default:
      return 'English';
  }
}

export function langCodeToScriptInstruction(code: LanguageCode): string {
  switch (code) {
    case 'te-IN':
      return 'Answer ONLY in natural, clear Telugu using Telugu script (తెలుగు లిపి). Do NOT translate the answer into English.';
    case 'hi-IN':
      return 'Answer ONLY in natural, clear Hindi using Devanagari script (देवनागरी). Do NOT translate the answer into English.';
    case 'ta-IN':
      return 'Answer ONLY in natural, clear Tamil using Tamil script (தமிழ்). Do NOT translate the answer into English.';
    default:
      return 'Answer in clear, simple English.';
  }
}

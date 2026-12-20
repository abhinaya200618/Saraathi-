export type LanguageCode = 'te-IN' | 'hi-IN' | 'en-IN' | 'ta-IN';

export type ShortLangCode = 'te' | 'hi' | 'en' | 'ta';

export type AvatarState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'happy'
  | 'explaining'
  | 'concerned'
  | 'finished';

export type ModelStage =
  | 'not_downloaded'
  | 'downloading'
  | 'loading'
  | 'testing'
  | 'ready'
  | 'error';

export type ActiveView = 'chat' | 'models' | 'knowledge' | 'tests';

export type KnowledgeCategory =
  | 'government_schemes'
  | 'education'
  | 'healthcare'
  | 'agriculture'
  | 'technology';

export interface LanguageMeta {
  code: LanguageCode;
  short: ShortLangCode;
  nativeName: string;
  englishName: string;
  tesseractCode: string;
  ttsModelId: string;
  ttsDtype: 'q8' | 'fp32' | 'fp16';
  ttsApproxSizeMB: number;
  ttsDisplayName: string;
  samplePhrase: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'te-IN',
    short: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    tesseractCode: 'tel',
    ttsModelId: 'bernettorlando/mms-tts-tel-ONNX-q8',
    ttsDtype: 'q8',
    ttsApproxSizeMB: 37,
    ttsDisplayName: 'MMS-TTS Telugu (VITS q8)',
    samplePhrase: 'నమస్కారం, నేను సారథి. మీకు ఎలా సహాయం చేయగలను?',
  },
  {
    code: 'hi-IN',
    short: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    tesseractCode: 'hin',
    ttsModelId: 'Xenova/mms-tts-hin',
    ttsDtype: 'q8',
    ttsApproxSizeMB: 37,
    ttsDisplayName: 'MMS-TTS Hindi (VITS q8)',
    samplePhrase: 'नमस्ते, मैं सारथी हूँ। मैं आपकी कैसे मदद कर सकता हूँ?',
  },
  {
    code: 'en-IN',
    short: 'en',
    nativeName: 'English',
    englishName: 'English',
    tesseractCode: 'eng',
    ttsModelId: 'Xenova/mms-tts-eng',
    ttsDtype: 'q8',
    ttsApproxSizeMB: 37,
    ttsDisplayName: 'MMS-TTS English (VITS q8)',
    samplePhrase: 'Hello, I am Saarthi. How can I help you today?',
  },
  {
    code: 'ta-IN',
    short: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    tesseractCode: 'tam',
    ttsModelId: 'payam1394/traxlate-mms-tts-tam',
    ttsDtype: 'q8',
    ttsApproxSizeMB: 37,
    ttsDisplayName: 'MMS-TTS Tamil (VITS q8)',
    samplePhrase: 'வணக்கம், நான் சாரதி. நான் உங்களுக்கு எப்படி உதவ முடியும்?',
  },
];

export interface ModelOption {
  id: string;
  label: string;
  approxSizeMB: number;
  recommendedFor: string;
  deviceHint: string;
}

export const LLM_MODELS: ModelOption[] = [
  {
    id: 'onnx-community/Qwen2.5-0.5B-Instruct',
    label: 'Qwen 2.5 · 0.5B Instruct (q4)',
    approxSizeMB: 360,
    recommendedFor: 'Balanced multilingual support (Telugu, Hindi, English, Tamil) & fast browser speed',
    deviceHint: '2+ GB RAM · WebGPU or WASM',
  },
  {
    id: 'onnx-community/Qwen2.5-1.5B-Instruct',
    label: 'Qwen 2.5 · 1.5B Instruct (q4)',
    approxSizeMB: 980,
    recommendedFor: 'Higher-quality Indic & English reasoning on capable laptops/desktops',
    deviceHint: '6+ GB RAM · WebGPU recommended',
  },
];

export const ASR_MODELS: ModelOption[] = [
  {
    id: 'onnx-community/whisper-base',
    label: 'Whisper Base Multilingual',
    approxSizeMB: 145,
    recommendedFor: 'Faster download for Telugu, Hindi, English, and Tamil speech recognition',
    deviceHint: '1+ GB RAM · WebGPU or WASM',
  },
  {
    id: 'onnx-community/whisper-small',
    label: 'Whisper Small Multilingual',
    approxSizeMB: 280,
    recommendedFor: 'Higher recognition accuracy for Telugu, Hindi, and Tamil accents',
    deviceHint: '3+ GB RAM · WebGPU recommended',
  },
];

export interface ModelStatusInfo {
  key: string;
  modelId: string;
  displayName: string;
  stage: ModelStage;
  progress: number; // 0..100
  statusMessage: string;
  approxSizeMB: number;
  backend?: 'webgpu' | 'wasm';
  lastVerifiedAt?: number;
  testResult?: string;
  error?: string;
  downloadedFiles?: number;
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl?: string;
  extractedText?: string;
  source: 'camera' | 'image' | 'document';
}

export interface RetrievedSource {
  id: string;
  title: string;
  category: KnowledgeCategory;
  officialUrl?: string;
  lastVerified?: string;
}

export interface AudioBufferPayload {
  samples: Float32Array;
  sampleRate: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  inputMode?: 'text' | 'voice' | 'document';
  timestamp: number;
  sources?: RetrievedSource[];
  attachment?: Omit<ChatAttachment, 'previewUrl'>;
  generatedByModel?: string;
  audioError?: string;
  isStreaming?: boolean;
  ttsAvailable?: boolean;
  isCachedQuickAnswer?: boolean;
}

export interface ConversationThread {
  id: string;
  title: string;
  language: LanguageCode;
  updatedAt: number;
  messageCount: number;
}

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: KnowledgeCategory;
  language: 'multi' | LanguageCode;
  keywords: string[];
  summary: string;
  purpose?: string;
  eligibility?: string;
  benefits?: string;
  documents?: string;
  howToApply?: string;
  officialUrl?: string;
  lastVerified: string;
  region?: string;
  isCustom?: boolean;
}

export interface AppPreferences {
  language: LanguageCode;
  autoSpeak: boolean;
  autoSubmitVoice: boolean;
  selectedLlmModelId: string;
  selectedAsrModelId: string;
  detailLevel: 'concise' | 'detailed';
}

export interface StorageStats {
  usageBytes: number;
  quotaBytes: number;
  persisted: boolean;
  cacheEntries: number;
}

export function getLanguageMeta(code: LanguageCode): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[2];
}

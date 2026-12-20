import React from 'react';
import { ArrowRight, CheckCircle2, CircleSlash, Info } from 'lucide-react';
import { LanguageCode, ModelStatusInfo } from '../types/saarthi';

interface DiagnosticsViewProps {
  modelStatuses: Record<string, ModelStatusInfo>;
  isOnline: boolean;
  onRunPromptInChat: (prompt: string, lang: LanguageCode) => void;
  onOpenModels: () => void;
}

interface TestSpec {
  id: string;
  title: string;
  lang: LanguageCode;
  prompt?: string;
  requirement: string;
  kind: 'text' | 'voice' | 'offline';
}

const ACCEPTANCE_TESTS: TestSpec[] = [
  {
    id: 'test-1',
    title: '01. Telugu Text & Voice Output',
    lang: 'te-IN',
    prompt: 'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ అంటే ఏమిటి? ఉదాహరణలతో వివరించండి.',
    requirement: 'Requires LLM + MMS-TTS Telugu (te-IN)',
    kind: 'text',
  },
  {
    id: 'test-2',
    title: '02. Hindi Text & Voice Output',
    lang: 'hi-IN',
    prompt: 'आर्टिफिशियल इंटेलिजेंस क्या है? उदाहरण सहित समझाइए।',
    requirement: 'Requires LLM + MMS-TTS Hindi (hi-IN)',
    kind: 'text',
  },
  {
    id: 'test-3',
    title: '03. English Text & Voice Output',
    lang: 'en-IN',
    prompt: 'What is artificial intelligence? Explain with examples.',
    requirement: 'Requires LLM + MMS-TTS English (en-IN)',
    kind: 'text',
  },
  {
    id: 'test-4',
    title: '04. Telugu Microphone (Whisper → LLM → Telugu TTS)',
    lang: 'te-IN',
    prompt: 'Speak: నమస్కారం, నాకు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ గురించి వివరించండి.',
    requirement: 'Requires Whisper + LLM + MMS-TTS Telugu',
    kind: 'voice',
  },
  {
    id: 'test-5',
    title: '05. Hindi Microphone (Whisper → LLM → Hindi TTS)',
    lang: 'hi-IN',
    prompt: 'Speak: नमस्ते, मुझे आर्टिफिशियल इंटेलिजेंस के बारे में समझाइए।',
    requirement: 'Requires Whisper + LLM + MMS-TTS Hindi',
    kind: 'voice',
  },
  {
    id: 'test-6',
    title: '06. English Microphone (Whisper → LLM → English TTS)',
    lang: 'en-IN',
    prompt: 'Speak: Explain machine learning with an example.',
    requirement: 'Requires Whisper + LLM + MMS-TTS English',
    kind: 'voice',
  },
  {
    id: 'test-7',
    title: '07. Student Government Schemes Query',
    lang: 'en-IN',
    prompt: 'What government schemes are available for students?',
    requirement: 'Grounded RAG + Local LLM',
    kind: 'text',
  },
  {
    id: 'test-8',
    title: '08. Conversation Memory Follow-Up',
    lang: 'en-IN',
    prompt: 'What is PM-KISAN?',
    requirement: 'Ask "Who can apply?" and "What documents are required?" next',
    kind: 'text',
  },
  {
    id: 'test-9',
    title: '09. Human Heart Biology Question',
    lang: 'en-IN',
    prompt: 'How does the human heart work?',
    requirement: 'Verifies unique topic generation',
    kind: 'text',
  },
  {
    id: 'test-10',
    title: '10. Complete Offline Readiness Check',
    lang: 'en-IN',
    requirement: 'LLM + Whisper + te-IN/hi-IN/en-IN TTS cached & verified',
    kind: 'offline',
  },
];

export const DiagnosticsView: React.FC<DiagnosticsViewProps> = ({
  modelStatuses,
  isOnline,
  onRunPromptInChat,
  onOpenModels,
}) => {
  const llmReady = modelStatuses['llm']?.stage === 'ready';
  const asrReady = modelStatuses['asr']?.stage === 'ready';
  const teReady = modelStatuses['tts-te-IN']?.stage === 'ready';
  const hiReady = modelStatuses['tts-hi-IN']?.stage === 'ready';
  const enReady = modelStatuses['tts-en-IN']?.stage === 'ready';
  const taReady = modelStatuses['tts-ta-IN']?.stage === 'ready';

  const checklist = [
    { label: 'Local Multilingual LLM', ready: llmReady },
    { label: 'Offline Whisper ASR', ready: asrReady },
    { label: 'Telugu Voice (te-IN)', ready: teReady },
    { label: 'Hindi Voice (hi-IN)', ready: hiReady },
    { label: 'English Voice (en-IN)', ready: enReady },
    { label: 'Tamil Voice (ta-IN, optional)', ready: taReady },
  ];

  const isPrereqMet = (spec: TestSpec) => {
    if (spec.kind === 'offline') return llmReady && asrReady && teReady && hiReady && enReady;
    const voiceReady =
      spec.lang === 'te-IN' ? teReady : spec.lang === 'hi-IN' ? hiReady : enReady;
    if (spec.kind === 'voice') return llmReady && asrReady && voiceReady;
    return llmReady && voiceReady;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 sm:pr-32 space-y-8">
      <div className="pb-6 border-b border-white/10 space-y-2">
        <p className="text-xs text-[#A39CCC] font-mono">
          {isOnline ? 'Network connected' : 'Offline mode verified'} · Local verification suite
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
          Live Acceptance Diagnostics
        </h1>
        <p className="text-sm text-[#B8B2D8] max-w-2xl">
          Run the live multilingual tests directly against your locally cached models. Tests never fall back to fake responses or cloud APIs.
        </p>
      </div>

      {/* Engine Readiness Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-6 border-b border-white/10">
        {checklist.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl bg-[#121024] border border-white/10"
          >
            <span className="text-xs font-medium text-[#E6E2F9] truncate">{item.label}</span>
            {item.ready ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CircleSlash className="w-4 h-4 text-[#7C75A6] shrink-0" />
            )}
          </div>
        ))}
      </div>

      {!llmReady && (
        <div className="p-4 rounded-xl bg-[#1A1434] border border-[#7C5CFF]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#DCD5FB]">
            <Info className="w-4 h-4 text-[#A992FF] shrink-0 mt-0.5" />
            <span>
              Download and self-test the required models in Offline Models before running live multilingual chat tests.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenModels}
            className="px-3.5 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Offline Models
          </button>
        </div>
      )}

      {/* Test List */}
      <div className="divide-y divide-white/10 border border-white/10 rounded-2xl bg-[#121024]/70">
        {ACCEPTANCE_TESTS.map((t) => {
          const ready = isPrereqMet(t);
          return (
            <div
              key={t.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-white">{t.title}</span>
                  <span className="text-[11px] font-mono text-[#9E97C6]">
                    {t.requirement}
                  </span>
                </div>
                {t.prompt && (
                  <p className="text-xs text-[#CFC9EB] break-words">{t.prompt}</p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-[11px] font-mono font-semibold whitespace-nowrap ${
                    ready ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {ready ? 'PREREQS READY' : 'MODELS NEEDED'}
                </span>

                {t.kind === 'text' && t.prompt && (
                  <button
                    type="button"
                    onClick={() => onRunPromptInChat(t.prompt!, t.lang)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 bg-white/5 hover:bg-[#7C5CFF]/25 hover:border-[#7C5CFF]/60 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
                  >
                    <span>Send in Chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

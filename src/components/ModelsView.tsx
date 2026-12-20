import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  HardDrive,
  Loader2,
  Mic,
  Play,
  ShieldCheck,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ASR_MODELS,
  LanguageCode,
  LLM_MODELS,
  ModelStage,
  ModelStatusInfo,
  StorageStats,
  SUPPORTED_LANGUAGES,
} from '../types/saarthi';

interface ModelsViewProps {
  modelStatuses: Record<string, ModelStatusInfo>;
  selectedLlmModelId: string;
  selectedAsrModelId: string;
  storageStats: StorageStats;
  isOnline: boolean;
  onSelectLlmModel: (id: string) => void;
  onSelectAsrModel: (id: string) => void;
  onDownloadLlm: (id?: string) => void;
  onDownloadAsr: (id?: string) => void;
  onDownloadVoice: (lang: LanguageCode) => void;
  onPlayVoiceSample: (lang: LanguageCode) => void;
  onDownloadAllRequired: () => void;
  onRequestPersist: () => void;
  onClearCache: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(0)} MB`;
}

function stageText(stage: ModelStage): { label: string; color: string } {
  switch (stage) {
    case 'ready':
      return { label: 'READY', color: 'text-emerald-400' };
    case 'downloading':
      return { label: 'DOWNLOADING', color: 'text-sky-300' };
    case 'loading':
      return { label: 'LOADING', color: 'text-violet-300' };
    case 'testing':
      return { label: 'VERIFYING', color: 'text-amber-300' };
    case 'error':
      return { label: 'ERROR', color: 'text-rose-400' };
    default:
      return { label: 'NOT DOWNLOADED', color: 'text-[#A099C7]' };
  }
}

export const ModelsView: React.FC<ModelsViewProps> = ({
  modelStatuses,
  selectedLlmModelId,
  selectedAsrModelId,
  storageStats,
  isOnline,
  onSelectLlmModel,
  onSelectAsrModel,
  onDownloadLlm,
  onDownloadAsr,
  onDownloadVoice,
  onPlayVoiceSample,
  onDownloadAllRequired,
  onRequestPersist,
  onClearCache,
}) => {
  const llm = modelStatuses['llm'];
  const asr = modelStatuses['asr'];
  const primaryVoices = SUPPORTED_LANGUAGES.slice(0, 3); // Telugu, Hindi, English
  const allPrimaryReady =
    llm?.stage === 'ready' &&
    asr?.stage === 'ready' &&
    primaryVoices.every((l) => modelStatuses[`tts-${l.code}`]?.stage === 'ready');

  const isAnyBusy = Object.values(modelStatuses).some(
    (m) => m.stage === 'downloading' || m.stage === 'loading' || m.stage === 'testing'
  );

  const storagePercent =
    storageStats.quotaBytes > 0
      ? Math.min(100, (storageStats.usageBytes / storageStats.quotaBytes) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 sm:pr-32 space-y-8">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-[#A9A2CF]">
            <span>{allPrimaryReady ? 'All Primary Engines Verified' : 'Initial Setup Required'}</span>
            <span aria-hidden="true">·</span>
            <span>{isOnline ? 'Internet Available for Setup' : 'Offline Mode Active'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Offline Ready Model Manager
          </h1>
          <p className="text-sm text-[#B8B2D8] leading-relaxed">
            Every model runs inside your browser using WebGPU or WebAssembly and is cached locally.
            No engine is marked READY until a genuine local inference or audio waveform self-test succeeds.
          </p>
        </div>

        <button
          type="button"
          disabled={isAnyBusy}
          onClick={onDownloadAllRequired}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7C5CFF] hover:bg-[#8E72FF] disabled:opacity-50 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_24px_rgba(124,92,255,0.35)]"
        >
          {isAnyBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>Download All Required Models</span>
        </button>
      </div>

      {/* Browser Storage Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#A39CCC]">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Local Cache Used</span>
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-white">
            {formatBytes(storageStats.usageBytes)}
            <span className="text-xs font-normal text-[#948EC0] ml-1.5">
              / {formatBytes(storageStats.quotaBytes)}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#7C5CFF] transition-all duration-300"
              style={{ width: `${Math.max(1, storagePercent)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#A39CCC]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Persistent Storage</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-lg font-semibold text-white">
              {storageStats.persisted ? 'Protected' : 'Standard'}
            </span>
            {!storageStats.persisted && (
              <button
                type="button"
                onClick={onRequestPersist}
                className="text-xs font-medium text-[#B8A6FF] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Protect Storage
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-[#948EC0] font-mono tabular-nums">
            {storageStats.cacheEntries} cached model file(s)
          </p>
        </div>

        <div className="flex flex-col justify-between items-start sm:items-end">
          <span className="text-xs text-[#A39CCC]">Cache Maintenance</span>
          <button
            type="button"
            onClick={onClearCache}
            className="mt-2 flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/12 hover:border-rose-400/40 hover:bg-rose-500/10 text-xs font-medium text-[#D2CCE8] hover:text-rose-300 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cached Models</span>
          </button>
        </div>
      </div>

      {/* 1. Local Multilingual LLM */}
      <section className="space-y-4 pb-8 border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#9C82FF]" />
            <div>
              <h2 className="text-lg font-semibold text-white">01. Local Multilingual AI Model</h2>
              <p className="text-xs text-[#9E97C6]">
                Generates original answers, understands follow-up context, and responds in Telugu, Hindi, English, and Tamil.
              </p>
            </div>
          </div>
          {llm && (
            <span className={`text-xs font-mono font-semibold tracking-wide ${stageText(llm.stage).color}`}>
              {stageText(llm.stage).label}
              {llm.backend ? ` · ${llm.backend.toUpperCase()}` : ''}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LLM_MODELS.map((opt) => {
            const active = selectedLlmModelId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectLlmModel(opt.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1B1638] border-[#7C5CFF]'
                    : 'bg-[#121024]/70 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{opt.label}</span>
                  <span className="text-xs font-mono tabular-nums text-[#A59ED0]">
                    ~{opt.approxSizeMB} MB
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#B3ACCE] leading-relaxed">{opt.recommendedFor}</p>
                <p className="mt-1 text-[11px] font-mono text-[#8B84B6]">{opt.deviceHint}</p>
              </button>
            );
          })}
        </div>

        <ModelStatusRow
          info={llm}
          primaryLabel={llm?.stage === 'ready' ? 'Re-Verify Local AI' : 'Download & Verify AI'}
          onAction={() => onDownloadLlm(selectedLlmModelId)}
        />
      </section>

      {/* 2. Offline Speech Recognition (Whisper) */}
      <section className="space-y-4 pb-8 border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mic className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="text-lg font-semibold text-white">02. Offline Speech Recognition (Whisper)</h2>
              <p className="text-xs text-[#9E97C6]">
                Transcribes local microphone recordings directly on this device with zero cloud uploads.
              </p>
            </div>
          </div>
          {asr && (
            <span className={`text-xs font-mono font-semibold tracking-wide ${stageText(asr.stage).color}`}>
              {stageText(asr.stage).label}
              {asr.backend ? ` · ${asr.backend.toUpperCase()}` : ''}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASR_MODELS.map((opt) => {
            const active = selectedAsrModelId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectAsrModel(opt.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171B36] border-sky-400/80'
                    : 'bg-[#121024]/70 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{opt.label}</span>
                  <span className="text-xs font-mono tabular-nums text-[#A59ED0]">
                    ~{opt.approxSizeMB} MB
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#B3ACCE] leading-relaxed">{opt.recommendedFor}</p>
                <p className="mt-1 text-[11px] font-mono text-[#8B84B6]">{opt.deviceHint}</p>
              </button>
            );
          })}
        </div>

        <ModelStatusRow
          info={asr}
          primaryLabel={asr?.stage === 'ready' ? 'Re-Verify Whisper' : 'Download & Verify Whisper'}
          onAction={() => onDownloadAsr(selectedAsrModelId)}
        />
      </section>

      {/* 3. Neural Offline TTS Voices */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Volume2 className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">03. Offline Text-to-Speech Voices (Meta MMS-TTS)</h2>
            <p className="text-xs text-[#9E97C6]">
              Dedicated neural VITS voice per language. No English fallback substitution is ever used.
            </p>
          </div>
        </div>

        <div className="divide-y divide-white/10 border border-white/10 rounded-2xl bg-[#121024]/70">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const info = modelStatuses[`tts-${lang.code}`];
            const st = stageText(info?.stage ?? 'not_downloaded');
            const busy =
              info?.stage === 'downloading' ||
              info?.stage === 'loading' ||
              info?.stage === 'testing';

            return (
              <div
                key={lang.code}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {lang.nativeName} · {lang.englishName}
                    </span>
                    <span className="text-xs text-[#938CBE] font-mono">
                      {lang.code} · ~{lang.ttsApproxSizeMB} MB
                    </span>
                  </div>
                  <div className="text-xs text-[#A9A2CE] truncate">{lang.ttsModelId}</div>

                  {busy && (
                    <div className="pt-1.5 space-y-1">
                      <div className="h-1.5 w-full max-w-md rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#7C5CFF] transition-all duration-200"
                          style={{ width: `${Math.max(4, info?.progress || 0)}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-mono text-[#B7B0DC]">{info?.statusMessage}</p>
                    </div>
                  )}

                  {info?.stage === 'ready' && info.testResult && (
                    <p className="text-[11px] text-emerald-300/90 flex items-center gap-1.5 pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{info.testResult}</span>
                    </p>
                  )}

                  {info?.stage === 'error' && info.error && (
                    <p className="text-[11px] text-rose-300 flex items-start gap-1.5 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{info.error}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[11px] font-mono font-semibold whitespace-nowrap ${st.color}`}>
                    {st.label}
                  </span>

                  {info?.stage === 'ready' && (
                    <button
                      type="button"
                      onClick={() => onPlayVoiceSample(lang.code)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Test Audio</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDownloadVoice(lang.code)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7C5CFF]/90 hover:bg-[#8E72FF] disabled:opacity-45 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    {busy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{info?.stage === 'ready' ? 'Verify' : 'Download'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface ModelStatusRowProps {
  info?: ModelStatusInfo;
  primaryLabel: string;
  onAction: () => void;
}

const ModelStatusRow: React.FC<ModelStatusRowProps> = ({ info, primaryLabel, onAction }) => {
  const busy =
    info?.stage === 'downloading' || info?.stage === 'loading' || info?.stage === 'testing';

  return (
    <div className="p-4 rounded-xl bg-[#121024]/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1 flex-1 min-w-0">
        <div className="text-xs font-mono text-[#B7B0DC] truncate">
          {info?.modelId || 'Select a model above'}
          {info?.downloadedFiles ? ` · ${info.downloadedFiles} files` : ''}
        </div>
        {busy && (
          <div className="space-y-1 pt-1">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#7C5CFF] transition-all duration-200"
                style={{ width: `${Math.max(3, info?.progress || 0)}%` }}
              />
            </div>
            <p className="text-xs text-[#C7C0EA]">{info?.statusMessage}</p>
          </div>
        )}
        {!busy && info?.stage === 'ready' && info.testResult && (
          <p className="text-xs text-emerald-300/95 flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span className="line-clamp-2">Self-test output: “{info.testResult}”</span>
          </p>
        )}
        {!busy && info?.stage === 'error' && info.error && (
          <p className="text-xs text-rose-300 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{info.error}</span>
          </p>
        )}
        {!busy && (!info || info.stage === 'not_downloaded') && (
          <p className="text-xs text-[#9C95C5]">{info?.statusMessage || 'Not downloaded yet.'}</p>
        )}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={onAction}
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] disabled:opacity-45 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
        <span>{primaryLabel}</span>
      </button>
    </div>
  );
};

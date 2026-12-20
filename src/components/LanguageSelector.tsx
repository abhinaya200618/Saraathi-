import React from 'react';
import { Check } from 'lucide-react';
import {
  LanguageCode,
  ModelStatusInfo,
  SUPPORTED_LANGUAGES,
} from '../types/saarthi';

interface LanguageSelectorProps {
  selected: LanguageCode;
  onChange: (code: LanguageCode) => void;
  modelStatuses: Record<string, ModelStatusInfo>;
}

/**
 * Fixed right-side compact language selector that stays visible while scrolling.
 * Switching immediately updates UI copy, AI prompt language, Whisper ASR language, and TTS voice.
 */
export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selected,
  onChange,
  modelStatuses,
}) => {
  return (
    <aside
      aria-label="Language selector"
      className="fixed right-2.5 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col gap-1 p-1.5 rounded-2xl bg-[#121026]/90 backdrop-blur-md border border-white/10 shadow-[0_12px_36px_rgba(4,2,18,0.65)]"
    >
      <div className="px-2 pt-1 pb-0.5 text-[10px] font-medium text-[#9F98C9] text-center select-none">
        Language
      </div>
      {SUPPORTED_LANGUAGES.map((lang) => {
        const isActive = selected === lang.code;
        const ttsStatus = modelStatuses[`tts-${lang.code}`]?.stage;
        const isVoiceReady = ttsStatus === 'ready';

        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            aria-pressed={isActive}
            title={`${lang.nativeName} – ${lang.englishName}${isVoiceReady ? ' (Offline voice ready)' : ' (Voice not ready)'}`}
            className={`group flex flex-col items-start px-2.5 py-2 rounded-xl text-left transition-colors duration-150 cursor-pointer min-w-[92px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6FFF] ${
              isActive
                ? 'bg-[#7C5CFF] text-white shadow-[0_0_20px_rgba(124,92,255,0.45)]'
                : 'text-[#C8C2E6] hover:bg-white/8 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full gap-1.5">
              <span className="text-[13px] font-semibold leading-tight whitespace-nowrap">
                {lang.nativeName}
              </span>
              {isVoiceReady && (
                <Check
                  className={`w-3 h-3 shrink-0 ${isActive ? 'text-white' : 'text-emerald-400'}`}
                  aria-label="Offline voice ready"
                />
              )}
            </div>
            <span
              className={`text-[10px] leading-tight mt-0.5 whitespace-nowrap ${
                isActive ? 'text-white/85' : 'text-[#8E87B8]'
              }`}
            >
              {lang.englishName}
            </span>
          </button>
        );
      })}
    </aside>
  );
};

export const MobileLanguageBar: React.FC<LanguageSelectorProps> = ({
  selected,
  onChange,
  modelStatuses,
}) => {
  return (
    <div
      className="flex sm:hidden items-center gap-1 p-1 rounded-xl bg-[#121026]/90 border border-white/10 overflow-x-auto"
      role="group"
      aria-label="Language selector"
    >
      {SUPPORTED_LANGUAGES.map((lang) => {
        const isActive = selected === lang.code;
        const isVoiceReady = modelStatuses[`tts-${lang.code}`]?.stage === 'ready';
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            aria-pressed={isActive}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
              isActive
                ? 'bg-[#7C5CFF] text-white'
                : 'text-[#C8C2E6] hover:bg-white/8'
            }`}
          >
            <span>{lang.nativeName}</span>
            {isVoiceReady && <Check className="w-3 h-3 text-emerald-300" />}
          </button>
        );
      })}
    </div>
  );
};

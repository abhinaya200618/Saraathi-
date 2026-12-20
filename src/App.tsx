import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquarePlus,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ActiveView,
  AppPreferences,
  ASR_MODELS,
  AudioBufferPayload,
  AvatarState,
  ChatAttachment,
  ChatMessage,
  ConversationThread,
  getLanguageMeta,
  KnowledgeDoc,
  LanguageCode,
  LLM_MODELS,
  ModelStatusInfo,
  StorageStats,
  SUPPORTED_LANGUAGES,
} from './types/saarthi';
import {
  addCustomKnowledgeDoc,
  clearAllConversations,
  clearTransformersCache,
  DEFAULT_PREFERENCES,
  deleteKnowledgeDoc,
  deleteThread,
  getMessagesForThread,
  getStorageStats,
  isModelCachedInBrowser,
  listThreads,
  loadCachedAudio,
  loadModelVerifications,
  loadPreferences,
  requestPersistentStorage,
  saveCachedAudio,
  saveMessage,
  saveModelVerification,
  savePreferences,
  seedAndLoadKnowledge,
  upsertThread,
} from './lib/db';
import {
  detectLanguage,
  getUIStrings,
  langCodeToName,
  langCodeToScriptInstruction,
  langCodeToShort,
} from './lib/i18n';
import { retrieveKnowledge } from './lib/rag';
import {
  extractCompletedSentence,
  LocalSpeechPlayer,
  MicRecordingController,
  sanitizeForTTS,
  speakWithLocalOSVoice,
  startLocalMicRecording,
} from './lib/audioEngine';
import { LocalModelManager } from './lib/modelManager';
import { extractLocalDocumentText } from './lib/documentOcr';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { Starfield } from './components/Starfield';
import { inferAvatarMood, MoonAvatar } from './components/MoonAvatar';
import { LanguageSelector, MobileLanguageBar } from './components/LanguageSelector';
import { PWAInstallButton } from './components/PWAInstallButton';
import { CameraCaptureModal } from './components/CameraCaptureModal';
import { ModelsView } from './components/ModelsView';
import { KnowledgeView } from './components/KnowledgeView';
import { DiagnosticsView } from './components/DiagnosticsView';
import { QuickStartSection } from './components/QuickStartSection';
import { findCachedQuickAnswer } from './data/quickQuestions';

function buildInitialModelStatuses(prefs: AppPreferences): Record<string, ModelStatusInfo> {
  const llmOpt = LLM_MODELS.find((m) => m.id === prefs.selectedLlmModelId) ?? LLM_MODELS[0];
  const asrOpt = ASR_MODELS.find((m) => m.id === prefs.selectedAsrModelId) ?? ASR_MODELS[0];
  const map: Record<string, ModelStatusInfo> = {
    llm: {
      key: 'llm',
      modelId: llmOpt.id,
      displayName: llmOpt.label,
      stage: 'not_downloaded',
      progress: 0,
      statusMessage: 'Not downloaded yet.',
      approxSizeMB: llmOpt.approxSizeMB,
    },
    asr: {
      key: 'asr',
      modelId: asrOpt.id,
      displayName: asrOpt.label,
      stage: 'not_downloaded',
      progress: 0,
      statusMessage: 'Not downloaded yet.',
      approxSizeMB: asrOpt.approxSizeMB,
    },
  };
  for (const lang of SUPPORTED_LANGUAGES) {
    map[`tts-${lang.code}`] = {
      key: `tts-${lang.code}`,
      modelId: lang.ttsModelId,
      displayName: lang.ttsDisplayName,
      stage: 'not_downloaded',
      progress: 0,
      statusMessage: 'Voice model not downloaded yet.',
      approxSizeMB: lang.ttsApproxSizeMB,
    };
  }
  return map;
}

function makeThreadId(): string {
  return `thread-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function makeMsgId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [view, setView] = useState<ActiveView>('chat');
  const [prefs, setPrefs] = useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [modelStatuses, setModelStatuses] = useState<Record<string, ModelStatusInfo>>(() =>
    buildInitialModelStatuses(DEFAULT_PREFERENCES)
  );
  const [storageStats, setStorageStats] = useState<StorageStats>({
    usageBytes: 0,
    quotaBytes: 0,
    persisted: false,
    cacheEntries: 0,
  });

  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([]);
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>(() => makeThreadId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [inputText, setInputText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>('idle');
  const [avatarMood, setAvatarMood] = useState<'neutral' | 'happy' | 'explaining' | 'concerned'>('neutral');
  const [autoDetectMicLang, setAutoDetectMicLang] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [activeSpeakingMsgId, setActiveSpeakingMsgId] = useState<string | null>(null);

  const managerRef = useRef<LocalModelManager | null>(null);
  const playerRef = useRef<LocalSpeechPlayer | null>(null);
  const micRef = useRef<MicRecordingController | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSampleAudioRef = useRef<Partial<Record<LanguageCode, AudioBufferPayload>>>({});
  const quickAnswerCacheRef = useRef<Map<string, string>>(new Map());
  const modelStatusesRef = useRef<Record<string, ModelStatusInfo>>(modelStatuses);
  const pendingAutoSpeakRef = useRef<ChatMessage | null>(null);
  const activeStreamAbortRef = useRef<{ aborted: boolean }>({ aborted: false });
  const activeOsSpeechRef = useRef<{ cancel: () => void } | null>(null);
  const audioCacheRef = useRef<Map<string, AudioBufferPayload[]>>(new Map());
  const cachedModelIdsRef = useRef<Set<string>>(new Set());
  const prefsRef = useRef<AppPreferences>(prefs);

  useEffect(() => {
    modelStatusesRef.current = modelStatuses;
  }, [modelStatuses]);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const ui = useMemo(() => getUIStrings(prefs.language), [prefs.language]);

  const refreshStorage = useCallback(async () => {
    const stats = await getStorageStats();
    setStorageStats(stats);
  }, []);

  const updateModelStatus = useCallback((key: string, patch: Partial<ModelStatusInfo>) => {
    setModelStatuses((prev) => {
      const current = prev[key];
      if (!current) return prev;
      const next = { ...current, ...patch };
      if (patch.stage === 'ready' && next.modelId) {
        void saveModelVerification({
          key,
          modelId: next.modelId,
          lastVerifiedAt: patch.lastVerifiedAt ?? Date.now(),
          testResult: patch.testResult ?? 'Verified',
          backend: patch.backend,
        });
      }
      const updated = { ...prev, [key]: next };
      modelStatusesRef.current = updated;
      return updated;
    });
    if (patch.stage === 'ready' || patch.stage === 'error') {
      void refreshStorage();
    }
  }, [refreshStorage]);

  const playAudioPayload = useCallback(
    async (payloads: AudioBufferPayload[], msgId?: string) => {
      if (!playerRef.current) return;
      if (finishTimerRef.current) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
      setActiveSpeakingMsgId(msgId ?? null);
      await playerRef.current.playChunks(payloads);
      setActiveSpeakingMsgId(null);
      setAvatarState('finished');
      finishTimerRef.current = window.setTimeout(() => {
        setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
      }, 2200);
    },
    []
  );

  // Initialize LocalSpeechPlayer & LocalModelManager once
  useEffect(() => {
    playerRef.current = new LocalSpeechPlayer({
      onLevel: (level) => setAudioLevel(level),
      onStateChange: (speaking) => {
        setIsSpeaking(speaking);
        if (speaking) {
          setAvatarState('speaking');
        } else {
          setAudioLevel(0);
        }
      },
    });

    managerRef.current = new LocalModelManager(
      (key, patch) => updateModelStatus(key, patch),
      (payload, lang) => {
        lastSampleAudioRef.current[lang] = payload;
      }
    );

    // Keep AudioContext unlocked on first real user interaction so delayed TTS plays reliably
    const unlockOnGesture = () => {
      playerRef.current?.unlock();
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    // Prime browser's local-only OS voice list so instant bridge lookup works offline on first click
    const primeLocalVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    };
    primeLocalVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', primeLocalVoices);
    }

    // If the user started offline without the active language voice cached, warm it when online returns
    const onBackOnline = () => {
      const langCode = prefsRef.current.language;
      const status = modelStatusesRef.current[`tts-${langCode}`];
      if (!status || status.stage === 'not_downloaded' || status.stage === 'error') {
        const meta = getLanguageMeta(langCode);
        void isModelCachedInBrowser(meta.ttsModelId).then((cached) => {
          if (cached) cachedModelIdsRef.current.add(meta.ttsModelId);
          managerRef.current?.loadTTSVoice(langCode).catch(() => {});
        });
      }
    };
    window.addEventListener('online', onBackOnline);

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('online', onBackOnline);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', primeLocalVoices);
      }
      micRef.current?.cancel();
      activeOsSpeechRef.current?.cancel();
      playerRef.current?.stop();
      managerRef.current?.dispose();
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, [updateModelStatus]);

  // Hydrate IndexedDB state on startup + auto-reload already-cached models from Browser Cache API
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [loadedPrefs, docs, savedThreads, verifications] = await Promise.all([
        loadPreferences(),
        seedAndLoadKnowledge(),
        listThreads(),
        loadModelVerifications(),
      ]);
      if (!mounted) return;
      setPrefs(loadedPrefs);
      setKnowledgeDocs(docs);
      setThreads(savedThreads);

      if (savedThreads.length > 0) {
        const latest = savedThreads[0];
        setActiveThreadId(latest.id);
        const msgs = await getMessagesForThread(latest.id);
        if (mounted) setMessages(msgs);
      }

      const baseStatuses = buildInitialModelStatuses(loadedPrefs);
      for (const [key, rec] of Object.entries(verifications)) {
        if (baseStatuses[key] && baseStatuses[key].modelId === rec.modelId) {
          baseStatuses[key] = {
            ...baseStatuses[key],
            lastVerifiedAt: rec.lastVerifiedAt,
            testResult: rec.testResult,
            backend: rec.backend,
            statusMessage: 'Previously cached — click Verify to load into memory.',
          };
        }
      }
      setModelStatuses(baseStatuses);
      await refreshStorage();

      // Check real browser Cache API so cached models auto-warm offline without re-downloading
      const checkAndWarm = async () => {
        const llmCached = await isModelCachedInBrowser(loadedPrefs.selectedLlmModelId);
        if (llmCached && mounted) {
          cachedModelIdsRef.current.add(loadedPrefs.selectedLlmModelId);
          managerRef.current?.loadLLM(loadedPrefs.selectedLlmModelId).catch(() => {});
        }
        const asrCached = await isModelCachedInBrowser(loadedPrefs.selectedAsrModelId);
        if (asrCached && mounted) {
          cachedModelIdsRef.current.add(loadedPrefs.selectedAsrModelId);
          managerRef.current?.loadASR(loadedPrefs.selectedAsrModelId).catch(() => {});
        }
        let activeLangCached = false;
        for (const lang of SUPPORTED_LANGUAGES) {
          const ttsCached = await isModelCachedInBrowser(lang.ttsModelId);
          if (ttsCached && mounted) {
            cachedModelIdsRef.current.add(lang.ttsModelId);
            if (lang.code === loadedPrefs.language) activeLangCached = true;
            managerRef.current?.loadTTSVoice(lang.code).catch(() => {});
          }
        }
        // Pre-warm the active language's ~37 MB offline voice when online so the avatar talks immediately
        if (!activeLangCached && navigator.onLine && mounted) {
          void requestPersistentStorage().then(() =>
            managerRef.current?.loadTTSVoice(loadedPrefs.language).catch(() => {})
          );
        }
      };
      void checkAndWarm();
    }
    void hydrate();
    return () => {
      mounted = false;
    };
  }, [refreshStorage]);

  // Keep latest message scrolled into view
  useEffect(() => {
    if (view === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, view]);

  const updatePrefs = useCallback(async (patch: Partial<AppPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      prefsRef.current = next;
      void savePreferences(next);
      return next;
    });
  }, []);

  const handleLanguageChange = useCallback(
    (code: LanguageCode) => {
      void updatePrefs({ language: code });
      setGlobalError(null);
      // Warm up selected language's cached offline TTS voice in the background if not yet in memory
      const ttsKey = `tts-${code}`;
      const status = modelStatuses[ttsKey];
      if (!status || status.stage === 'not_downloaded') {
        const meta = getLanguageMeta(code);
        void isModelCachedInBrowser(meta.ttsModelId).then((cached) => {
          if (cached || navigator.onLine) {
            managerRef.current?.loadTTSVoice(code).catch(() => {});
          }
        });
      }
    },
    [modelStatuses, updatePrefs]
  );

  const handleStopSpeaking = useCallback(() => {
    activeStreamAbortRef.current.aborted = true;
    activeOsSpeechRef.current?.cancel();
    activeOsSpeechRef.current = null;
    playerRef.current?.stop();
    setActiveSpeakingMsgId(null);
    setIsSpeaking(false);
    setAudioLevel(0);
    setAvatarState((cur) => (cur === 'speaking' ? 'idle' : cur));
  }, []);

  const speakMessage = useCallback(
    async (msg: ChatMessage, force = false) => {
      if (!force && !prefs.autoSpeak) return;
      const ttsKey = `tts-${msg.language}`;
      const ttsStatus = modelStatusesRef.current[ttsKey];
      const langMeta = getLanguageMeta(msg.language);
      const nextMood = inferAvatarMood(msg.text);
      setAvatarMood(nextMood);

      const audioCacheKey = `${msg.language}::${msg.text.trim()}`;
      let cachedPayloads = audioCacheRef.current.get(audioCacheKey) ?? null;

      // Instant persistent offline replay (<15ms even after page reload!)
      if (!cachedPayloads) {
        const fromDisk = await loadCachedAudio(audioCacheKey);
        if (fromDisk && fromDisk.length > 0) {
          cachedPayloads = fromDisk;
          audioCacheRef.current.set(audioCacheKey, fromDisk);
        }
      }

      // Fastest possible path: replay real verified MMS-TTS waveforms straight from memory
      if (cachedPayloads && cachedPayloads.length > 0) {
        playerRef.current?.unlock();
        handleStopSpeaking();
        const sessionToken = { aborted: false };
        activeStreamAbortRef.current = sessionToken;
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, audioError: undefined, ttsAvailable: true } : m))
        );
        if (finishTimerRef.current) {
          window.clearTimeout(finishTimerRef.current);
          finishTimerRef.current = null;
        }
        setActiveSpeakingMsgId(msg.id);
        await playerRef.current!.playChunks(cachedPayloads);
        if (sessionToken.aborted) return;
        setActiveSpeakingMsgId(null);
        setAvatarState('finished');
        finishTimerRef.current = window.setTimeout(() => {
          setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
          setAvatarMood('neutral');
        }, 2600);
        return;
      }

      // Check memory status, cached flag, active warm-up, OR Browser Cache API before deciding whether to download
      const isMemoryReady = ttsStatus?.stage === 'ready';
      const isCurrentlyLoading =
        ttsStatus?.stage === 'downloading' ||
        ttsStatus?.stage === 'loading' ||
        ttsStatus?.stage === 'testing';
      const isCachedOnDisk =
        isMemoryReady || isCurrentlyLoading || cachedModelIdsRef.current.has(langMeta.ttsModelId)
          ? true
          : await isModelCachedInBrowser(langMeta.ttsModelId).then((ok) => {
              if (ok) cachedModelIdsRef.current.add(langMeta.ttsModelId);
              return ok;
            });

      // If MMS-TTS isn't ready in RAM yet, speak IMMEDIATELY via a genuine local-only (localService=true)
      // OS voice in the exact same language while MMS-TTS downloads/warms in the background!
      if (!isMemoryReady) {
        if (!isCurrentlyLoading && !isCachedOnDisk && navigator.onLine) {
          void requestPersistentStorage().then(() =>
            managerRef.current?.loadTTSVoice(msg.language).catch(() => {})
          );
        }

        const bridgeToken = { aborted: false };
        playerRef.current?.unlock();
        handleStopSpeaking();
        activeStreamAbortRef.current = bridgeToken;

        const osBridge = speakWithLocalOSVoice(msg.text, msg.language, {
          onStart: () => {
            if (!bridgeToken.aborted) {
              setIsSpeaking(true);
              setActiveSpeakingMsgId(msg.id);
              setAvatarState('speaking');
            }
          },
          onLevel: (lvl) => {
            if (!bridgeToken.aborted) setAudioLevel(lvl);
          },
          onEnd: () => {
            if (!bridgeToken.aborted) {
              setIsSpeaking(false);
              setAudioLevel(0);
              setActiveSpeakingMsgId(null);
              setAvatarState('finished');
              finishTimerRef.current = window.setTimeout(() => {
                setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
                setAvatarMood('neutral');
              }, 2600);
            }
          },
          onError: () => {
            if (!bridgeToken.aborted) {
              setIsSpeaking(false);
              setAudioLevel(0);
              setActiveSpeakingMsgId(null);
            }
          },
        });

        if (osBridge) {
          activeOsSpeechRef.current = osBridge;
          setMessages((prev) =>
            prev.map((m) => (m.id === msg.id ? { ...m, audioError: undefined, ttsAvailable: true } : m))
          );
          try {
            await osBridge.promise;
            activeOsSpeechRef.current = null;
            return;
          } catch {
            activeOsSpeechRef.current = null;
            // Fall through cleanly to offline MMS-TTS if the local OS voice failed
          }
        }
      }

      // If missing locally and online (and no local exact-language OS voice exists), download & verify MMS-TTS
      if (!isMemoryReady && !isCurrentlyLoading && !isCachedOnDisk) {
        if (!navigator.onLine) {
          const errText = `Offline ${langMeta.englishName} voice (${langMeta.ttsModelId}, ~${langMeta.ttsApproxSizeMB} MB) is not downloaded yet. Connect to the internet once to download it for offline speech.`;
          setAvatarMood('concerned');
          setAvatarState('concerned');
          setMessages((prev) =>
            prev.map((m) => (m.id === msg.id ? { ...m, audioError: errText, ttsAvailable: false } : m))
          );
          return;
        }
        try {
          setAvatarState('thinking');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msg.id
                ? {
                    ...m,
                    audioError: `Downloading offline ${langMeta.englishName} voice (~${langMeta.ttsApproxSizeMB} MB) so Saarthi can speak aloud…`,
                    ttsAvailable: false,
                  }
                : m
            )
          );
          await requestPersistentStorage();
          await managerRef.current!.loadTTSVoice(msg.language);
        } catch (dlErr) {
          const errText =
            (dlErr as Error)?.message ||
            `Could not download offline ${langMeta.englishName} voice (${langMeta.ttsModelId}).`;
          setAvatarMood('concerned');
          setAvatarState('concerned');
          setMessages((prev) =>
            prev.map((m) => (m.id === msg.id ? { ...m, audioError: errText, ttsAvailable: false } : m))
          );
          return;
        }
      }

      try {
        playerRef.current?.unlock();
        handleStopSpeaking();
        const sessionToken = { aborted: false };
        activeStreamAbortRef.current = sessionToken;

        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, audioError: undefined, ttsAvailable: true } : m))
        );
        if (finishTimerRef.current) {
          window.clearTimeout(finishTimerRef.current);
          finishTimerRef.current = null;
        }
        // Stay in 'thinking' until the player receives and actually starts playing real audio
        setAvatarState('thinking');
        setActiveSpeakingMsgId(msg.id);
        const streamDone = playerRef.current!.startStream();

        try {
          const collected = await managerRef.current!.synthesizeSpeech(
            msg.text,
            msg.language,
            (chunk) => {
              if (!sessionToken.aborted) {
                playerRef.current?.enqueueChunk(chunk);
              }
            }
          );
          if (collected.length > 0) {
            if (audioCacheRef.current.size > 24) {
              const firstKey = audioCacheRef.current.keys().next().value;
              if (firstKey) audioCacheRef.current.delete(firstKey);
            }
            audioCacheRef.current.set(audioCacheKey, collected);
            void saveCachedAudio(audioCacheKey, collected);
          }
          playerRef.current?.endStream();
        } catch (synthErr) {
          playerRef.current?.endStream();
          throw synthErr;
        }

        await streamDone;
        if (sessionToken.aborted) return;
        setActiveSpeakingMsgId(null);
        // Set FINISHED first, then gentle idle reset so the exact voice state sequence stays clear
        setAvatarState('finished');
        finishTimerRef.current = window.setTimeout(() => {
          setAvatarState((cur) =>
            cur === 'finished' || cur === 'happy' || cur === 'explaining' || cur === 'concerned'
              ? 'idle'
              : cur
          );
          setAvatarMood('neutral');
        }, 2600);
      } catch (err) {
        playerRef.current?.stop();
        setActiveSpeakingMsgId(null);
        setAvatarMood('concerned');
        setAvatarState('concerned');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id
              ? { ...m, audioError: (err as Error)?.message || 'Audio playback failed.' }
              : m
          )
        );
      }
    },
    [handleStopSpeaking, prefs.autoSpeak]
  );

  const handleSendMessage = useCallback(
    async (
      rawText: string,
      inputMode: 'text' | 'voice' | 'document' = 'text',
      explicitLang?: LanguageCode,
      options?: { forceFreshLLM?: boolean; allowCachedStarter?: boolean }
    ) => {
      const trimmed = rawText.trim();
      const attachment = pendingAttachment;
      if (!trimmed && !attachment?.extractedText) return;
      if (isGenerating) return;

      setGlobalError(null);
      // Unlock Web Audio synchronously within user interaction so delayed AI/TTS plays automatically
      playerRef.current?.unlock();
      handleStopSpeaking();

      const detectedLang = detectLanguage(
        trimmed || attachment?.extractedText || '',
        explicitLang ?? prefs.language
      );
      const userPromptText =
        trimmed ||
        `Please read and explain this attached ${attachment?.source === 'document' ? 'document' : 'image'}.`;

      const llmState = modelStatuses['llm'];
      const isLlmLoaded = llmState?.stage === 'ready';
      const cacheKey = `${detectedLang}::${prefs.detailLevel}::${userPromptText
        .toLowerCase()
        .replace(/[?.!,।]/g, '')
        .trim()}`;

      // Check locally verified instant starter answer or prior local session answer
      const isFirstTurnOrStarter =
        !options?.forceFreshLLM && !attachment?.extractedText && inputMode !== 'document';
      const cachedStarterAnswer =
        isFirstTurnOrStarter && (options?.allowCachedStarter || !isLlmLoaded)
          ? findCachedQuickAnswer(userPromptText, detectedLang)
          : null;
      const sessionCachedAnswer =
        isFirstTurnOrStarter && !options?.forceFreshLLM
          ? quickAnswerCacheRef.current.get(cacheKey) ?? null
          : null;
      const instantAnswer = !isLlmLoaded
        ? cachedStarterAnswer
        : options?.allowCachedStarter && cachedStarterAnswer
        ? cachedStarterAnswer
        : sessionCachedAnswer;

      // Always auto-speak voice input responses without needing an extra click
      const shouldAutoSpeak = inputMode === 'voice' || prefs.autoSpeak;

      if (!isLlmLoaded && !instantAnswer) {
        setGlobalError(
          'Local AI model is not loaded yet. Open Offline Models, download Qwen 2.5, and complete the self-test before sending custom questions.'
        );
        return;
      }

      const threadId = activeThreadId;
      const userMsg: ChatMessage = {
        id: makeMsgId(),
        threadId,
        role: 'user',
        text: userPromptText,
        language: detectedLang,
        inputMode,
        timestamp: Date.now(),
        attachment: attachment
          ? {
              id: attachment.id,
              name: attachment.name,
              mimeType: attachment.mimeType,
              sizeBytes: attachment.sizeBytes,
              extractedText: attachment.extractedText,
              source: attachment.source,
            }
          : undefined,
      };

      // React immediately on frame 0 before any storage I/O
      setAvatarState('thinking');
      const updatedHistory = [...messages, userMsg];
      setMessages(updatedHistory);
      setInputText('');
      setPendingAttachment(null);
      void saveMessage(userMsg);

      const isNewThread = !threads.some((t) => t.id === threadId);
      const threadMeta: ConversationThread = {
        id: threadId,
        title: isNewThread
          ? userPromptText.slice(0, 48)
          : threads.find((t) => t.id === threadId)?.title || userPromptText.slice(0, 48),
        language: detectedLang,
        updatedAt: Date.now(),
        messageCount: updatedHistory.length,
      };
      void upsertThread(threadMeta);
      setThreads((prev) => [threadMeta, ...prev.filter((t) => t.id !== threadId)]);

      // Local Knowledge Retrieval (RAG)
      const retrievalQuery = attachment?.extractedText
        ? `${userPromptText} ${attachment.extractedText.slice(0, 400)}`
        : userPromptText;
      const rag = retrieveKnowledge(retrievalQuery, knowledgeDocs, messages, 3);

      // Instant verified local cache path for quick starter questions when LLM isn't ready yet or repeat query
      if (instantAnswer && (!isLlmLoaded || options?.allowCachedStarter || sessionCachedAnswer)) {
        const instantMsg: ChatMessage = {
          id: makeMsgId(),
          threadId,
          role: 'assistant',
          text: instantAnswer,
          language: detectedLang,
          timestamp: Date.now(),
          sources: rag.sources.length > 0 ? rag.sources : undefined,
          generatedByModel: sessionCachedAnswer ? llmState?.modelId : 'Local Verified Guide',
          isCachedQuickAnswer: Boolean(cachedStarterAnswer),
          isStreaming: false,
        };
        setMessages((prev) => [...prev, instantMsg]);
        void saveMessage(instantMsg);
        void upsertThread({
          ...threadMeta,
          updatedAt: Date.now(),
          messageCount: updatedHistory.length + 1,
        });
        if (shouldAutoSpeak) {
          await speakMessage(instantMsg, true);
        } else {
          setAvatarState('finished');
          finishTimerRef.current = window.setTimeout(() => {
            setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
          }, 1600);
        }
        return;
      }

      setIsGenerating(true);

      const lengthInstruction =
        prefs.detailLevel === 'detailed'
          ? 'Give a thorough explanation with clear examples and steps.'
          : 'Keep the answer short, direct, and easy to understand (2 to 4 concise sentences).';

      const systemParts = [
        'You are Saarthi AI, an offline multilingual guide for Indian communities.',
        `Respond in ${langCodeToName(detectedLang)}. ${langCodeToScriptInstruction(detectedLang)}`,
        lengthInstruction,
        'Start directly with the answer. No greetings or filler.',
        'Do not invent scheme rules, amounts, or medical diagnoses. If unsure, advise verifying on official portals or with a doctor.',
      ];

      if (rag.contextBlock) {
        systemParts.push(`\nLocal reference:\n${rag.contextBlock}`);
      }

      const historyForLLM: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemParts.join('\n') },
      ];

      const priorTurns = messages.slice(-4);
      for (const m of priorTurns) {
        historyForLLM.push({
          role: m.role,
          content: m.text.slice(0, 600),
        });
      }

      const finalUserContent = attachment?.extractedText
        ? `${userPromptText}\n\n[Extracted from "${attachment.name}"]:\n${attachment.extractedText.slice(0, 1800)}`
        : userPromptText;

      historyForLLM.push({ role: 'user', content: finalUserContent });

      const assistantMsgId = makeMsgId();
      const placeholderAssistant: ChatMessage = {
        id: assistantMsgId,
        threadId,
        role: 'assistant',
        text: '',
        language: detectedLang,
        timestamp: Date.now(),
        sources: rag.sources.length > 0 ? rag.sources : undefined,
        generatedByModel: llmState.modelId,
        isStreaming: true,
      };
      setMessages((prev) => [...prev, placeholderAssistant]);

      // Prepare live streaming sentence-to-speech while the local LLM generates the answer
      const langMeta = getLanguageMeta(detectedLang);
      const ttsKey = `tts-${detectedLang}`;
      const ttsStateNow = modelStatusesRef.current[ttsKey];
      const isVoiceReadyOrWarming =
        ttsStateNow?.stage === 'ready' ||
        ttsStateNow?.stage === 'downloading' ||
        ttsStateNow?.stage === 'loading' ||
        ttsStateNow?.stage === 'testing';
      const isVoiceCached =
        isVoiceReadyOrWarming ||
        cachedModelIdsRef.current.has(langMeta.ttsModelId) ||
        (shouldAutoSpeak
          ? await isModelCachedInBrowser(langMeta.ttsModelId).then((ok) => {
              if (ok) cachedModelIdsRef.current.add(langMeta.ttsModelId);
              return ok;
            })
          : false);

      // Kick off missing voice download in parallel when online so speech starts as fast as possible
      if (shouldAutoSpeak && !isVoiceReadyOrWarming && !isVoiceCached && navigator.onLine) {
        void requestPersistentStorage().then(() =>
          managerRef.current?.loadTTSVoice(detectedLang).catch(() => {})
        );
      }

      const canStreamLiveTTS = shouldAutoSpeak && (isVoiceReadyOrWarming || isVoiceCached);
      const streamToken = { aborted: false };
      let liveStreamStarted = false;
      let liveStreamDone: Promise<void> | null = null;
      let consumedChars = 0;
      let queuedSentenceCount = 0;
      let liveSpeechChain: Promise<void> = Promise.resolve();
      let liveTtsError: string | null = null;
      const collectedLiveChunks: AudioBufferPayload[] = [];

      const queueSentenceForSpeech = (sentence: string) => {
        if (!canStreamLiveTTS || streamToken.aborted) return;
        if (!liveStreamStarted) {
          liveStreamStarted = true;
          activeStreamAbortRef.current = streamToken;
          if (finishTimerRef.current) {
            window.clearTimeout(finishTimerRef.current);
            finishTimerRef.current = null;
          }
          setActiveSpeakingMsgId(assistantMsgId);
          liveStreamDone = playerRef.current!.startStream();
        }
        queuedSentenceCount += 1;
        liveSpeechChain = liveSpeechChain.then(async () => {
          if (streamToken.aborted) return;
          try {
            await managerRef.current!.synthesizeSpeech(sentence, detectedLang, (chunk) => {
              if (!streamToken.aborted) {
                collectedLiveChunks.push(chunk);
                playerRef.current?.enqueueChunk(chunk);
              }
            });
          } catch (err) {
            liveTtsError = (err as Error)?.message || 'Live speech synthesis failed.';
          }
        });
      };

      try {
        // Use fast greedy decoding (temperature 0) for concise mode to cut response latency
        const finalText = await managerRef.current!.generate(
          historyForLLM,
          {
            maxNewTokens: prefs.detailLevel === 'detailed' ? 320 : 155,
            temperature: prefs.detailLevel === 'detailed' ? 0.2 : 0,
          },
          (partialText) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, text: partialText, isStreaming: true } : m
              )
            );
            // Stream each completed phrase straight into offline TTS while the LLM keeps writing;
            // use a short first phrase so the avatar starts speaking almost immediately!
            if (canStreamLiveTTS && !streamToken.aborted) {
              let extracted = extractCompletedSentence(
                partialText,
                consumedChars,
                queuedSentenceCount === 0
              );
              while (extracted) {
                consumedChars = extracted.nextConsumed;
                queueSentenceForSpeech(extracted.sentence);
                extracted = extractCompletedSentence(
                  partialText,
                  consumedChars,
                  queuedSentenceCount === 0
                );
              }
            }
          }
        );

        const finishedAssistant: ChatMessage = {
          ...placeholderAssistant,
          text: finalText,
          isStreaming: false,
          timestamp: Date.now(),
        };

        if (!attachment?.extractedText && messages.length === 0) {
          quickAnswerCacheRef.current.set(cacheKey, finalText);
        }

        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? finishedAssistant : m))
        );
        void saveMessage(finishedAssistant);
        void upsertThread({
          ...threadMeta,
          updatedAt: Date.now(),
          messageCount: updatedHistory.length + 1,
        });
        setIsGenerating(false);

        if (!shouldAutoSpeak) {
          setAvatarState('finished');
          finishTimerRef.current = window.setTimeout(() => {
            setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
          }, 1600);
          return;
        }

        if (canStreamLiveTTS && !streamToken.aborted) {
          // Flush any remaining tail sentence not yet sent to TTS
          const tail = sanitizeForTTS(finalText.slice(consumedChars));
          if (tail) {
            queueSentenceForSpeech(tail);
          }

          if (queuedSentenceCount > 0 && liveStreamDone) {
            await liveSpeechChain;
            if (collectedLiveChunks.length > 0 && !liveTtsError && !streamToken.aborted) {
              const liveCacheKey = `${detectedLang}::${finalText.trim()}`;
              if (audioCacheRef.current.size > 24) {
                const firstKey = audioCacheRef.current.keys().next().value;
                if (firstKey) audioCacheRef.current.delete(firstKey);
              }
              audioCacheRef.current.set(liveCacheKey, collectedLiveChunks);
              void saveCachedAudio(liveCacheKey, collectedLiveChunks);
            }
            playerRef.current?.endStream();
            await liveStreamDone;
            if (streamToken.aborted) return;
            setActiveSpeakingMsgId(null);

            if (liveTtsError) {
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, audioError: liveTtsError! } : m))
              );
              setAvatarMood('concerned');
              setAvatarState('concerned');
            } else {
              const finalMood = inferAvatarMood(finalText);
              setAvatarMood(finalMood);
              setAvatarState('finished');
              finishTimerRef.current = window.setTimeout(() => {
                setAvatarState((cur) => (cur === 'finished' ? 'idle' : cur));
                setAvatarMood('neutral');
              }, 2600);
            }
            return;
          }
        }

        // Fallback to standard full-answer speakMessage (handles auto-download if voice just started warming)
        await speakMessage(finishedAssistant, true);
      } catch (err) {
        streamToken.aborted = true;
        if (liveStreamStarted) {
          playerRef.current?.stop();
          setActiveSpeakingMsgId(null);
        }
        const errMsg = (err as Error)?.message || 'Generation failed.';
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
        setGlobalError(errMsg);
        setIsGenerating(false);
        setAvatarState('idle');
      }
    },
    [
      activeThreadId,
      handleStopSpeaking,
      isGenerating,
      knowledgeDocs,
      messages,
      modelStatuses,
      pendingAttachment,
      prefs.autoSpeak,
      prefs.detailLevel,
      prefs.language,
      speakMessage,
      threads,
    ]
  );

  const handleMicToggle = useCallback(async () => {
    setGlobalError(null);
    // Unlock audio output synchronously when user taps microphone so automatic spoken reply works
    playerRef.current?.unlock();

    if (isRecording && micRef.current) {
      setIsRecording(false);
      setIsTranscribing(true);
      setAvatarState('thinking');
      try {
        const rec = await micRef.current.stop();
        micRef.current = null;
        if (rec.durationSec < 0.3 || rec.rmsEnergy < 0.0025 || rec.peak < 0.01) {
          setGlobalError(
            'Recording was too short or quiet. Please tap the microphone, speak clearly, and tap Stop when finished.'
          );
          setIsTranscribing(false);
          setAvatarMood('concerned');
          setAvatarState('concerned');
          return;
        }

        // Use genuine Whisper auto-detection when enabled so English/Telugu/Hindi are identified automatically
        const langHint = autoDetectMicLang ? 'auto' : langCodeToShort(prefs.language);
        const text = await managerRef.current!.transcribe(rec.audio, langHint);
        setIsTranscribing(false);
        const cleaned = (text || '').trim();
        if (!cleaned) {
          setGlobalError(
            'Could not recognize clear speech from the recording. Try speaking slightly louder closer to the microphone or switching to Whisper Small for stronger Indic accuracy.'
          );
          setAvatarMood('concerned');
          setAvatarState('concerned');
          return;
        }

        const spokenLang = detectLanguage(cleaned, prefs.language);
        if (spokenLang !== prefs.language) {
          void updatePrefs({ language: spokenLang });
        }

        if (prefs.autoSubmitVoice) {
          await handleSendMessage(cleaned, 'voice', spokenLang);
        } else {
          setInputText(cleaned);
          setAvatarState('idle');
          setAvatarMood('neutral');
        }
      } catch (err) {
        setIsTranscribing(false);
        setAvatarMood('concerned');
        setAvatarState('concerned');
        setGlobalError((err as Error)?.message || 'Offline speech transcription failed.');
      }
      return;
    }

    // Check ASR model readiness first — never use online SpeechRecognition fallback
    const asrState = modelStatusesRef.current['asr'];
    if (!asrState || asrState.stage !== 'ready') {
      const asrCached = await isModelCachedInBrowser(prefs.selectedAsrModelId);
      if (!asrCached) {
        setGlobalError(
          'Offline Whisper speech recognition model is not downloaded yet. Open Offline Models to download and verify Whisper.'
        );
        return;
      }
      setGlobalError('Loading cached Whisper speech model into memory… please try again in a few seconds.');
      managerRef.current?.loadASR(prefs.selectedAsrModelId).catch(() => {});
      return;
    }

    handleStopSpeaking();
    try {
      const controller = await startLocalMicRecording((lvl) => setAudioLevel(lvl));
      micRef.current = controller;
      setIsRecording(true);
      setAvatarMood('neutral');
      setAvatarState('listening');
    } catch (err) {
      setGlobalError((err as Error)?.message || 'Could not start microphone.');
      setAvatarMood('concerned');
      setAvatarState('concerned');
    }
  }, [
    autoDetectMicLang,
    handleSendMessage,
    handleStopSpeaking,
    isRecording,
    prefs.autoSubmitVoice,
    prefs.language,
    prefs.selectedAsrModelId,
    updatePrefs,
  ]);

  const handleFileAttach = useCallback(
    async (file: File, source: 'camera' | 'image' | 'document') => {
      setGlobalError(null);
      setOcrStatus(`Processing ${file.name} locally…`);
      try {
        const res = await extractLocalDocumentText(file, prefs.language, (msg, pct) => {
          setOcrStatus(`${msg} (${pct}%)`);
        });
        const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        setPendingAttachment({
          id: `att-${Date.now()}`,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          previewUrl,
          extractedText: res.text,
          source,
        });
        if (!res.text) {
          setGlobalError('No readable text was detected in this image. Try clearer lighting or a sharper photo.');
        }
      } catch (err) {
        setGlobalError((err as Error)?.message || 'Failed to read file locally.');
      } finally {
        setOcrStatus(null);
      }
    },
    [prefs.language]
  );

  const handleNewChat = useCallback(() => {
    handleStopSpeaking();
    const id = makeThreadId();
    setActiveThreadId(id);
    setMessages([]);
    setPendingAttachment(null);
    setGlobalError(null);
  }, [handleStopSpeaking]);

  const handleSelectThread = useCallback(async (id: string) => {
    handleStopSpeaking();
    setActiveThreadId(id);
    const msgs = await getMessagesForThread(id);
    setMessages(msgs);
    setView('chat');
  }, [handleStopSpeaking]);

  const handleClearAllChats = useCallback(async () => {
    handleStopSpeaking();
    await clearAllConversations();
    setThreads([]);
    setMessages([]);
    setActiveThreadId(makeThreadId());
  }, [handleStopSpeaking]);

  const handleDeleteSingleThread = useCallback(
    async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      await deleteThread(id);
      const remaining = threads.filter((t) => t.id !== id);
      setThreads(remaining);
      if (id === activeThreadId) {
        if (remaining.length > 0) {
          setActiveThreadId(remaining[0].id);
          setMessages(await getMessagesForThread(remaining[0].id));
        } else {
          setActiveThreadId(makeThreadId());
          setMessages([]);
        }
      }
    },
    [activeThreadId, threads]
  );

  const handleDownloadLlm = useCallback(
    async (id?: string) => {
      const targetId = id || prefs.selectedLlmModelId;
      const opt = LLM_MODELS.find((m) => m.id === targetId) ?? LLM_MODELS[0];
      updateModelStatus('llm', {
        modelId: opt.id,
        displayName: opt.label,
        approxSizeMB: opt.approxSizeMB,
      });
      await requestPersistentStorage();
      await managerRef.current?.loadLLM(targetId).catch(() => {});
    },
    [prefs.selectedLlmModelId, updateModelStatus]
  );

  const handleDownloadAsr = useCallback(
    async (id?: string) => {
      const targetId = id || prefs.selectedAsrModelId;
      const opt = ASR_MODELS.find((m) => m.id === targetId) ?? ASR_MODELS[0];
      updateModelStatus('asr', {
        modelId: opt.id,
        displayName: opt.label,
        approxSizeMB: opt.approxSizeMB,
      });
      await requestPersistentStorage();
      await managerRef.current?.loadASR(targetId).catch(() => {});
    },
    [prefs.selectedAsrModelId, updateModelStatus]
  );

  const handleDownloadVoice = useCallback(
    async (lang: LanguageCode, replayMsg?: ChatMessage) => {
      playerRef.current?.unlock();
      if (replayMsg) {
        pendingAutoSpeakRef.current = replayMsg;
      }
      await requestPersistentStorage();
      try {
        await managerRef.current?.loadTTSVoice(lang);
        const toReplay = pendingAutoSpeakRef.current;
        if (toReplay && toReplay.language === lang) {
          pendingAutoSpeakRef.current = null;
          setMessages((prev) =>
            prev.map((m) => (m.id === toReplay.id ? { ...m, audioError: undefined, ttsAvailable: true } : m))
          );
          await speakMessage(toReplay, true);
        }
      } catch (err) {
        const msgText = (err as Error)?.message || `Failed to download ${lang} voice model.`;
        if (replayMsg) {
          pendingAutoSpeakRef.current = null;
          setMessages((prev) =>
            prev.map((m) => (m.id === replayMsg.id ? { ...m, audioError: msgText } : m))
          );
        } else {
          setGlobalError(msgText);
        }
      }
    },
    [speakMessage]
  );

  const handlePlayVoiceSample = useCallback(
    async (lang: LanguageCode) => {
      playerRef.current?.unlock();
      setGlobalError(null);
      const meta = getLanguageMeta(lang);
      const cached = lastSampleAudioRef.current[lang];
      try {
        if (cached) {
          await playAudioPayload([cached]);
          return;
        }
        setAvatarState('thinking');
        const chunks = await managerRef.current!.synthesizeSpeech(meta.samplePhrase, lang);
        await playAudioPayload(chunks);
      } catch (err) {
        setAvatarState('concerned');
        setGlobalError((err as Error)?.message || 'Failed to play sample audio.');
      }
    },
    [playAudioPayload]
  );

  const handleDownloadAllRequired = useCallback(async () => {
    await requestPersistentStorage();
    await handleDownloadLlm();
    await handleDownloadAsr();
    // Primary languages: Telugu, Hindi, English
    await handleDownloadVoice('te-IN');
    await handleDownloadVoice('hi-IN');
    await handleDownloadVoice('en-IN');
    await refreshStorage();
  }, [handleDownloadAsr, handleDownloadLlm, handleDownloadVoice, refreshStorage]);

  const handleClearCache = useCallback(async () => {
    await clearTransformersCache();
    setModelStatuses(buildInitialModelStatuses(prefs));
    lastSampleAudioRef.current = {};
    audioCacheRef.current.clear();
    cachedModelIdsRef.current.clear();
    await refreshStorage();
  }, [prefs, refreshStorage]);

  const handleAddKnowledge = useCallback(async (doc: KnowledgeDoc) => {
    await addCustomKnowledgeDoc(doc);
    setKnowledgeDocs((prev) => [doc, ...prev]);
  }, []);

  const handleDeleteKnowledge = useCallback(async (id: string) => {
    await deleteKnowledgeDoc(id);
    setKnowledgeDocs((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const handleRunPromptInChat = useCallback(
    (prompt: string, lang: LanguageCode) => {
      void updatePrefs({ language: lang });
      setView('chat');
      setInputText(prompt);
      if (modelStatuses['llm']?.stage === 'ready') {
        void handleSendMessage(prompt, 'text', lang);
      }
    },
    [handleSendMessage, modelStatuses, updatePrefs]
  );

  const isLlmReady = modelStatuses['llm']?.stage === 'ready';
  const isAsrReady = modelStatuses['asr']?.stage === 'ready';
  const primaryOfflineReady =
    isLlmReady &&
    isAsrReady &&
    modelStatuses['tts-te-IN']?.stage === 'ready' &&
    modelStatuses['tts-hi-IN']?.stage === 'ready' &&
    modelStatuses['tts-en-IN']?.stage === 'ready';

  const activeVoiceStatus = modelStatuses[`tts-${prefs.language}`];
  const isActiveVoiceDownloading =
    activeVoiceStatus?.stage === 'downloading' ||
    activeVoiceStatus?.stage === 'loading' ||
    activeVoiceStatus?.stage === 'testing';

  const avatarLabel = isRecording
    ? ui.listening
    : isTranscribing
    ? ui.transcribing
    : isSpeaking
    ? ui.speaking
    : isGenerating
    ? ui.thinking
    : isActiveVoiceDownloading && avatarState === 'thinking'
    ? `Preparing ${getLanguageMeta(prefs.language).englishName} voice (${activeVoiceStatus?.progress || 0}%)…`
    : avatarState === 'concerned'
    ? 'Here to help carefully'
    : avatarState === 'happy'
    ? 'Glad to help'
    : avatarState === 'explaining'
    ? 'Explaining clearly'
    : avatarState === 'finished'
    ? ui.finished
    : ui.idle;

  return (
    <div className="saarthi-bg min-h-screen flex flex-col relative overflow-x-clip">
      <Starfield />

      {/* Top Navigation Bar — Clean 3-zone contract */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 border-b border-white/10 bg-[#0A0818]/85 backdrop-blur-md">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => setView('chat')}
          className="flex items-center gap-2.5 text-lg font-bold font-display tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img src="/icon.svg" alt="" className="w-7 h-7 rounded-lg" />
          <span>{ui.appName}</span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {(
            [
              { id: 'chat', label: ui.navChat },
              { id: 'models', label: ui.navModels },
              { id: 'knowledge', label: ui.navKnowledge },
              { id: 'tests', label: ui.navTests },
            ] as Array<{ id: ActiveView; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                view === item.id
                  ? 'text-white border-[#7C5CFF]'
                  : 'text-[#B2ABCF] border-transparent hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <PWAInstallButton label={ui.installApp} />
          <span
            className={`text-xs font-medium whitespace-nowrap flex items-center gap-1.5 ${
              primaryOfflineReady
                ? 'text-emerald-300'
                : isOnline
                ? 'text-[#B9B2DA]'
                : 'text-amber-300'
            }`}
          >
            {!isOnline && <WifiOff className="w-3.5 h-3.5" />}
            <span>{primaryOfflineReady ? ui.offlineReady : isOnline ? ui.setupNeeded : ui.offlineMode}</span>
          </span>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <nav className="md:hidden relative z-20 flex items-center justify-around gap-1 px-2 py-2 border-b border-white/10 bg-[#0C0A1C]/90 overflow-x-auto">
        {(
          [
            { id: 'chat', label: ui.navChat },
            { id: 'models', label: ui.navModels },
            { id: 'knowledge', label: ui.navKnowledge },
            { id: 'tests', label: ui.navTests },
          ] as Array<{ id: ActiveView; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
              view === item.id ? 'bg-[#7C5CFF] text-white' : 'text-[#BDB7DB]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Fixed Right-Side Language Selector */}
      <LanguageSelector
        selected={prefs.language}
        onChange={handleLanguageChange}
        modelStatuses={modelStatuses}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col min-h-0">
        {view === 'models' && (
          <ModelsView
            modelStatuses={modelStatuses}
            selectedLlmModelId={prefs.selectedLlmModelId}
            selectedAsrModelId={prefs.selectedAsrModelId}
            storageStats={storageStats}
            isOnline={isOnline}
            onSelectLlmModel={(id) => {
              void updatePrefs({ selectedLlmModelId: id });
              const opt = LLM_MODELS.find((m) => m.id === id) ?? LLM_MODELS[0];
              updateModelStatus('llm', {
                modelId: opt.id,
                displayName: opt.label,
                approxSizeMB: opt.approxSizeMB,
                stage: 'not_downloaded',
                progress: 0,
                statusMessage: 'Click Download & Verify AI to switch model.',
              });
            }}
            onSelectAsrModel={(id) => {
              void updatePrefs({ selectedAsrModelId: id });
              const opt = ASR_MODELS.find((m) => m.id === id) ?? ASR_MODELS[0];
              updateModelStatus('asr', {
                modelId: opt.id,
                displayName: opt.label,
                approxSizeMB: opt.approxSizeMB,
                stage: 'not_downloaded',
                progress: 0,
                statusMessage: 'Click Download & Verify Whisper to switch model.',
              });
            }}
            onDownloadLlm={handleDownloadLlm}
            onDownloadAsr={handleDownloadAsr}
            onDownloadVoice={handleDownloadVoice}
            onPlayVoiceSample={handlePlayVoiceSample}
            onDownloadAllRequired={handleDownloadAllRequired}
            onRequestPersist={() => void requestPersistentStorage().then(refreshStorage)}
            onClearCache={handleClearCache}
          />
        )}

        {view === 'knowledge' && (
          <KnowledgeView
            docs={knowledgeDocs}
            language={prefs.language}
            onAddDoc={handleAddKnowledge}
            onDeleteDoc={handleDeleteKnowledge}
            onAskAbout={(q) => handleRunPromptInChat(q, prefs.language)}
          />
        )}

        {view === 'tests' && (
          <DiagnosticsView
            modelStatuses={modelStatuses}
            isOnline={isOnline}
            onRunPromptInChat={handleRunPromptInChat}
            onOpenModels={() => setView('models')}
          />
        )}

        {view === 'chat' && (
          <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:pr-32 pt-4 pb-4 gap-6 items-stretch min-h-[calc(100vh-4rem)]">
            {/* Left Stage: Speaking Moon Avatar + Speaker Controls + History */}
            <aside className="lg:w-[310px] shrink-0 flex flex-col gap-5 lg:border-r lg:border-white/10 lg:pr-6">
              <div className="flex flex-col items-center justify-center py-3 rounded-2xl bg-[#121024]/70 border border-white/10">
                <div className="w-full px-3 sm:hidden mb-2">
                  <MobileLanguageBar
                    selected={prefs.language}
                    onChange={handleLanguageChange}
                    modelStatuses={modelStatuses}
                  />
                </div>
                <MoonAvatar
                  state={avatarState}
                  mood={avatarMood}
                  audioLevel={audioLevel}
                  size={188}
                  label={avatarLabel}
                />

                {/* Mic Auto-Detect Toggle */}
                <button
                  type="button"
                  onClick={() => setAutoDetectMicLang((v) => !v)}
                  className="mt-1 text-[11px] text-[#A69FCC] hover:text-white underline underline-offset-4 cursor-pointer"
                  title="Toggle automatic spoken language detection vs selected language hint for Whisper"
                >
                  {autoDetectMicLang
                    ? 'Mic: Auto-detect language'
                    : `Mic: Force ${getLanguageMeta(prefs.language).englishName}`}
                </button>

                {/* Speaker & Voice Controls */}
                <div className="mt-3 px-4 w-full flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void updatePrefs({ autoSpeak: !prefs.autoSpeak })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.autoSpeak
                        ? 'bg-[#7C5CFF]/20 border-[#7C5CFF]/55 text-[#EFEBFF]'
                        : 'bg-white/5 border-white/12 text-[#AAA3CF]'
                    }`}
                  >
                    {prefs.autoSpeak ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span>{prefs.autoSpeak ? ui.autoSpeak : ui.muted}</span>
                  </button>

                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={handleStopSpeaking}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-rose-200 cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>{ui.stopAudio}</span>
                    </button>
                  )}
                </div>

                {/* Response Detail & Voice Submit Preferences */}
                <div className="mt-3 px-4 pb-1 w-full flex items-center justify-between gap-2 text-[11px] text-[#A9A2CF]">
                  <button
                    type="button"
                    onClick={() =>
                      void updatePrefs({
                        detailLevel: prefs.detailLevel === 'concise' ? 'detailed' : 'concise',
                      })
                    }
                    className="hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {prefs.detailLevel === 'concise' ? ui.detailConcise : ui.detailDetailed}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void updatePrefs({ autoSubmitVoice: !prefs.autoSubmitVoice })
                    }
                    className="hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {prefs.autoSubmitVoice ? ui.autoSubmitVoice : ui.reviewBeforeSend}
                  </button>
                </div>
              </div>

              {/* Conversation Memory Sidebar */}
              <div className="hidden lg:flex flex-col flex-1 min-h-0 gap-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-medium text-[#A69FCC]">Recent Conversations</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleNewChat}
                      title={ui.newChat}
                      className="flex items-center gap-1 text-xs text-[#C7B8FF] hover:text-white cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>New</span>
                    </button>
                    {threads.length > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleClearAllChats()}
                        title={ui.clearChat}
                        className="text-[#9E97C6] hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                  {threads.length === 0 ? (
                    <p className="text-xs text-[#7E77A8] px-2 py-4">
                      Conversations are stored locally in IndexedDB on this device.
                    </p>
                  ) : (
                    threads.slice(0, 14).map((t) => (
                      <div
                        key={t.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => void handleSelectThread(t.id)}
                        onKeyDown={(e) => e.key === 'Enter' && void handleSelectThread(t.id)}
                        className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                          t.id === activeThreadId
                            ? 'bg-white/10 text-white'
                            : 'text-[#B2ABCF] hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{t.title}</span>
                        <button
                          type="button"
                          onClick={(e) => void handleDeleteSingleThread(t.id, e)}
                          aria-label="Delete thread"
                          className="opacity-0 group-hover:opacity-100 text-[#968FC0] hover:text-rose-300 shrink-0"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <p className="text-[11px] text-[#7E77A8] pt-2 border-t border-white/10">
                  {ui.localOnlyNote}
                </p>
              </div>
            </aside>

            {/* Right Main Conversation Column */}
            <section className="flex-1 flex flex-col min-w-0">
              {/* Setup Warning Banner if local LLM is not verified yet */}
              {!isLlmReady && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-[#191434] border border-[#7C5CFF]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs text-[#E3DCFF]">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{ui.modelMissingBanner}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('models')}
                    className="px-3.5 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {ui.openModelManager}
                  </button>
                </div>
              )}

              {/* Scrollable Messages Area */}
              <div className="flex-1 overflow-y-auto space-y-5 pr-1 pb-4 min-h-[300px]">
                {messages.length === 0 ? (
                  <div className="flex flex-col justify-start py-4 space-y-6">
                    <div className="space-y-2 max-w-2xl">
                      <p className="text-xs font-mono text-[#A69FCC]">
                        {getLanguageMeta(prefs.language).nativeName} · {getLanguageMeta(prefs.language).englishName} · Local Inference Only
                      </p>
                      <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight text-balance">
                        {ui.welcomeTitle}
                      </h1>
                      <p className="text-sm text-[#C2BBE0] leading-relaxed">
                        {ui.welcomeBody}
                      </p>
                    </div>

                    <QuickStartSection
                      language={prefs.language}
                      onSelectQuestion={(q) =>
                        void handleSendMessage(q, 'text', prefs.language, {
                          allowCachedStarter: !isLlmReady,
                        })
                      }
                      onFocusInput={() => textareaRef.current?.focus()}
                    />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    const langMeta = getLanguageMeta(msg.language);
                    const isThisSpeaking = activeSpeakingMsgId === msg.id && isSpeaking;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3.5 text-[14px] sm:text-[15px] leading-relaxed ${
                            isUser
                              ? 'bg-[#7C5CFF] text-white'
                              : 'bg-[#131026]/90 border border-white/10 text-[#F1EEFC]'
                          }`}
                        >
                          {msg.attachment && (
                            <div className="mb-2 pb-2 border-b border-white/20 text-xs flex items-center gap-2 opacity-90">
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{msg.attachment.name}</span>
                            </div>
                          )}

                          <div className="whitespace-pre-wrap break-words">
                            {msg.text || (msg.isStreaming ? '…' : '')}
                          </div>

                          {/* Local RAG Sources */}
                          {!isUser && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-[#A9A2CF] space-y-1">
                              <div>
                                Sources:{' '}
                                {msg.sources.map((s, idx) => (
                                  <React.Fragment key={s.id}>
                                    {idx > 0 && <span aria-hidden="true"> · </span>}
                                    {s.officialUrl ? (
                                      <a
                                        href={s.officialUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-[#C1B1FF] hover:text-white underline underline-offset-2"
                                      >
                                        {s.title}
                                      </a>
                                    ) : (
                                      <span>{s.title}</span>
                                    )}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Honest TTS Error + Recovery Action */}
                          {!isUser && msg.audioError && (() => {
                            const voiceStatus = modelStatuses[`tts-${msg.language}`];
                            const isVoiceBusy =
                              voiceStatus?.stage === 'downloading' ||
                              voiceStatus?.stage === 'loading' ||
                              voiceStatus?.stage === 'testing';
                            return (
                              <div className="mt-3 pt-2.5 border-t border-rose-400/20 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
                                <span className="flex items-start gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  <span>
                                    {isVoiceBusy
                                      ? `${voiceStatus?.statusMessage || 'Downloading voice…'}`
                                      : msg.audioError}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  disabled={isVoiceBusy}
                                  onClick={() => void handleDownloadVoice(msg.language, msg)}
                                  className="px-2.5 py-1 rounded-md bg-rose-500/25 hover:bg-rose-500/40 disabled:opacity-60 text-white font-medium cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                                >
                                  {isVoiceBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                                  <span>
                                    {isVoiceBusy
                                      ? `${voiceStatus?.progress || 0}%`
                                      : `${ui.downloadVoice} (${langMeta.englishName})`}
                                  </span>
                                </button>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Unboxed metadata & actions line */}
                        <div className="mt-1.5 px-1 flex flex-wrap items-center gap-2 text-[11px] text-[#958EC0]">
                          <span>{langMeta.nativeName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {msg.inputMode === 'voice' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Voice</span>
                            </>
                          )}
                          {!isUser && msg.isCachedQuickAnswer && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-300/90">Cached Verified Guide</span>
                              {isLlmReady && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const prevUser = messages
                                        .slice(0, messages.findIndex((m) => m.id === msg.id))
                                        .filter((m) => m.role === 'user')
                                        .pop();
                                      if (prevUser) {
                                        void handleSendMessage(prevUser.text, 'text', msg.language, {
                                          forceFreshLLM: true,
                                        });
                                      }
                                    }}
                                    className="text-[#C4B5FD] hover:text-white cursor-pointer"
                                  >
                                    Ask Live AI
                                  </button>
                                </>
                              )}
                            </>
                          )}
                          {!isUser && !msg.isStreaming && (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() =>
                                  isThisSpeaking
                                    ? handleStopSpeaking()
                                    : void speakMessage(msg, true)
                                }
                                className="flex items-center gap-1 text-[#B9A9FF] hover:text-white cursor-pointer"
                              >
                                {isThisSpeaking ? (
                                  <>
                                    <Square className="w-3 h-3 fill-current" />
                                    <span>{ui.stopAudio}</span>
                                  </>
                                ) : (
                                  <>
                                    <RotateCcw className="w-3 h-3" />
                                    <span>{ui.replay}</span>
                                  </>
                                )}
                              </button>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleSendMessage(
                                    `${ui.moreDetails}: ${msg.text.slice(0, 60)}`,
                                    'text',
                                    msg.language,
                                    { forceFreshLLM: true }
                                  )
                                }
                                className="text-[#A8A1D0] hover:text-white cursor-pointer"
                              >
                                {ui.moreDetails}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Error Bar */}
              {globalError && (
                <div className="mb-3 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-start justify-between gap-3 text-xs text-rose-200">
                  <span className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{globalError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setGlobalError(null)}
                    aria-label="Dismiss error"
                    className="text-rose-200/80 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* OCR Status */}
              {ocrStatus && (
                <div className="mb-2 px-3 py-2 rounded-lg bg-[#16122E] border border-white/10 flex items-center gap-2 text-xs text-[#D5CFF5]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9C82FF]" />
                  <span>{ocrStatus}</span>
                </div>
              )}

              {/* Attached File Preview */}
              {pendingAttachment && (
                <div className="mb-2 px-3 py-2 rounded-xl bg-[#16122E] border border-white/12 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {pendingAttachment.previewUrl ? (
                      <img
                        src={pendingAttachment.previewUrl}
                        alt={pendingAttachment.name}
                        className="w-9 h-9 rounded-md object-cover shrink-0"
                      />
                    ) : (
                      <FileText className="w-5 h-5 text-[#9C82FF] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-white font-medium truncate">
                        {pendingAttachment.name}
                      </div>
                      <div className="text-[#9E97C6] font-mono tabular-nums">
                        {(pendingAttachment.extractedText || '').length} characters read locally
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    aria-label="Remove attachment"
                    className="p-1 text-[#A7A0CE] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Bottom Composer */}
              <div className="pt-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSendMessage(inputText, 'text', prefs.language);
                  }}
                  className="p-2 rounded-2xl bg-[#14112A]/95 border border-white/15 focus-within:border-[#7C5CFF]/80 transition-colors flex flex-col gap-2"
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void handleSendMessage(inputText, 'text', prefs.language);
                      }
                    }}
                    placeholder={ui.askPlaceholder}
                    className="w-full resize-none bg-transparent px-3 pt-1.5 pb-1 text-sm sm:text-[15px] text-white placeholder:text-[#8680B2] focus:outline-none max-h-32"
                  />

                  <div className="flex items-center justify-between gap-2 px-1">
                    {/* Local input tools: Mic, Camera, Image, Document */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleMicToggle()}
                        aria-label={isRecording ? 'Stop recording' : 'Start offline voice input'}
                        title={ui.micPermissionHint}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer min-h-[40px] ${
                          isRecording
                            ? 'bg-sky-500 text-white shadow-[0_0_18px_rgba(56,189,248,0.5)]'
                            : 'bg-white/6 hover:bg-white/12 text-[#E5E0FA]'
                        }`}
                      >
                        {isRecording ? (
                          <MicOff className="w-4 h-4" />
                        ) : isTranscribing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Mic className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">
                          {isRecording ? ui.stop : isTranscribing ? 'Transcribing…' : 'Speak'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowCamera(true)}
                        aria-label={ui.openCamera}
                        title={ui.openCamera}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-white/12 text-[#CFC9EB] hover:text-white cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                      >
                        <Camera className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        aria-label={ui.uploadImage}
                        title={ui.uploadImage}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-white/12 text-[#CFC9EB] hover:text-white cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                      >
                        <ImageIcon className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => docInputRef.current?.click()}
                        aria-label={ui.uploadDoc}
                        title={ui.uploadDoc}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-white/12 text-[#CFC9EB] hover:text-white cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFileAttach(f, 'image');
                          e.target.value = '';
                        }}
                      />
                      <input
                        ref={docInputRef}
                        type="file"
                        accept=".txt,.md,.csv,.json,text/*,image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFileAttach(f, 'document');
                          e.target.value = '';
                        }}
                      />
                    </div>

                    {/* Send / Stop Generation */}
                    {isGenerating ? (
                      <button
                        type="button"
                        onClick={() => managerRef.current?.interruptGeneration()}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/90 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer min-h-[40px]"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{ui.stop}</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!inputText.trim() && !pendingAttachment}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#8E72FF] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer min-h-[40px]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{ui.send}</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </section>
          </div>
        )}
      </main>

      <CameraCaptureModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={(file) => void handleFileAttach(file, 'camera')}
      />
    </div>
  );
}

import {
  AudioBufferPayload,
  getLanguageMeta,
  LanguageCode,
  ModelStatusInfo,
} from '../types/saarthi';
import { splitTextForTTS } from './audioEngine';

type StatusListener = (key: string, patch: Partial<ModelStatusInfo>) => void;

interface PendingLLM {
  onToken: (fullText: string) => void;
  resolve: (text: string) => void;
  reject: (err: Error) => void;
}

interface PendingASR {
  resolve: (text: string) => void;
  reject: (err: Error) => void;
}

interface PendingTTS {
  onChunk?: (chunk: AudioBufferPayload) => void;
  resolve: (chunks: AudioBufferPayload[]) => void;
  reject: (err: Error) => void;
  collected: AudioBufferPayload[];
}

let uid = 0;
function nextId(prefix: string): string {
  uid += 1;
  return `${prefix}-${Date.now()}-${uid}`;
}

export class LocalModelManager {
  private llmWorker: Worker | null = null;
  private asrWorker: Worker | null = null;
  private ttsWorker: Worker | null = null;

  private pendingLLM = new Map<string, PendingLLM>();
  private pendingASR = new Map<string, PendingASR>();
  private pendingTTS = new Map<string, PendingTTS>();

  private loadPromises = new Map<string, Promise<string>>();
  private onStatus: StatusListener;
  private onTestSampleAudio?: (payload: AudioBufferPayload, lang: LanguageCode) => void;

  constructor(
    onStatus: StatusListener,
    onTestSampleAudio?: (payload: AudioBufferPayload, lang: LanguageCode) => void
  ) {
    this.onStatus = onStatus;
    this.onTestSampleAudio = onTestSampleAudio;
  }

  private ensureLLMWorker(): Worker {
    if (!this.llmWorker) {
      this.llmWorker = new Worker(new URL('../workers/llm.worker.ts', import.meta.url), {
        type: 'module',
      });
      this.llmWorker.onmessage = (ev: MessageEvent) => {
        const msg = ev.data;
        if (msg.type === 'status') {
          this.onStatus('llm', {
            modelId: msg.modelId,
            stage: msg.stage,
            progress: msg.progress ?? 0,
            statusMessage: msg.message,
            backend: msg.backend,
            downloadedFiles: msg.downloadedFiles,
            error: undefined,
          });
        } else if (msg.type === 'ready') {
          this.onStatus('llm', {
            modelId: msg.modelId,
            stage: 'ready',
            progress: 100,
            backend: msg.backend,
            lastVerifiedAt: Date.now(),
            testResult: msg.testResult,
            statusMessage: msg.message,
            error: undefined,
          });
          this.loadPromises.delete('llm');
          const waiter = this.pendingLoadResolvers.get('llm');
          if (waiter) {
            this.pendingLoadResolvers.delete('llm');
            waiter.resolve(msg.testResult || 'Ready');
          }
        } else if (msg.type === 'token') {
          this.pendingLLM.get(msg.requestId)?.onToken(msg.fullText);
        } else if (msg.type === 'done') {
          const p = this.pendingLLM.get(msg.requestId);
          if (p) {
            this.pendingLLM.delete(msg.requestId);
            p.resolve(msg.text);
          }
        } else if (msg.type === 'error') {
          if (msg.requestId) {
            const p = this.pendingLLM.get(msg.requestId);
            if (p) {
              this.pendingLLM.delete(msg.requestId);
              p.reject(new Error(msg.error));
            }
          } else {
            this.onStatus('llm', {
              stage: 'error',
              error: msg.error,
              statusMessage: 'Error loading local AI model',
            });
            const waiter = this.pendingLoadResolvers.get('llm');
            if (waiter) {
              this.pendingLoadResolvers.delete('llm');
              this.loadPromises.delete('llm');
              waiter.reject(new Error(msg.error));
            }
          }
        }
      };
    }
    return this.llmWorker;
  }

  private ensureASRWorker(): Worker {
    if (!this.asrWorker) {
      this.asrWorker = new Worker(new URL('../workers/asr.worker.ts', import.meta.url), {
        type: 'module',
      });
      this.asrWorker.onmessage = (ev: MessageEvent) => {
        const msg = ev.data;
        if (msg.type === 'status') {
          this.onStatus('asr', {
            modelId: msg.modelId,
            stage: msg.stage,
            progress: msg.progress ?? 0,
            statusMessage: msg.message,
            backend: msg.backend,
            downloadedFiles: msg.downloadedFiles,
            error: undefined,
          });
        } else if (msg.type === 'ready') {
          this.onStatus('asr', {
            modelId: msg.modelId,
            stage: 'ready',
            progress: 100,
            backend: msg.backend,
            lastVerifiedAt: Date.now(),
            testResult: msg.testResult,
            statusMessage: msg.message,
            error: undefined,
          });
          this.loadPromises.delete('asr');
          const waiter = this.pendingLoadResolvers.get('asr');
          if (waiter) {
            this.pendingLoadResolvers.delete('asr');
            waiter.resolve(msg.testResult || 'Ready');
          }
        } else if (msg.type === 'transcribed') {
          const p = this.pendingASR.get(msg.requestId);
          if (p) {
            this.pendingASR.delete(msg.requestId);
            p.resolve(msg.text);
          }
        } else if (msg.type === 'error') {
          if (msg.requestId) {
            const p = this.pendingASR.get(msg.requestId);
            if (p) {
              this.pendingASR.delete(msg.requestId);
              p.reject(new Error(msg.error));
            }
          } else {
            this.onStatus('asr', {
              stage: 'error',
              error: msg.error,
              statusMessage: 'Error loading Whisper model',
            });
            const waiter = this.pendingLoadResolvers.get('asr');
            if (waiter) {
              this.pendingLoadResolvers.delete('asr');
              this.loadPromises.delete('asr');
              waiter.reject(new Error(msg.error));
            }
          }
        }
      };
    }
    return this.asrWorker;
  }

  private ensureTTSWorker(): Worker {
    if (!this.ttsWorker) {
      this.ttsWorker = new Worker(new URL('../workers/tts.worker.ts', import.meta.url), {
        type: 'module',
      });
      this.ttsWorker.onmessage = (ev: MessageEvent) => {
        const msg = ev.data;
        const key = `tts-${msg.langKey}`;
        if (msg.type === 'status') {
          this.onStatus(key, {
            modelId: msg.modelId,
            stage: msg.stage,
            progress: msg.progress ?? 0,
            statusMessage: msg.message,
            downloadedFiles: msg.downloadedFiles,
            error: undefined,
          });
        } else if (msg.type === 'ready') {
          const patch: Partial<ModelStatusInfo> = {
            modelId: msg.modelId,
            stage: 'ready',
            progress: 100,
            backend: msg.backend,
            lastVerifiedAt: Date.now(),
            statusMessage: msg.message,
            error: undefined,
          };
          if (msg.testResult) {
            patch.testResult = msg.testResult;
          }
          this.onStatus(key, patch);
          if (msg.sampleAudio && msg.sampleRate) {
            this.onTestSampleAudio?.(
              { samples: msg.sampleAudio as Float32Array, sampleRate: msg.sampleRate as number },
              msg.langKey as LanguageCode
            );
          }
          this.loadPromises.delete(key);
          const waiter = this.pendingLoadResolvers.get(key);
          if (waiter) {
            this.pendingLoadResolvers.delete(key);
            waiter.resolve(msg.testResult || 'Ready');
          }
        } else if (msg.type === 'chunk') {
          const p = this.pendingTTS.get(msg.requestId);
          if (p && msg.chunk) {
            const payload = msg.chunk as AudioBufferPayload;
            p.collected.push(payload);
            p.onChunk?.(payload);
          }
        } else if (msg.type === 'synthesized_done') {
          const p = this.pendingTTS.get(msg.requestId);
          if (p) {
            this.pendingTTS.delete(msg.requestId);
            p.resolve(p.collected);
          }
        } else if (msg.type === 'error') {
          if (msg.requestId) {
            const p = this.pendingTTS.get(msg.requestId);
            if (p) {
              this.pendingTTS.delete(msg.requestId);
              p.reject(new Error(msg.error));
            }
          } else {
            this.onStatus(key, {
              stage: 'error',
              error: msg.error,
              statusMessage: 'Voice verification failed',
            });
            const waiter = this.pendingLoadResolvers.get(key);
            if (waiter) {
              this.pendingLoadResolvers.delete(key);
              this.loadPromises.delete(key);
              waiter.reject(new Error(msg.error));
            }
          }
        }
      };
    }
    return this.ttsWorker;
  }

  private pendingLoadResolvers = new Map<
    string,
    { resolve: (v: string) => void; reject: (e: Error) => void }
  >();

  public loadLLM(modelId: string): Promise<string> {
    if (this.loadPromises.has('llm')) return this.loadPromises.get('llm')!;
    const p = new Promise<string>((resolve, reject) => {
      this.pendingLoadResolvers.set('llm', { resolve, reject });
      this.onStatus('llm', {
        modelId,
        stage: 'downloading',
        progress: 1,
        statusMessage: 'Starting local AI model setup…',
        error: undefined,
      });
      this.ensureLLMWorker().postMessage({ type: 'load', modelId });
    });
    this.loadPromises.set('llm', p);
    return p;
  }

  public generate(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    options: { maxNewTokens: number; temperature: number },
    onToken: (fullText: string) => void
  ): Promise<string> {
    const requestId = nextId('llm');
    return new Promise<string>((resolve, reject) => {
      this.pendingLLM.set(requestId, { onToken, resolve, reject });
      this.ensureLLMWorker().postMessage({
        type: 'generate',
        requestId,
        messages,
        maxNewTokens: options.maxNewTokens,
        temperature: options.temperature,
      });
    });
  }

  public interruptGeneration(): void {
    this.llmWorker?.postMessage({ type: 'interrupt' });
  }

  public loadASR(modelId: string): Promise<string> {
    if (this.loadPromises.has('asr')) return this.loadPromises.get('asr')!;
    const p = new Promise<string>((resolve, reject) => {
      this.pendingLoadResolvers.set('asr', { resolve, reject });
      this.onStatus('asr', {
        modelId,
        stage: 'downloading',
        progress: 1,
        statusMessage: 'Starting offline Whisper setup…',
        error: undefined,
      });
      this.ensureASRWorker().postMessage({ type: 'load', modelId });
    });
    this.loadPromises.set('asr', p);
    return p;
  }

  public transcribe(audio: Float32Array, language?: string): Promise<string> {
    const requestId = nextId('asr');
    return new Promise<string>((resolve, reject) => {
      this.pendingASR.set(requestId, { resolve, reject });
      const copy = new Float32Array(audio);
      this.ensureASRWorker().postMessage(
        {
          type: 'transcribe',
          requestId,
          audio: copy,
          language,
        },
        [copy.buffer]
      );
    });
  }

  public loadTTSVoice(lang: LanguageCode): Promise<string> {
    const meta = getLanguageMeta(lang);
    const key = `tts-${lang}`;
    if (this.loadPromises.has(key)) return this.loadPromises.get(key)!;
    const p = new Promise<string>((resolve, reject) => {
      this.pendingLoadResolvers.set(key, { resolve, reject });
      this.onStatus(key, {
        modelId: meta.ttsModelId,
        stage: 'downloading',
        progress: 1,
        statusMessage: `Preparing ${meta.englishName} voice…`,
        error: undefined,
      });
      const shortSelfTestPhrase =
        lang === 'te-IN'
          ? 'నమస్కారం'
          : lang === 'hi-IN'
          ? 'नमस्ते'
          : lang === 'ta-IN'
          ? 'வணக்கம்'
          : 'Hello';
      this.ensureTTSWorker().postMessage({
        type: 'load',
        langKey: lang,
        modelId: meta.ttsModelId,
        dtype: meta.ttsDtype,
        samplePhrase: shortSelfTestPhrase,
      });
    });
    this.loadPromises.set(key, p);
    return p;
  }

  public synthesizeSpeech(
    text: string,
    lang: LanguageCode,
    onChunk?: (chunk: AudioBufferPayload) => void
  ): Promise<AudioBufferPayload[]> {
    const meta = getLanguageMeta(lang);
    const chunks = splitTextForTTS(text, 140, 38);
    if (chunks.length === 0) {
      return Promise.reject(new Error('Nothing to speak.'));
    }
    const requestId = nextId('tts');
    return new Promise<AudioBufferPayload[]>((resolve, reject) => {
      this.pendingTTS.set(requestId, { onChunk, resolve, reject, collected: [] });
      this.ensureTTSWorker().postMessage({
        type: 'synthesize',
        requestId,
        langKey: lang,
        modelId: meta.ttsModelId,
        dtype: meta.ttsDtype,
        chunks,
      });
    });
  }

  public dispose(): void {
    this.llmWorker?.terminate();
    this.asrWorker?.terminate();
    this.ttsWorker?.terminate();
    this.llmWorker = null;
    this.asrWorker = null;
    this.ttsWorker = null;
  }
}

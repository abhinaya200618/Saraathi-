import { env, pipeline } from '@huggingface/transformers';

env.allowLocalModels = false;
env.useBrowserCache = true;
env.useWasmCache = true;
if (env.backends?.onnx?.wasm) {
  env.backends.onnx.wasm.simd = true;
  env.backends.onnx.wasm.numThreads = self.crossOriginIsolated
    ? Math.min(4, Math.max(1, (self.navigator?.hardwareConcurrency || 2) - 1))
    : 1;
}

interface LoadRequest {
  type: 'load';
  modelId: string;
}

interface TranscribeRequest {
  type: 'transcribe';
  requestId: string;
  audio: Float32Array;
  language?: string; // 'te', 'hi', 'en', 'ta', or 'auto' for genuine spoken-language auto-detection
}

type WorkerRequest = LoadRequest | TranscribeRequest;

type ASRPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{ text?: string } | Array<{ text?: string }>>;

let transcriber: ASRPipeline | null = null;
let currentModelId: string | null = null;
let activeBackend: 'webgpu' | 'wasm' = 'wasm';
const fileProgressMap = new Map<string, { loaded: number; total: number }>();

function post(msg: Record<string, unknown>) {
  (self as unknown as Worker).postMessage(msg);
}

async function detectWebGPU(): Promise<boolean> {
  try {
    const nav = self.navigator as Navigator & {
      gpu?: { requestAdapter: () => Promise<unknown | null> };
    };
    if (!nav.gpu) return false;
    const adapter = await nav.gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

function makeProgressCallback(modelId: string) {
  return (info: { status?: string; file?: string; loaded?: number; total?: number; progress?: number }) => {
    const file = info.file || 'whisper';
    if (info.status === 'progress' && typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
      fileProgressMap.set(file, { loaded: info.loaded, total: info.total });
      let loadedSum = 0;
      let totalSum = 0;
      fileProgressMap.forEach((v) => {
        loadedSum += v.loaded;
        totalSum += v.total;
      });
      const pct = totalSum > 0 ? Math.min(99, Math.round((loadedSum / totalSum) * 100)) : Math.round(info.progress || 0);
      post({
        type: 'status',
        modelId,
        stage: 'downloading',
        progress: pct,
        downloadedFiles: fileProgressMap.size,
        message: `Downloading ${file.split('/').pop()} (${pct}%)`,
      });
    } else if (info.status === 'ready') {
      post({
        type: 'status',
        modelId,
        stage: 'loading',
        progress: 94,
        downloadedFiles: fileProgressMap.size,
        message: 'Initializing Whisper speech engine…',
      });
    }
  };
}

function whisperLangName(shortCode?: string): string | undefined {
  if (!shortCode || shortCode === 'auto') return undefined;
  switch (shortCode) {
    case 'te':
      return 'telugu';
    case 'hi':
      return 'hindi';
    case 'ta':
      return 'tamil';
    case 'en':
      return 'english';
    default:
      return undefined;
  }
}

/**
 * Filters out common Whisper silence/noise hallucinations so junk is never sent to the LLM.
 */
function cleanWhisperOutput(raw: string): string {
  let text = raw.trim();
  if (!text) return '';

  // Remove bracketed/parenthesized non-speech tags
  text = text.replace(/\[(?:blank_audio|music|applause|laughter|silence|noise|inaudible|speaking in foreign language)[^\]]*\]/gi, '');
  text = text.replace(/\((?:music|applause|laughter|silence|noise|inaudible)[^)]*\)/gi, '');
  text = text.replace(/\s+/g, ' ').trim();

  // Reject single punctuation or known silent-input hallucination phrases
  if (!text || /^[.,!?\-।…]+$/.test(text)) return '';
  if (/^(thank you\.?|thanks for watching\.?|you|bye\.?|okay\.?)$/i.test(text) && text.length < 22) {
    return '';
  }

  return text;
}

async function loadModel(modelId: string) {
  if (currentModelId === modelId && transcriber) {
    post({
      type: 'status',
      modelId,
      stage: 'testing',
      progress: 97,
      backend: activeBackend,
      message: 'Verifying Whisper pipeline…',
    });
    const silence = new Float32Array(16000);
    await transcriber(silence, { task: 'transcribe', language: 'english' });
    post({
      type: 'ready',
      modelId,
      backend: activeBackend,
      testResult: 'Audio pipeline verified locally (16 kHz PCM tensor processed)',
      message: `Ready on ${activeBackend.toUpperCase()}`,
    });
    return;
  }

  fileProgressMap.clear();
  post({
    type: 'status',
    modelId,
    stage: 'downloading',
    progress: 2,
    message: 'Preparing offline Whisper speech recognition…',
  });

  const hasWebGPU = await detectWebGPU();
  const progress_callback = makeProgressCallback(modelId);

  let backend: 'webgpu' | 'wasm' = hasWebGPU ? 'webgpu' : 'wasm';
  try {
    transcriber = (await pipeline('automatic-speech-recognition', modelId, {
      device: backend,
      dtype: backend === 'webgpu' ? 'fp32' : 'q8',
      progress_callback,
    })) as unknown as ASRPipeline;
  } catch {
    backend = 'wasm';
    post({
      type: 'status',
      modelId,
      stage: 'loading',
      progress: 65,
      message: 'Falling back to WebAssembly for Whisper…',
    });
    transcriber = (await pipeline('automatic-speech-recognition', modelId, {
      device: 'wasm',
      dtype: 'q8',
      progress_callback,
    })) as unknown as ASRPipeline;
  }

  currentModelId = modelId;
  activeBackend = backend;

  post({
    type: 'status',
    modelId,
    stage: 'testing',
    progress: 97,
    backend,
    message: 'Testing local 16 kHz audio transcription…',
  });

  const testTensor = new Float32Array(16000);
  await transcriber(testTensor, { task: 'transcribe', language: 'english' });

  post({
    type: 'ready',
    modelId,
    backend,
    testResult: '16 kHz PCM transcription self-test passed',
    message: `Ready for offline speech (${backend.toUpperCase()})`,
  });
}

async function transcribeAudio(req: TranscribeRequest) {
  if (!transcriber) {
    post({
      type: 'error',
      requestId: req.requestId,
      error: 'Offline speech recognition model is not downloaded yet. Open Offline Models to download Whisper.',
    });
    return;
  }

  if (!req.audio || req.audio.length < 2400) {
    post({
      type: 'transcribed',
      requestId: req.requestId,
      text: '',
      language: req.language,
    });
    return;
  }

  const lang = whisperLangName(req.language);
  const options: Record<string, unknown> = {
    task: 'transcribe',
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: false,
    temperature: 0,
  };
  if (lang) {
    options.language = lang;
  }

  const output = await transcriber(req.audio, options);
  const rawText = Array.isArray(output)
    ? output.map((o) => o.text || '').join(' ').trim()
    : (output.text || '').trim();
  const cleaned = cleanWhisperOutput(rawText);

  post({
    type: 'transcribed',
    requestId: req.requestId,
    text: cleaned,
    language: req.language,
  });
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const data = event.data;
  try {
    if (data.type === 'load') {
      await loadModel(data.modelId);
    } else if (data.type === 'transcribe') {
      await transcribeAudio(data);
    }
  } catch (err) {
    post({
      type: 'error',
      requestId: 'requestId' in data ? data.requestId : undefined,
      modelId: 'modelId' in data ? data.modelId : currentModelId,
      error: (err as Error)?.message || 'Speech recognition worker error.',
    });
  }
};

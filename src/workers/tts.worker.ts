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

type TTSDtype = 'q8' | 'fp32' | 'fp16';

interface LoadVoiceRequest {
  type: 'load';
  langKey: string; // e.g. 'te-IN'
  modelId: string; // e.g. 'bernettorlando/mms-tts-tel-ONNX-q8'
  dtype?: TTSDtype;
  samplePhrase: string;
}

interface SynthesizeRequest {
  type: 'synthesize';
  requestId: string;
  langKey: string;
  modelId: string;
  dtype?: TTSDtype;
  chunks: string[];
}

type WorkerRequest = LoadVoiceRequest | SynthesizeRequest;

type TTSPipeline = (text: string) => Promise<{
  audio: Float32Array;
  sampling_rate: number;
}>;

const loadedVoices = new Map<string, TTSPipeline>();
const loadingPromises = new Map<string, Promise<TTSPipeline>>();
const fileProgressByLang = new Map<string, Map<string, { loaded: number; total: number }>>();

function post(msg: Record<string, unknown>, transfer?: Transferable[]) {
  if (transfer && transfer.length > 0) {
    (self as unknown as Worker).postMessage(msg, transfer);
  } else {
    (self as unknown as Worker).postMessage(msg);
  }
}

function makeProgressCallback(langKey: string, modelId: string) {
  let map = fileProgressByLang.get(langKey);
  if (!map) {
    map = new Map();
    fileProgressByLang.set(langKey, map);
  }
  return (info: { status?: string; file?: string; loaded?: number; total?: number; progress?: number }) => {
    const file = info.file || 'tts';
    if (info.status === 'progress' && typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
      map!.set(file, { loaded: info.loaded, total: info.total });
      let loadedSum = 0;
      let totalSum = 0;
      map!.forEach((v) => {
        loadedSum += v.loaded;
        totalSum += v.total;
      });
      const pct = totalSum > 0 ? Math.min(99, Math.round((loadedSum / totalSum) * 100)) : Math.round(info.progress || 0);
      post({
        type: 'status',
        langKey,
        modelId,
        stage: 'downloading',
        progress: pct,
        downloadedFiles: map!.size,
        message: `Downloading ${file.split('/').pop()} (${pct}%)`,
      });
    } else if (info.status === 'ready') {
      post({
        type: 'status',
        langKey,
        modelId,
        stage: 'loading',
        progress: 93,
        downloadedFiles: map!.size,
        message: 'Initializing MMS-TTS voice synthesizer…',
      });
    }
  };
}

function analyzeAudio(samples: Float32Array): { peak: number; rms: number; invalidCount: number } {
  let peak = 0;
  let sumSq = 0;
  let invalidCount = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    if (!Number.isFinite(v)) {
      invalidCount += 1;
      continue;
    }
    const abs = Math.abs(v);
    if (abs > peak) peak = abs;
    sumSq += v * v;
  }
  const validLen = Math.max(1, samples.length - invalidCount);
  return { peak, rms: Math.sqrt(sumSq / validLen), invalidCount };
}

/**
 * Copies into a fresh owned Float32Array, strips any non-finite samples, and normalizes
 * synthesized voice volume cleanly so Telugu, Hindi, English, and Tamil play clearly.
 */
function prepareAudio(raw: Float32Array): { samples: Float32Array; peak: number; rms: number; invalidCount: number } {
  const samples = new Float32Array(raw.length);
  let invalidCount = 0;
  let peak = 0;
  for (let i = 0; i < raw.length; i++) {
    const v = raw[i];
    if (!Number.isFinite(v)) {
      samples[i] = 0;
      invalidCount += 1;
      continue;
    }
    samples[i] = v;
    const abs = Math.abs(v);
    if (abs > peak) peak = abs;
  }

  if (peak > 0.005 && peak < 0.84) {
    const gain = Math.min(4.0, 0.88 / peak);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.max(-1, Math.min(1, samples[i] * gain));
    }
  } else if (peak > 1.0) {
    const scale = 0.92 / peak;
    for (let i = 0; i < samples.length; i++) {
      samples[i] *= scale;
    }
  }

  const stats = analyzeAudio(samples);
  return { samples, peak: stats.peak, rms: stats.rms, invalidCount };
}

function ensureVoiceLoaded(langKey: string, modelId: string, dtype: TTSDtype = 'q8'): Promise<TTSPipeline> {
  const existing = loadedVoices.get(langKey);
  if (existing) return Promise.resolve(existing);

  const inFlight = loadingPromises.get(langKey);
  if (inFlight) return inFlight;

  const progress_callback = makeProgressCallback(langKey, modelId);
  const p = (async () => {
    try {
      const synth = (await pipeline('text-to-speech', modelId, {
        device: 'wasm',
        dtype,
        progress_callback,
      })) as unknown as TTSPipeline;
      loadedVoices.set(langKey, synth);
      return synth;
    } finally {
      loadingPromises.delete(langKey);
    }
  })();

  loadingPromises.set(langKey, p);
  return p;
}

async function loadAndVerifyVoice(req: LoadVoiceRequest) {
  const dtype: TTSDtype = req.dtype || 'q8';
  fileProgressByLang.set(req.langKey, new Map());
  post({
    type: 'status',
    langKey: req.langKey,
    modelId: req.modelId,
    stage: 'downloading',
    progress: 3,
    message: `Preparing ${req.modelId} (${dtype})…`,
  });

  const synth = await ensureVoiceLoaded(req.langKey, req.modelId, dtype);

  post({
    type: 'status',
    langKey: req.langKey,
    modelId: req.modelId,
    stage: 'testing',
    progress: 96,
    message: 'Generating real test audio waveform…',
  });

  const output = await synth(req.samplePhrase);
  const sampleRate = Number(output.sampling_rate) || 16000;
  const { samples, peak, rms, invalidCount } = prepareAudio(output.audio);

  if (!samples.length || peak < 0.008 || rms < 0.001 || invalidCount > samples.length * 0.01) {
    loadedVoices.delete(req.langKey);
    throw new Error(
      `Self-test generated invalid or silent audio (len=${samples.length}, peak=${peak.toFixed(4)}, rms=${rms.toFixed(4)}, invalid=${invalidCount}).`
    );
  }

  const durationSec = samples.length / sampleRate;
  post(
    {
      type: 'ready',
      langKey: req.langKey,
      modelId: req.modelId,
      backend: 'wasm',
      testResult: `Verified ${durationSec.toFixed(2)}s audio @ ${sampleRate} Hz (peak ${peak.toFixed(2)}, rms ${rms.toFixed(2)})`,
      sampleAudio: samples,
      sampleRate,
      message: 'Voice verified & ready offline',
    },
    [samples.buffer]
  );
}

async function synthesizeChunks(req: SynthesizeRequest) {
  const dtype: TTSDtype = req.dtype || 'q8';
  let synth = loadedVoices.get(req.langKey);

  // Lazy load from local Browser Cache API if the voice wasn't initialized yet in this worker session
  if (!synth) {
    post({
      type: 'status',
      langKey: req.langKey,
      modelId: req.modelId,
      stage: 'loading',
      progress: 80,
      message: `Loading ${req.langKey} voice from local cache…`,
    });
    synth = await ensureVoiceLoaded(req.langKey, req.modelId, dtype);
    post({
      type: 'ready',
      langKey: req.langKey,
      modelId: req.modelId,
      backend: 'wasm',
      message: 'Voice loaded from cache & ready offline',
    });
  }

  let emittedCount = 0;
  let lastError: string | null = null;

  for (const chunk of req.chunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    try {
      const output = await synth(trimmed);
      const sampleRate = Number(output.sampling_rate) || 16000;
      const { samples, peak, rms } = prepareAudio(output.audio);
      if (samples.length > 0 && peak > 0.005 && rms > 0.0005) {
        emittedCount += 1;
        post(
          {
            type: 'chunk',
            requestId: req.requestId,
            langKey: req.langKey,
            chunk: { samples, sampleRate },
          },
          [samples.buffer]
        );
      }
    } catch (err) {
      lastError = (err as Error)?.message || 'Chunk synthesis failed.';
      // Continue remaining chunks so a single symbol chunk doesn't kill the whole spoken reply
      continue;
    }
  }

  if (emittedCount === 0) {
    throw new Error(
      lastError || `No playable audio was generated for ${req.langKey} (${req.modelId}).`
    );
  }

  post({
    type: 'synthesized_done',
    requestId: req.requestId,
    langKey: req.langKey,
    count: emittedCount,
  });
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const data = event.data;
  try {
    if (data.type === 'load') {
      await loadAndVerifyVoice(data);
    } else if (data.type === 'synthesize') {
      await synthesizeChunks(data);
    }
  } catch (err) {
    post({
      type: 'error',
      requestId: 'requestId' in data ? data.requestId : undefined,
      langKey: data.langKey,
      modelId: data.modelId,
      error: (err as Error)?.message || 'TTS worker error.',
    });
  }
};

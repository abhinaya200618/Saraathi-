import {
  AutoModelForCausalLM,
  AutoTokenizer,
  env,
  InterruptableStoppingCriteria,
  TextStreamer,
} from '@huggingface/transformers';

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

interface GenerateRequest {
  type: 'generate';
  requestId: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  maxNewTokens: number;
  temperature: number;
}

interface InterruptRequest {
  type: 'interrupt';
}

type WorkerRequest = LoadRequest | GenerateRequest | InterruptRequest;

let currentModelId: string | null = null;
let tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>> | null = null;
let model: Awaited<ReturnType<typeof AutoModelForCausalLM.from_pretrained>> | null = null;
let activeBackend: 'webgpu' | 'wasm' = 'wasm';
let stoppingCriteria = new InterruptableStoppingCriteria();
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
    const file = info.file || 'model';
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
    } else if (info.status === 'done') {
      post({
        type: 'status',
        modelId,
        stage: 'downloading',
        progress: 92,
        downloadedFiles: fileProgressMap.size,
        message: `Cached ${file.split('/').pop()}`,
      });
    } else if (info.status === 'ready') {
      post({
        type: 'status',
        modelId,
        stage: 'loading',
        progress: 95,
        downloadedFiles: fileProgressMap.size,
        message: 'Initializing model runtime…',
      });
    }
  };
}

async function runSelfTest(): Promise<string> {
  if (!tokenizer || !model) {
    throw new Error('Model is not initialized.');
  }
  const testMessages = [
    { role: 'system', content: 'Reply in one short sentence.' },
    { role: 'user', content: 'Say hello and confirm you are ready.' },
  ];
  const prompt = tokenizer.apply_chat_template(testMessages, {
    tokenize: false,
    add_generation_prompt: true,
  });
  const inputs = tokenizer(prompt as string);
  const outputs = (await model.generate({
    ...inputs,
    max_new_tokens: 12,
    do_sample: false,
  })) as { slice: (...args: unknown[]) => unknown };
  const inputLen = (inputs.input_ids as { dims: number[] }).dims[1];
  const decoded = tokenizer.batch_decode(
    outputs.slice(null, [inputLen, null]) as Parameters<typeof tokenizer.batch_decode>[0],
    { skip_special_tokens: true }
  );
  const text = (decoded[0] || '').trim();
  if (!text || text.length < 2) {
    throw new Error('Local inference self-test returned an empty response.');
  }
  return text;
}

async function loadModel(modelId: string) {
  if (currentModelId === modelId && model && tokenizer) {
    post({
      type: 'status',
      modelId,
      stage: 'testing',
      progress: 98,
      backend: activeBackend,
      message: 'Verifying local inference…',
    });
    const sample = await runSelfTest();
    post({
      type: 'ready',
      modelId,
      backend: activeBackend,
      testResult: sample,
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
    message: 'Preparing local multilingual LLM…',
  });

  const hasWebGPU = await detectWebGPU();
  const progress_callback = makeProgressCallback(modelId);

  tokenizer = await AutoTokenizer.from_pretrained(modelId, {
    progress_callback,
  });

  let loadedBackend: 'webgpu' | 'wasm' = hasWebGPU ? 'webgpu' : 'wasm';
  try {
    model = await AutoModelForCausalLM.from_pretrained(modelId, {
      device: loadedBackend,
      dtype: 'q4',
      progress_callback,
    });
  } catch (gpuErr) {
    if (loadedBackend === 'webgpu') {
      loadedBackend = 'wasm';
      post({
        type: 'status',
        modelId,
        stage: 'loading',
        progress: 60,
        message: 'WebGPU unavailable for this checkpoint; falling back to WebAssembly…',
      });
      model = await AutoModelForCausalLM.from_pretrained(modelId, {
        device: 'wasm',
        dtype: 'q4',
        progress_callback,
      });
    } else {
      throw gpuErr;
    }
  }

  currentModelId = modelId;
  activeBackend = loadedBackend;

  post({
    type: 'status',
    modelId,
    stage: 'testing',
    progress: 97,
    backend: activeBackend,
    message: `Running real local inference self-test (${activeBackend.toUpperCase()})…`,
  });

  const testResult = await runSelfTest();

  post({
    type: 'ready',
    modelId,
    backend: activeBackend,
    testResult,
    message: `Ready for offline use (${activeBackend.toUpperCase()})`,
  });
}

async function generateResponse(req: GenerateRequest) {
  if (!model || !tokenizer) {
    post({
      type: 'error',
      requestId: req.requestId,
      error: 'Local AI model is not loaded yet. Download and verify it in Offline Models first.',
    });
    return;
  }

  stoppingCriteria = new InterruptableStoppingCriteria();
  let accumulated = '';

  const streamer = new TextStreamer(tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (tokenText: string) => {
      accumulated += tokenText;
      post({
        type: 'token',
        requestId: req.requestId,
        token: tokenText,
        fullText: accumulated,
      });
    },
  });

  try {
    const prompt = tokenizer.apply_chat_template(req.messages, {
      tokenize: false,
      add_generation_prompt: true,
    });
    const inputs = tokenizer(prompt as string);

    const useSampling = req.temperature > 0.05;
    await model.generate({
      ...inputs,
      max_new_tokens: req.maxNewTokens,
      do_sample: useSampling,
      ...(useSampling ? { temperature: req.temperature, top_p: 0.9 } : {}),
      repetition_penalty: 1.06,
      stopping_criteria: stoppingCriteria,
      streamer,
    });

    const finalText = accumulated.trim();
    if (!finalText) {
      throw new Error('Model produced an empty output.');
    }

    post({
      type: 'done',
      requestId: req.requestId,
      text: finalText,
      modelId: currentModelId,
    });
  } catch (err) {
    post({
      type: 'error',
      requestId: req.requestId,
      error: (err as Error)?.message || 'Local LLM generation failed.',
    });
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const data = event.data;
  try {
    if (data.type === 'load') {
      await loadModel(data.modelId);
    } else if (data.type === 'generate') {
      await generateResponse(data);
    } else if (data.type === 'interrupt') {
      stoppingCriteria.interrupt();
    }
  } catch (err) {
    post({
      type: 'error',
      requestId: 'requestId' in data ? data.requestId : undefined,
      modelId: 'modelId' in data ? data.modelId : currentModelId,
      error: (err as Error)?.message || 'Unknown LLM worker error.',
    });
  }
};

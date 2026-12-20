import { AudioBufferPayload } from '../types/saarthi';

const TARGET_SAMPLE_RATE = 16000;

/**
 * Strips markdown, URLs, and stray symbols so MMS-TTS receives clean natural text.
 * Preserves Telugu, Devanagari, Tamil, and English scripts completely intact.
 */
export function sanitizeForTTS(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/#+\s*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[•▪◦►▸→←_~|\\<>^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits text into speaking chunks optimized for immediate speech startup:
 * the FIRST chunk is kept short (~48–60 chars) so local MMS-TTS emits playable audio
 * quickly, while following chunks use larger ~140-char segments for smooth natural pacing.
 */
export function splitTextForTTS(text: string, maxChars = 140, fastFirstMax = 38): string[] {
  const cleaned = sanitizeForTTS(text);
  if (!cleaned) return [];

  // Split by English, Devanagari danda (।/॥), and newline sentence boundaries
  const rawSentences = cleaned
    .split(/(?<=[.!?।॥\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  const pushWithLimit = (segment: string, limit: number) => {
    const trimmed = segment.trim();
    if (!trimmed) return;
    if (trimmed.length <= limit) {
      chunks.push(trimmed);
      return;
    }
    const clauses = trimmed.split(/(?<=[,;:])\s+/);
    let sub = '';
    for (const clause of clauses) {
      const curLimit = chunks.length === 0 ? fastFirstMax : limit;
      if ((sub + ' ' + clause).trim().length <= curLimit) {
        sub = (sub + ' ' + clause).trim();
      } else {
        if (sub) chunks.push(sub);
        const nextLimit = chunks.length === 0 ? fastFirstMax : limit;
        if (clause.length <= nextLimit) {
          sub = clause;
        } else {
          const words = clause.split(' ');
          let wbuf = '';
          for (const w of words) {
            const wLimit = chunks.length === 0 ? fastFirstMax : limit;
            if ((wbuf + ' ' + w).trim().length <= wLimit) {
              wbuf = (wbuf + ' ' + w).trim();
            } else {
              if (wbuf) chunks.push(wbuf);
              wbuf = w;
            }
          }
          sub = wbuf;
        }
      }
    }
    if (sub) chunks.push(sub);
  };

  for (const sentence of rawSentences) {
    const activeLimit = chunks.length === 0 ? fastFirstMax : maxChars;
    if (sentence.length <= activeLimit) {
      if ((buffer + ' ' + sentence).trim().length <= activeLimit) {
        buffer = (buffer + ' ' + sentence).trim();
      } else {
        if (buffer) chunks.push(buffer);
        buffer = sentence;
      }
    } else {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      pushWithLimit(sentence, maxChars);
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks.filter((c) => c.length > 0);
}

/**
 * Extracts the next speakable phrase from a streaming LLM output buffer.
 * When `isFirstChunk` is true, breaks earlier (phrase/comma/word boundary) so
 * the avatar begins speaking aloud almost immediately after the first few words arrive.
 */
export function extractCompletedSentence(
  fullText: string,
  consumedLength: number,
  isFirstChunk = false
): { sentence: string; nextConsumed: number } | null {
  const remaining = fullText.slice(consumedLength);
  if (remaining.length < (isFirstChunk ? 10 : 12)) return null;

  // Match sentence-ending punctuation followed by whitespace (English, Telugu, Hindi danda, Tamil)
  const boundaryRe = isFirstChunk ? /[.!?।॥,;:\n]\s+/g : /[.!?।॥\n]\s+/g;
  let match: RegExpExecArray | null;
  while ((match = boundaryRe.exec(remaining)) !== null) {
    const endIdx = match.index + match[0].length;
    const rawSlice = remaining.slice(0, endIdx);
    const cleaned = sanitizeForTTS(rawSlice);
    if (cleaned.length >= (isFirstChunk ? 8 : 10)) {
      return { sentence: cleaned, nextConsumed: consumedLength + endIdx };
    }
  }

  // Soft word-boundary flush so speech starts immediately even without punctuation
  const triggerLen = isFirstChunk ? 34 : 155;
  const maxSlice = isFirstChunk ? 30 : 138;
  if (remaining.length >= triggerLen) {
    const softIdx = remaining.lastIndexOf(' ', maxSlice);
    if (softIdx >= (isFirstChunk ? 10 : 40)) {
      const cleaned = sanitizeForTTS(remaining.slice(0, softIdx));
      if (cleaned.length >= (isFirstChunk ? 6 : 10)) {
        return { sentence: cleaned, nextConsumed: consumedLength + softIdx + 1 };
      }
    }
  }

  return null;
}

/**
 * Looks up a strictly ON-DEVICE (localService === true) OS voice matching the exact
 * target language. Never returns cloud voices and never substitutes English for Indic languages.
 */
export function getLocalExactLanguageVoice(langCode: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetFull = langCode.toLowerCase(); // e.g. 'te-in'
  const targetShort = targetFull.split('-')[0]; // e.g. 'te'

  // Strict local-only filter — zero cloud voices, zero cross-language substitution
  const localMatches = voices.filter((v) => {
    if (!v.localService) return false;
    const vl = (v.lang || '').toLowerCase();
    return vl === targetFull || vl.startsWith(`${targetShort}-`) || vl === targetShort;
  });

  if (localMatches.length === 0) return null;
  return (
    localMatches.find((v) => v.lang.toLowerCase() === targetFull) || localMatches[0]
  );
}

/**
 * Instant on-device OS speech bridge used ONLY while the offline MMS-TTS model
 * is still downloading/warming up into RAM and ONLY when the device provides a genuine
 * localService=true voice in the exact requested language.
 */
export function speakWithLocalOSVoice(
  text: string,
  langCode: string,
  callbacks: {
    onStart?: () => void;
    onLevel?: (level: number) => void;
    onEnd?: () => void;
    onError?: (err: Error) => void;
  }
): { cancel: () => void; promise: Promise<void> } | null {
  const voice = getLocalExactLanguageVoice(langCode);
  if (!voice) return null;

  const cleaned = sanitizeForTTS(text);
  if (!cleaned) return null;

  let cancelled = false;
  let pulseTimer: number | null = null;

  const clearPulse = () => {
    if (pulseTimer !== null) {
      window.clearInterval(pulseTimer);
      pulseTimer = null;
    }
  };

  const cancel = () => {
    cancelled = true;
    clearPulse();
    callbacks.onLevel?.(0);
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  };

  const promise = new Promise<void>((resolve, reject) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.voice = voice;
      utterance.lang = voice.lang || langCode;
      utterance.rate = 0.98;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      let started = false;
      const startPulse = () => {
        if (started || cancelled) return;
        started = true;
        callbacks.onStart?.();
        let phase = 0;
        pulseTimer = window.setInterval(() => {
          if (cancelled || !window.speechSynthesis.speaking) {
            clearPulse();
            callbacks.onLevel?.(0);
            return;
          }
          phase += 0.65;
          // Natural syllable cadence synchronized while OS speech is actively playing
          const lvl = 0.3 + Math.abs(Math.sin(phase)) * 0.48;
          callbacks.onLevel?.(lvl);
        }, 70);
      };

      utterance.onstart = startPulse;
      utterance.onboundary = () => {
        if (!cancelled) {
          startPulse();
          callbacks.onLevel?.(0.68 + Math.random() * 0.25);
        }
      };
      utterance.onend = () => {
        clearPulse();
        callbacks.onLevel?.(0);
        if (!cancelled) callbacks.onEnd?.();
        resolve();
      };
      utterance.onerror = (ev) => {
        clearPulse();
        callbacks.onLevel?.(0);
        if (cancelled) {
          resolve();
          return;
        }
        const err = new Error(`Local OS speech failed (${ev.error || 'error'}).`);
        callbacks.onError?.(err);
        reject(err);
      };

      window.speechSynthesis.speak(utterance);
      // Fallback: if Chrome already began speaking without firing onstart promptly
      window.setTimeout(() => {
        if (!cancelled && !started && window.speechSynthesis.speaking) {
          startPulse();
        }
      }, 180);
    } catch (e) {
      clearPulse();
      callbacks.onLevel?.(0);
      const err = e instanceof Error ? e : new Error('Local OS speech unavailable.');
      callbacks.onError?.(err);
      reject(err);
    }
  });

  return { cancel, promise };
}

/**
 * Downsamples raw mono Float32Array PCM from any browser sample rate to 16 kHz,
 * removes DC offset, trims dead leading/trailing silence, and normalizes volume for Whisper.
 */
export function preparePCMForWhisper(
  chunks: Float32Array[],
  inputSampleRate: number
): {
  audio: Float32Array;
  durationSec: number;
  rmsEnergy: number;
  peak: number;
} {
  let totalLen = 0;
  for (const c of chunks) totalLen += c.length;
  if (totalLen === 0) {
    return { audio: new Float32Array(0), durationSec: 0, rmsEnergy: 0, peak: 0 };
  }

  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }

  // Linear interpolation resample to exact 16,000 Hz mono
  let resampled: Float32Array;
  if (inputSampleRate === TARGET_SAMPLE_RATE) {
    resampled = merged;
  } else {
    const ratio = inputSampleRate / TARGET_SAMPLE_RATE;
    const newLen = Math.max(1, Math.round(merged.length / ratio));
    resampled = new Float32Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const srcIdx = i * ratio;
      const low = Math.floor(srcIdx);
      const high = Math.min(merged.length - 1, low + 1);
      const frac = srcIdx - low;
      resampled[i] = merged[low] * (1 - frac) + merged[high] * frac;
    }
  }

  // Remove DC offset
  let mean = 0;
  for (let i = 0; i < resampled.length; i++) mean += resampled[i];
  mean /= resampled.length;
  for (let i = 0; i < resampled.length; i++) resampled[i] -= mean;

  // Measure energy & peak before trimming
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < resampled.length; i++) {
    const v = resampled[i];
    sumSq += v * v;
    const abs = Math.abs(v);
    if (abs > peak) peak = abs;
  }
  const rmsEnergy = Math.sqrt(sumSq / resampled.length);

  // Trim dead leading/trailing silence (keep ~150ms margin on each side)
  const silenceThreshold = Math.max(0.008, peak * 0.04);
  let start = 0;
  let end = resampled.length - 1;
  while (start < end && Math.abs(resampled[start]) < silenceThreshold) start++;
  while (end > start && Math.abs(resampled[end]) < silenceThreshold) end--;

  const pad = Math.round(TARGET_SAMPLE_RATE * 0.15);
  start = Math.max(0, start - pad);
  end = Math.min(resampled.length - 1, end + pad);

  const trimmed =
    end > start + TARGET_SAMPLE_RATE * 0.15
      ? resampled.slice(start, end + 1)
      : resampled;

  // Normalize quiet microphones so Whisper hears speech cleanly (capped gain <= 8x to avoid blowing up noise)
  let tPeak = 0;
  for (let i = 0; i < trimmed.length; i++) {
    const abs = Math.abs(trimmed[i]);
    if (abs > tPeak) tPeak = abs;
  }
  if (tPeak > 0.008 && tPeak < 0.72) {
    const gain = Math.min(8.0, 0.85 / tPeak);
    for (let i = 0; i < trimmed.length; i++) {
      trimmed[i] = Math.max(-1, Math.min(1, trimmed[i] * gain));
    }
  }

  return {
    audio: trimmed,
    durationSec: trimmed.length / TARGET_SAMPLE_RATE,
    rmsEnergy,
    peak,
  };
}

export interface MicRecordingResult {
  audio: Float32Array;
  durationSec: number;
  rmsEnergy: number;
  peak: number;
}

export interface MicRecordingController {
  stop: () => Promise<MicRecordingResult>;
  cancel: () => void;
}

/**
 * Starts reliable cross-browser local microphone capture using raw Web Audio PCM
 * instead of fragile MediaRecorder WebM/Opus chunks. Zero audio leaves the browser.
 */
export async function startLocalMicRecording(
  onLevel: (level: number) => void
): Promise<MicRecordingController> {
  if (!window.isSecureContext) {
    throw new Error(
      'Microphone access requires a secure context (HTTPS or localhost). Open Saarthi AI over HTTPS or localhost to use voice input.'
    );
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('This browser does not support microphone capture (getUserMedia).');
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    const name = (err as { name?: string })?.name;
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      throw new Error(
        'Microphone permission was denied. Allow microphone access in your browser site settings and click the microphone again.'
      );
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      throw new Error('No microphone was detected on this device.');
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      throw new Error('Microphone is currently in use by another app or tab.');
    }
    throw new Error(`Could not access microphone: ${(err as Error)?.message || 'Unknown error'}`);
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Proceed; some browsers auto-resume upon media stream connection
    }
  }

  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);

  // ScriptProcessorNode provides rock-solid cross-browser raw PCM capture (including Safari & iframes)
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  const pcmChunks: Float32Array[] = [];
  let active = true;

  // Connect to a silent zero-gain node so Safari/Chrome keep firing onaudioprocess without feedback!
  const silentGain = ctx.createGain();
  silentGain.gain.value = 0;

  processor.onaudioprocess = (ev) => {
    if (!active) return;
    const channel = ev.inputBuffer.getChannelData(0);
    // Copy buffer immediately because Web Audio reuses the backing array
    pcmChunks.push(new Float32Array(channel));
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(ctx.destination);

  const freqData = new Uint8Array(analyser.frequencyBinCount);
  let rafId = 0;
  const tick = () => {
    if (!active) return;
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    for (let i = 0; i < freqData.length; i++) sum += freqData[i];
    const avg = sum / freqData.length / 255;
    onLevel(Math.min(1, avg * 2.8));
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  const sampleRate = ctx.sampleRate || 48000;

  const cleanup = () => {
    active = false;
    cancelAnimationFrame(rafId);
    onLevel(0);
    try {
      processor.onaudioprocess = null;
      processor.disconnect();
      source.disconnect();
      silentGain.disconnect();
      analyser.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => {});
  };

  return {
    stop: async () => {
      const captured = pcmChunks.slice();
      cleanup();
      return preparePCMForWhisper(captured, sampleRate);
    },
    cancel: () => {
      pcmChunks.length = 0;
      cleanup();
    },
  };
}

/**
 * Encodes mono Float32Array PCM samples into a valid 16-bit RIFF WAV Blob (MIME: audio/wav)
 * for ultra-reliable HTMLAudioElement fallback playback across strict browser sandboxes.
 */
export function encodeFloat32ToWavBlob(samples: Float32Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, Number.isFinite(samples[i]) ? samples[i] : 0));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Plays synthesized Float32Array TTS audio chunks sequentially through a shared Web Audio API context
 * (with real-time AnalyserNode amplitude telemetry for Moon Avatar lip-sync) and falls back cleanly
 * to HTMLAudioElement (audio/wav Blob) if Web Audio playback is unavailable or blocked.
 */
export class LocalSpeechPlayer {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private currentAudioEl: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private rafId = 0;
  private safetyTimer: number | null = null;
  private playing = false;
  private stopped = false;

  private queue: AudioBufferPayload[] = [];
  private streamOpen = false;
  private drainActive = false;
  private wakeResolver: (() => void) | null = null;
  private streamDoneWaiter: (() => void) | null = null;
  private streamErrorRejecter: ((err: Error) => void) | null = null;

  private onLevel?: (level: number) => void;
  private onStateChange?: (isSpeaking: boolean) => void;

  constructor(callbacks?: {
    onLevel?: (level: number) => void;
    onStateChange?: (isSpeaking: boolean) => void;
  }) {
    this.onLevel = callbacks?.onLevel;
    this.onStateChange = callbacks?.onStateChange;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 1.0;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.32;
      this.gainNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  /**
   * Unlocks Web Audio synchronously inside a user gesture (click / touch / keydown)
   * so delayed AI/TTS responses can speak automatically without browser autoplay blocking.
   */
  public unlock(): void {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      // Play a tiny 1-sample silent buffer to unlock iOS Safari & strict Chromium policies
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore unlock failures on headless environments
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  private wakeQueue(): void {
    if (this.wakeResolver) {
      const fn = this.wakeResolver;
      this.wakeResolver = null;
      fn();
    }
  }

  private clearActiveAudio(): void {
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
      } catch {
        // Already stopped
      }
      this.currentSource = null;
    }
    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.onended = null;
        this.currentAudioEl.onerror = null;
        this.currentAudioEl.pause();
        this.currentAudioEl.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.currentAudioEl = null;
    }
    if (this.currentObjectUrl) {
      try {
        URL.revokeObjectURL(this.currentObjectUrl);
      } catch {
        // Ignore
      }
      this.currentObjectUrl = null;
    }
  }

  public stop(): void {
    this.stopped = true;
    this.streamOpen = false;
    this.queue = [];
    this.wakeQueue();
    cancelAnimationFrame(this.rafId);
    this.clearActiveAudio();
    if (this.playing) {
      this.playing = false;
      this.onLevel?.(0);
      this.onStateChange?.(false);
    }
    if (this.streamDoneWaiter) {
      const w = this.streamDoneWaiter;
      this.streamDoneWaiter = null;
      this.streamErrorRejecter = null;
      w();
    }
  }

  private startLevelMonitor(): void {
    if (!this.analyser) return;
    cancelAnimationFrame(this.rafId);
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    const loop = () => {
      if (!this.playing || !this.analyser) {
        this.onLevel?.(0);
        return;
      }
      this.analyser.getByteTimeDomainData(data);
      let sumSq = 0;
      for (let i = 0; i < data.length; i++) {
        const norm = (data[i] - 128) / 128;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / data.length);
      this.onLevel?.(Math.min(1, rms * 4.8));
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private startEnvelopeMonitor(audioEl: HTMLAudioElement, samples: Float32Array, sampleRate: number): void {
    cancelAnimationFrame(this.rafId);
    const windowSize = Math.max(256, Math.round(sampleRate * 0.04));
    const loop = () => {
      if (!this.playing || audioEl.paused || audioEl.ended) {
        this.onLevel?.(0);
        return;
      }
      const center = Math.floor(audioEl.currentTime * sampleRate);
      const start = Math.max(0, center - Math.floor(windowSize / 2));
      const end = Math.min(samples.length, start + windowSize);
      let sumSq = 0;
      const count = Math.max(1, end - start);
      for (let i = start; i < end; i++) {
        sumSq += samples[i] * samples[i];
      }
      const rms = Math.sqrt(sumSq / count);
      this.onLevel?.(Math.min(1, rms * 3.8));
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private async playViaHtmlAudio(chunk: AudioBufferPayload): Promise<void> {
    if (this.stopped) return;
    const blob = encodeFloat32ToWavBlob(chunk.samples, chunk.sampleRate);
    const url = URL.createObjectURL(blob);
    this.currentObjectUrl = url;
    const el = new Audio(url);
    el.volume = 1.0;
    this.currentAudioEl = el;

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const finish = (err?: Error) => {
        if (settled) return;
        settled = true;
        cancelAnimationFrame(this.rafId);
        this.clearActiveAudio();
        if (err) reject(err);
        else resolve();
      };

      el.onended = () => finish();
      el.onerror = () => finish(new Error('Audio element failed to decode WAV speech chunk.'));

      const durMs = Math.max(1000, Math.round((chunk.samples.length / chunk.sampleRate) * 1000) + 1200);
      this.safetyTimer = window.setTimeout(() => finish(), durMs);

      el.play()
        .then(() => {
          if (!this.stopped) {
            if (!this.playing) {
              this.playing = true;
              this.onStateChange?.(true);
            }
            this.startEnvelopeMonitor(el, chunk.samples, chunk.sampleRate);
          }
        })
        .catch((playErr) => {
          finish(
            new Error(
              `Audio playback blocked by browser autoplay policy (${(playErr as Error)?.message || 'NotAllowedError'}). Click Replay to listen.`
            )
          );
        });
    });
  }

  private async playViaWebAudio(ctx: AudioContext, chunk: AudioBufferPayload): Promise<void> {
    if (this.stopped) return;
    if (!this.playing) {
      this.playing = true;
      this.onStateChange?.(true);
      this.startLevelMonitor();
    }

    const audioBuffer = ctx.createBuffer(1, chunk.samples.length, chunk.sampleRate);
    audioBuffer.copyToChannel(new Float32Array(chunk.samples), 0);

    await new Promise<void>((resolve) => {
      if (this.stopped) {
        resolve();
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = audioBuffer;
      if (this.gainNode) {
        src.connect(this.gainNode);
      } else {
        src.connect(ctx.destination);
      }
      this.currentSource = src;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (this.safetyTimer !== null) {
          window.clearTimeout(this.safetyTimer);
          this.safetyTimer = null;
        }
        if (this.currentSource === src) this.currentSource = null;
        resolve();
      };

      src.onended = done;
      const durMs = Math.max(800, Math.round(audioBuffer.duration * 1000) + 1200);
      this.safetyTimer = window.setTimeout(done, durMs);
      src.start(0);
    });
  }

  private async drainQueue(): Promise<void> {
    if (this.drainActive) return;
    this.drainActive = true;
    let rejectedErr: Error | null = null;

    try {
      let useFallbackHtmlAudio = false;
      let ctx: AudioContext | null = null;
      try {
        ctx = this.ensureContext();
        if (ctx.state === 'suspended') {
          await Promise.race([
            ctx.resume(),
            new Promise<void>((_, reject) =>
              setTimeout(() => reject(new Error('AudioContext suspended')), 1500)
            ),
          ]);
        }
        if (ctx.state !== 'running') {
          useFallbackHtmlAudio = true;
        }
      } catch {
        useFallbackHtmlAudio = true;
      }

      while (!this.stopped) {
        const chunk = this.queue.shift();
        if (!chunk) {
          if (!this.streamOpen) break;
          await new Promise<void>((resolve) => {
            this.wakeResolver = resolve;
          });
          continue;
        }
        if (!chunk.samples || chunk.samples.length === 0) continue;

        if (!useFallbackHtmlAudio && ctx && ctx.state === 'running') {
          await this.playViaWebAudio(ctx, chunk);
        } else {
          await this.playViaHtmlAudio(chunk);
        }
      }
    } catch (err) {
      rejectedErr = err instanceof Error ? err : new Error('Audio playback failed.');
      this.stopped = true;
      this.streamOpen = false;
      this.queue = [];
    } finally {
      this.drainActive = false;
      cancelAnimationFrame(this.rafId);
      this.clearActiveAudio();
      this.playing = false;
      this.onLevel?.(0);
      this.onStateChange?.(false);

      const resolveFn = this.streamDoneWaiter;
      const rejectFn = this.streamErrorRejecter;
      this.streamDoneWaiter = null;
      this.streamErrorRejecter = null;
      if (rejectedErr) {
        rejectFn?.(rejectedErr);
      } else {
        resolveFn?.();
      }
    }
  }

  public startStream(): Promise<void> {
    this.stop();
    this.stopped = false;
    this.streamOpen = true;
    this.queue = [];
    return new Promise<void>((resolve, reject) => {
      this.streamDoneWaiter = resolve;
      this.streamErrorRejecter = reject;
    });
  }

  public enqueueChunk(chunk: AudioBufferPayload): void {
    if (this.stopped || !chunk?.samples?.length) return;
    this.queue.push(chunk);
    this.wakeQueue();
    void this.drainQueue();
  }

  public endStream(): void {
    this.streamOpen = false;
    this.wakeQueue();
    if (!this.drainActive && this.queue.length === 0 && this.streamDoneWaiter) {
      const w = this.streamDoneWaiter;
      this.streamDoneWaiter = null;
      this.streamErrorRejecter = null;
      w();
    }
  }

  public async playChunks(chunks: AudioBufferPayload[]): Promise<void> {
    if (!chunks.length) return;
    const done = this.startStream();
    for (const c of chunks) {
      this.enqueueChunk(c);
    }
    this.endStream();
    await done;
  }

  /**
   * Computes peak amplitude to verify that generated TTS audio is genuinely non-silent.
   */
  public static computePeak(samples: Float32Array): number {
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
      const v = Math.abs(samples[i]);
      if (v > peak) peak = v;
    }
    return peak;
  }
}

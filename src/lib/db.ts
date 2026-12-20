import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  AppPreferences,
  ASR_MODELS,
  AudioBufferPayload,
  ChatMessage,
  ConversationThread,
  KnowledgeDoc,
  LLM_MODELS,
  StorageStats,
} from '../types/saarthi';
import { SEED_KNOWLEDGE_BASE } from '../data/knowledgeBase';

interface ModelRecord {
  key: string;
  modelId: string;
  lastVerifiedAt: number;
  testResult: string;
  backend?: 'webgpu' | 'wasm';
}

interface CachedAudioRecord {
  key: string;
  chunks: Array<{ pcm16: Int16Array; sampleRate: number }>;
  updatedAt: number;
}

interface SaarthiDB extends DBSchema {
  threads: {
    key: string;
    value: ConversationThread;
    indexes: { 'by-updated': number };
  };
  messages: {
    key: string;
    value: ChatMessage;
    indexes: { 'by-thread': string; 'by-timestamp': number };
  };
  knowledge: {
    key: string;
    value: KnowledgeDoc;
    indexes: { 'by-category': string };
  };
  modelMeta: {
    key: string;
    value: ModelRecord;
  };
  preferences: {
    key: string;
    value: AppPreferences;
  };
  audioCache: {
    key: string;
    value: CachedAudioRecord;
    indexes: { 'by-updated': number };
  };
}

const DB_NAME = 'saarthi-ai-offline-db';
const DB_VERSION = 2;
const MAX_CACHED_AUDIO_ENTRIES = 30;

let dbPromise: Promise<IDBPDatabase<SaarthiDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<SaarthiDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SaarthiDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('threads')) {
          const store = db.createObjectStore('threads', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('messages')) {
          const store = db.createObjectStore('messages', { keyPath: 'id' });
          store.createIndex('by-thread', 'threadId');
          store.createIndex('by-timestamp', 'timestamp');
        }
        if (!db.objectStoreNames.contains('knowledge')) {
          const store = db.createObjectStore('knowledge', { keyPath: 'id' });
          store.createIndex('by-category', 'category');
        }
        if (!db.objectStoreNames.contains('modelMeta')) {
          db.createObjectStore('modelMeta', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences');
        }
        if (!db.objectStoreNames.contains('audioCache')) {
          const store = db.createObjectStore('audioCache', { keyPath: 'key' });
          store.createIndex('by-updated', 'updatedAt');
        }
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'en-IN',
  autoSpeak: true,
  autoSubmitVoice: true,
  selectedLlmModelId: LLM_MODELS[0].id,
  selectedAsrModelId: ASR_MODELS[0].id,
  detailLevel: 'concise',
};

export async function loadPreferences(): Promise<AppPreferences> {
  try {
    const db = await getDB();
    const saved = await db.get('preferences', 'user');
    return { ...DEFAULT_PREFERENCES, ...(saved || {}) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(prefs: AppPreferences): Promise<void> {
  const db = await getDB();
  await db.put('preferences', prefs, 'user');
}

export async function seedAndLoadKnowledge(): Promise<KnowledgeDoc[]> {
  const db = await getDB();
  const tx = db.transaction('knowledge', 'readwrite');
  for (const doc of SEED_KNOWLEDGE_BASE) {
    const existing = await tx.store.get(doc.id);
    if (!existing) {
      await tx.store.put(doc);
    }
  }
  await tx.done;
  return db.getAll('knowledge');
}

export async function addCustomKnowledgeDoc(doc: KnowledgeDoc): Promise<void> {
  const db = await getDB();
  await db.put('knowledge', { ...doc, isCustom: true });
}

export async function deleteKnowledgeDoc(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('knowledge', id);
}

export async function listThreads(): Promise<ConversationThread[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('threads', 'by-updated');
  return all.reverse();
}

export async function upsertThread(thread: ConversationThread): Promise<void> {
  const db = await getDB();
  await db.put('threads', thread);
}

export async function getMessagesForThread(threadId: string): Promise<ChatMessage[]> {
  const db = await getDB();
  const msgs = await db.getAllFromIndex('messages', 'by-thread', threadId);
  return msgs.sort((a, b) => a.timestamp - b.timestamp);
}

export async function saveMessage(msg: ChatMessage): Promise<void> {
  const db = await getDB();
  // Strip transient non-serializable fields if present
  const clean: ChatMessage = {
    ...msg,
    isStreaming: false,
  };
  await db.put('messages', clean);
}

export async function clearAllConversations(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['threads', 'messages'], 'readwrite');
  await tx.objectStore('threads').clear();
  await tx.objectStore('messages').clear();
  await tx.done;
}

export async function deleteThread(threadId: string): Promise<void> {
  const db = await getDB();
  const msgs = await db.getAllFromIndex('messages', 'by-thread', threadId);
  const tx = db.transaction(['threads', 'messages'], 'readwrite');
  await tx.objectStore('threads').delete(threadId);
  for (const m of msgs) {
    await tx.objectStore('messages').delete(m.id);
  }
  await tx.done;
}

export async function saveModelVerification(rec: ModelRecord): Promise<void> {
  const db = await getDB();
  await db.put('modelMeta', rec);
}

export async function loadModelVerifications(): Promise<Record<string, ModelRecord>> {
  const db = await getDB();
  const all = await db.getAll('modelMeta');
  const map: Record<string, ModelRecord> = {};
  for (const item of all) {
    map[item.key] = item;
  }
  return map;
}

export async function clearModelVerifications(): Promise<void> {
  const db = await getDB();
  await db.clear('modelMeta');
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
  try {
    const already = await navigator.storage.persisted();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageStats(): Promise<StorageStats> {
  let usageBytes = 0;
  let quotaBytes = 0;
  let persisted = false;
  let cacheEntries = 0;

  try {
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      usageBytes = est.usage ?? 0;
      quotaBytes = est.quota ?? 0;
    }
    if (navigator.storage?.persisted) {
      persisted = await navigator.storage.persisted();
    }
  } catch {
    // Ignore unsupported storage estimate API
  }

  try {
    if ('caches' in window) {
      const names = await caches.keys();
      for (const name of names) {
        if (name.includes('transformers') || name.includes('huggingface') || name.includes('models')) {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          cacheEntries += keys.length;
        }
      }
    }
  } catch {
    // Ignore cache query errors
  }

  return { usageBytes, quotaBytes, persisted, cacheEntries };
}

export async function isModelCachedInBrowser(modelId: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  const normalizedTarget = modelId.toLowerCase();
  try {
    const names = await caches.keys();
    for (const name of names) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      const found = keys.some((req) => {
        let decoded = req.url;
        try {
          decoded = decodeURIComponent(req.url);
        } catch {
          // Keep raw URL if malformed percent-encoding
        }
        const lower = decoded.toLowerCase();
        return (
          lower.includes(normalizedTarget) &&
          (lower.includes('.onnx') || lower.includes('.onnx_data'))
        );
      });
      if (found) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function saveCachedAudio(
  key: string,
  payloads: AudioBufferPayload[]
): Promise<void> {
  if (!payloads.length) return;
  try {
    const db = await getDB();
    const compact = payloads.map((p) => {
      const pcm16 = new Int16Array(p.samples.length);
      for (let i = 0; i < p.samples.length; i++) {
        const s = Math.max(-1, Math.min(1, Number.isFinite(p.samples[i]) ? p.samples[i] : 0));
        pcm16[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
      }
      return { pcm16, sampleRate: p.sampleRate };
    });
    await db.put('audioCache', { key, chunks: compact, updatedAt: Date.now() });

    // Trim oldest entries if over LRU limit so offline storage stays compact
    const allKeys = await db.getAllKeysFromIndex('audioCache', 'by-updated');
    if (allKeys.length > MAX_CACHED_AUDIO_ENTRIES) {
      const toDelete = allKeys.slice(0, allKeys.length - MAX_CACHED_AUDIO_ENTRIES);
      const tx = db.transaction('audioCache', 'readwrite');
      for (const k of toDelete) {
        await tx.store.delete(k);
      }
      await tx.done;
    }
  } catch {
    // Ignore quota or storage errors cleanly
  }
}

export async function loadCachedAudio(key: string): Promise<AudioBufferPayload[] | null> {
  try {
    const db = await getDB();
    const rec = await db.get('audioCache', key);
    if (!rec || !rec.chunks?.length) return null;
    return rec.chunks.map((c) => {
      const samples = new Float32Array(c.pcm16.length);
      for (let i = 0; i < c.pcm16.length; i++) {
        samples[i] = c.pcm16[i] / 0x8000;
      }
      return { samples, sampleRate: c.sampleRate };
    });
  } catch {
    return null;
  }
}

export async function clearAudioCache(): Promise<void> {
  try {
    const db = await getDB();
    await db.clear('audioCache');
  } catch {
    // Ignore
  }
}

export async function clearTransformersCache(): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  let deleted = 0;
  try {
    const names = await caches.keys();
    for (const name of names) {
      if (name.includes('transformers') || name.includes('huggingface')) {
        await caches.delete(name);
        deleted++;
      }
    }
  } catch {
    // Ignore
  }
  await clearModelVerifications();
  await clearAudioCache();
  return deleted;
}

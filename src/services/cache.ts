import { CacheStats } from '../types/pokemon';

const DB_NAME = 'goldex_offline_cache_v4';
const DB_VERSION = 1;
const STORE_META = 'meta';
const STORE_SUMMARIES = 'summaries';
const STORE_DETAILS = 'details';
const STORE_TYPES = 'types';

const memoryStore: Record<string, Map<string, unknown>> = {
  [STORE_META]: new Map(),
  [STORE_SUMMARIES]: new Map(),
  [STORE_DETAILS]: new Map(),
  [STORE_TYPES]: new Map(),
};

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
        if (!db.objectStoreNames.contains(STORE_SUMMARIES)) {
          db.createObjectStore(STORE_SUMMARIES);
        }
        if (!db.objectStoreNames.contains(STORE_DETAILS)) {
          db.createObjectStore(STORE_DETAILS);
        }
        if (!db.objectStoreNames.contains(STORE_TYPES)) {
          db.createObjectStore(STORE_TYPES);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  const mem = memoryStore[storeName]?.get(key);
  if (mem !== undefined) return mem as T;

  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => {
        const val = req.result;
        if (val !== undefined) {
          memoryStore[storeName]?.set(key, val);
          resolve(val as T);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(storeName: string, key: string, value: T): Promise<void> {
  memoryStore[storeName]?.set(key, value);

  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbCount(storeName: string): Promise<number> {
  const db = await openDb();
  if (!db) return memoryStore[storeName]?.size || 0;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(memoryStore[storeName]?.size || 0);
    } catch {
      resolve(memoryStore[storeName]?.size || 0);
    }
  });
}

export const cacheStore = {
  getMeta: <T>(key: string) => idbGet<T>(STORE_META, key),
  setMeta: <T>(key: string, value: T) => idbSet(STORE_META, key, value),

  getSummary: <T>(id: number) => idbGet<T>(STORE_SUMMARIES, String(id)),
  setSummary: <T>(id: number, value: T) => idbSet(STORE_SUMMARIES, String(id), value),

  getDetail: <T>(id: number) => idbGet<T>(STORE_DETAILS, String(id)),
  setDetail: <T>(id: number, value: T) => idbSet(STORE_DETAILS, String(id), value),

  getTypeIds: (typeName: string) => idbGet<number[]>(STORE_TYPES, typeName),
  setTypeIds: (typeName: string, ids: number[]) => idbSet(STORE_TYPES, typeName, ids),

  async getStats(): Promise<CacheStats> {
    const [indexData, summaryCount, detailCount, typeCacheCount] = await Promise.all([
      idbGet<unknown[]>(STORE_META, 'pokemon_index_v4'),
      idbCount(STORE_SUMMARIES),
      idbCount(STORE_DETAILS),
      idbCount(STORE_TYPES),
    ]);

    const indexCount = Array.isArray(indexData) ? indexData.length : 0;
    const estimatedBytes =
      indexCount * 110 + summaryCount * 750 + detailCount * 2200 + typeCacheCount * 600;

    return {
      indexCount,
      summaryCount,
      detailCount,
      typeCacheCount,
      estimatedBytes,
    };
  },

  async clearAll(): Promise<void> {
    Object.values(memoryStore).forEach((m) => m.clear());

    const db = await openDb();
    if (db) {
      await Promise.all(
        [STORE_META, STORE_SUMMARIES, STORE_DETAILS, STORE_TYPES].map(
          (name) =>
            new Promise<void>((resolve) => {
              try {
                const tx = db.transaction(name, 'readwrite');
                tx.objectStore(name).clear();
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
              } catch {
                resolve();
              }
            })
        )
      );
    }

    // Ask service worker to clear cached API & image responses too
    if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
      await new Promise<void>((resolve) => {
        const channel = new MessageChannel();
        const timeout = setTimeout(resolve, 1500);
        channel.port1.onmessage = () => {
          clearTimeout(timeout);
          resolve();
        };
        navigator.serviceWorker.controller!.postMessage(
          { type: 'CLEAR_CACHE' },
          [channel.port2]
        );
      });
    }
  },
};

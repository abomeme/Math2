import type { VoiceClipId, VoiceClipRecord, VoiceClipsMap } from '../firebase';

const DB_NAME = 'sudan_math_academy_voice_db';
const DB_VERSION = 1;
const STORE_NAME = 'clips';

export interface StoredVoiceClipRecord extends VoiceClipRecord {
  updatedAtMs?: number;
}

function isIndexedDBAvailable(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'clipId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open voice DB'));
  });
}

export async function readAllVoiceClipsFromIDB(): Promise<VoiceClipsMap> {
  if (!isIndexedDBAvailable()) return {};
  try {
    const db = await openVoiceDb();
    return await new Promise<VoiceClipsMap>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const result: VoiceClipsMap = {};
        const rows = Array.isArray(req.result) ? req.result : [];
        for (const row of rows) {
          if (
            row &&
            typeof row === 'object' &&
            typeof row.clipId === 'string' &&
            typeof row.audioDataUrl === 'string' &&
            row.audioDataUrl.startsWith('data:audio/')
          ) {
            const cid = row.clipId as VoiceClipId;
            result[cid] = {
              clipId: cid,
              teacherName: String(row.teacherName || ''),
              audioDataUrl: row.audioDataUrl,
              source: row.source === 'cloud' ? 'cloud' : 'local',
            };
          }
        }
        db.close();
        resolve(result);
      };
      req.onerror = () => {
        db.close();
        resolve({});
      };
    });
  } catch {
    return {};
  }
}

export async function saveVoiceClipToIDB(
  record: StoredVoiceClipRecord
): Promise<void> {
  if (!isIndexedDBAvailable()) return;
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        ...record,
        updatedAtMs: record.updatedAtMs ?? Date.now(),
      });
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Non-fatal fallback to in-memory / localStorage
  }
}

export async function saveVoiceClipsBatchToIDB(
  records: StoredVoiceClipRecord[]
): Promise<void> {
  if (!isIndexedDBAvailable() || records.length === 0) return;
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const rec of records) {
        if (rec?.clipId && rec.audioDataUrl?.startsWith('data:audio/')) {
          store.put({
            ...rec,
            updatedAtMs: rec.updatedAtMs ?? Date.now(),
          });
        }
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Non-fatal
  }
}

export async function deleteVoiceClipFromIDB(
  clipId: VoiceClipId
): Promise<void> {
  if (!isIndexedDBAvailable()) return;
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(clipId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Non-fatal
  }
}

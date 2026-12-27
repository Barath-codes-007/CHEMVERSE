import type { MoleculeData, SavedExperiment } from '../engine/types';

const DB_NAME = 'chemverse_db';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('experiments')) {
        db.createObjectStore('experiments', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('molecules')) {
        db.createObjectStore('molecules', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('pubchem_cache')) {
        db.createObjectStore('pubchem_cache', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveExperiment(exp: SavedExperiment): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('experiments', 'readwrite');
    tx.objectStore('experiments').put(exp);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listExperiments(): Promise<SavedExperiment[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('experiments', 'readonly');
      const req = tx.objectStore('experiments').getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedExperiment[]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteExperiment(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('experiments', 'readwrite');
    tx.objectStore('experiments').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveCustomMolecule(mol: MoleculeData): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('molecules', 'readwrite');
    tx.objectStore('molecules').put(mol);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listCustomMolecules(): Promise<MoleculeData[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('molecules', 'readonly');
      const req = tx.objectStore('molecules').getAll();
      req.onsuccess = () => resolve(req.result as MoleculeData[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function getCachedPubChem<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction('pubchem_cache', 'readonly');
      const req = tx.objectStore('pubchem_cache').get(key);
      req.onsuccess = () => resolve((req.result?.value as T) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setCachedPubChem<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction('pubchem_cache', 'readwrite');
      tx.objectStore('pubchem_cache').put({ key, value, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal cache write error
  }
}

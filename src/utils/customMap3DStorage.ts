const DB_NAME = 'ecuador_historia_custom_maps_db';
const STORE_NAME = 'maps';
const KEY_MAP_3D = 'custom_map_3d_html';

export interface StoredCustomMap3D {
  name: string;
  content: string;
  updatedAt: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('No se pudo abrir el almacenamiento local.'));
  });
}

export async function saveCustomMap3D(name: string, file: File): Promise<StoredCustomMap3D> {
  const content = await file.text();
  const record: StoredCustomMap3D = {
    name,
    content,
    updatedAt: Date.now(),
  };
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record, KEY_MAP_3D);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('No se pudo guardar el HTML.'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function loadCustomMap3D(): Promise<StoredCustomMap3D | null> {
  const db = await openDb();
  try {
    return await new Promise<StoredCustomMap3D | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(KEY_MAP_3D);
      req.onsuccess = () => resolve((req.result as StoredCustomMap3D | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('No se pudo leer el HTML guardado.'));
    });
  } finally {
    db.close();
  }
}

export async function clearCustomMap3D(): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(KEY_MAP_3D);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('No se pudo limpiar el HTML guardado.'));
    });
  } finally {
    db.close();
  }
}

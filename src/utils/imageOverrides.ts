export interface StoredImageOverride {
  name: string;
  blob: Blob;
  added?: boolean;
  updatedAt: string;
}

export interface ImageTransform {
  rotate: number;
  flip: boolean;
  bright: number;
}

export const IMAGES_BASE_PATH = '/src/assets/images/';
const DB_NAME = 'relatos-imagenes';
const STORE_NAME = 'img';

declare global {
  interface Window {
    __ov?: Record<string, string>;
    __r?: (url: string) => string;
    __PORTAL?: 'estudiante' | 'profesor' | 'desarrollador';
  }
}

function getOverrideMap(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  window.__ov = window.__ov || {};
  return window.__ov;
}

function openImageDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'name' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function runTx<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const req = fn(tx.objectStore(STORE_NAME));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function listImageOverrides(): Promise<StoredImageOverride[]> {
  try {
    const rows = await runTx<StoredImageOverride[]>('readonly', (store) => store.getAll());
    const map = getOverrideMap();
    for (const row of rows) {
      if (!map[row.name] && row.blob) {
        map[row.name] = URL.createObjectURL(row.blob);
      }
    }
    return rows;
  } catch {
    return [];
  }
}

export async function hydrateImageOverrides(): Promise<void> {
  await listImageOverrides();
}

export async function saveImageOverride(
  name: string,
  blob: Blob,
  added = false
): Promise<void> {
  await runTx('readwrite', (store) =>
    store.put({
      name,
      blob,
      added,
      updatedAt: new Date().toISOString(),
    })
  );
  const map = getOverrideMap();
  if (map[name]) {
    URL.revokeObjectURL(map[name]);
  }
  map[name] = URL.createObjectURL(blob);
  refreshLiveImages(name);
}

export async function deleteImageOverride(name: string): Promise<void> {
  await runTx('readwrite', (store) => store.delete(name));
  const map = getOverrideMap();
  if (map[name]) {
    URL.revokeObjectURL(map[name]);
    delete map[name];
  }
  refreshLiveImages(name);
}

export function resolveImageSrc(src: string): string {
  if (!src) return src;
  const idx = src.indexOf(IMAGES_BASE_PATH);
  if (idx >= 0) {
    const name = src.slice(idx + IMAGES_BASE_PATH.length);
    const map = getOverrideMap();
    if (map[name]) return map[name];
  }
  if (typeof window !== 'undefined' && typeof window.__r === 'function') {
    return window.__r(src);
  }
  return src;
}

function refreshLiveImages(name: string): void {
  if (typeof document === 'undefined') return;
  const target = `${IMAGES_BASE_PATH}${name}`;
  const map = getOverrideMap();
  const nextUrl = map[name] ?? target;
  document.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
    const orig = img.dataset.origSrc || img.getAttribute('src') || '';
    if (orig.endsWith(target)) {
      img.dataset.origSrc = target;
      img.src = nextUrl;
    }
  });
}

export async function transformImageToWebp(
  input: string | File | Blob,
  transform: ImageTransform = { rotate: 0, flip: false, bright: 100 }
): Promise<Blob> {
  const objectUrl = typeof input === 'string' ? null : URL.createObjectURL(input);
  const src = objectUrl ?? (input as string);
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
      img.src = src;
    });
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const rotated = transform.rotate % 180 !== 0;

    const canvas = document.createElement('canvas');
    canvas.width = rotated ? height : width;
    canvas.height = rotated ? width : height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas no disponible');

    ctx.filter = `brightness(${transform.bright}%)`;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((transform.rotate * Math.PI) / 180);
    ctx.scale(transform.flip ? -1 : 1, 1);
    ctx.drawImage(img, -width / 2, -height / 2, width, height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Error al convertir la imagen'))),
        'image/webp',
        0.86
      );
    });
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

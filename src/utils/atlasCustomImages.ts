import { BUNDLED_ATLAS_IMAGES, Scene3DViewRole } from '../data/bundledAtlasImages';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import { MAP_3D_IMAGES_UPDATED_EVENT, notifyMap3DImagesUpdated } from './map3DSource';

export const MAP_3D_CUSTOM_IMAGES_KEY = 'ecuador_3d_custom_images_v1';
const HIDDEN_BUNDLED_IMAGES_KEY = 'ecuador_atlas_hidden_bundled_images_v1';
const MAX_IMAGE_DIMENSION = 1100;

export interface CustomMap3DImage {
  id: string;
  src: string;
  caption: string;
  credit: string;
  addedAt: number;
  role?: Scene3DViewRole;
}

export interface EntryCustomImageWithSource extends CustomMap3DImage {
  storageKey: string;
  isLinked?: boolean;
  isBuiltIn?: boolean;
}

export type CustomMap3DImageStore = Record<string, CustomMap3DImage[]>;

export function inferViewRoleFromMeta(
  captionOrName: string,
  fallbackIndex = 0
): Scene3DViewRole {
  const s = captionOrName.toLowerCase();
  if (/superior|mapa|cenital|planta|top[-_ ]?view|aerial/.test(s)) return 'superior';
  if (/isometr|corte|bloque|maqueta|axo|cutaway/.test(s)) return 'isometrica';
  if (/suelo|nivel|ground|escena|frente|intercambio|borde/.test(s)) return 'suelo';
  if (fallbackIndex === 0) return 'superior';
  if (fallbackIndex === 1) return 'isometrica';
  return 'suelo';
}

export function loadHiddenBundledIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(HIDDEN_BUNDLED_IMAGES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function saveHiddenBundledIds(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HIDDEN_BUNDLED_IMAGES_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function mergeHiddenBundledIds(ids: string[]): boolean {
  const current = loadHiddenBundledIds();
  let changed = false;
  for (const id of ids) {
    if (typeof id === 'string' && id && !current.has(id)) {
      current.add(id);
      changed = true;
    }
  }
  if (changed) {
    saveHiddenBundledIds(current);
  }
  return changed;
}

/**
 * Matches the exact lookup keys read by historia-ecuador-3d__10__60d06ce5.html:
 * - 25 Lugares principales (kind === 'principal', id 'lp-<siteId>') -> 'site:<siteId>'
 * - 97 Atlas entries -> 'atlas:<entry.id>'
 */
export function getMap3DImageStorageKey(entry: Pick<BaseAtlasEntry, 'id' | 'kind'>): string {
  if (entry.kind === 'principal') {
    const siteId = entry.id.replace(/^lp-/, '');
    return `site:${siteId}`;
  }
  return `atlas:${entry.id}`;
}

/**
 * Returns ALL images belonging to an entry: user-uploaded images, linked 3D site photos,
 * and bundled 3-view reference illustrations (excluding any bundled image deleted by the user).
 */
export function getEntryCustomImagesWithSource(
  store: CustomMap3DImageStore,
  entry: Pick<BaseAtlasEntry, 'id' | 'kind' | 'linkedSiteId'>
): EntryCustomImageWithSource[] {
  const primaryKey = getMap3DImageStorageKey(entry);
  const hiddenBundled = loadHiddenBundledIds();
  const results: EntryCustomImageWithSource[] = [];
  const seenIds = new Set<string>();
  const seenSrcs = new Set<string>();

  const pushUnique = (item: EntryCustomImageWithSource) => {
    if (seenIds.has(item.id) || seenSrcs.has(item.src)) return;
    seenIds.add(item.id);
    seenSrcs.add(item.src);
    results.push({
      ...item,
      role: item.role ?? inferViewRoleFromMeta(item.caption, results.length),
    });
  };

  for (const img of store[primaryKey] ?? []) {
    pushUnique({ ...img, storageKey: primaryKey, isLinked: false, isBuiltIn: false });
  }

  for (const b of BUNDLED_ATLAS_IMAGES) {
    if (b.storageKey === primaryKey && !hiddenBundled.has(b.id)) {
      pushUnique({
        id: b.id,
        src: b.src,
        caption: b.caption,
        credit: b.credit,
        addedAt: b.addedAt,
        role: b.role,
        storageKey: b.storageKey,
        isLinked: false,
        isBuiltIn: true,
      });
    }
  }

  if (entry.kind !== 'principal' && entry.linkedSiteId) {
    const linkedKey = `site:${entry.linkedSiteId}`;
    if (linkedKey !== primaryKey) {
      for (const img of store[linkedKey] ?? []) {
        pushUnique({ ...img, storageKey: linkedKey, isLinked: true, isBuiltIn: false });
      }
      for (const b of BUNDLED_ATLAS_IMAGES) {
        if (b.storageKey === linkedKey && !hiddenBundled.has(b.id)) {
          pushUnique({
            id: b.id,
            src: b.src,
            caption: b.caption,
            credit: b.credit,
            addedAt: b.addedAt,
            role: b.role,
            storageKey: b.storageKey,
            isLinked: true,
            isBuiltIn: true,
          });
        }
      }
    }
  }

  return results;
}

export function getTotalCustomImagesCount(store: CustomMap3DImageStore): number {
  const hiddenBundled = loadHiddenBundledIds();
  let count = 0;
  for (const key of Object.keys(store)) {
    const list = store[key];
    if (Array.isArray(list)) {
      count += list.length;
    }
  }
  // Deduplicate bundled images shared between atlas entry & its lp- mirror by src
  const bundledSeen = new Set<string>();
  for (const b of BUNDLED_ATLAS_IMAGES) {
    if (!hiddenBundled.has(b.id) && !bundledSeen.has(b.src)) {
      bundledSeen.add(b.src);
      count++;
    }
  }
  return count;
}

export interface GlobalCustomImageRecord {
  image: CustomMap3DImage;
  storageKey: string;
  entry: BaseAtlasEntry | null;
  isBuiltIn?: boolean;
}

export function listAllCustomImages(
  store: CustomMap3DImageStore,
  entries: BaseAtlasEntry[]
): GlobalCustomImageRecord[] {
  const hiddenBundled = loadHiddenBundledIds();
  const byKey = new Map<string, BaseAtlasEntry>();
  for (const e of entries) {
    byKey.set(getMap3DImageStorageKey(e), e);
  }

  const out: GlobalCustomImageRecord[] = [];
  for (const storageKey of Object.keys(store)) {
    const list = store[storageKey];
    if (!Array.isArray(list)) continue;
    const entry = byKey.get(storageKey) ?? null;
    for (const image of list) {
      out.push({ image, storageKey, entry, isBuiltIn: false });
    }
  }

  const bundledSrcSeen = new Set<string>();
  for (const b of BUNDLED_ATLAS_IMAGES) {
    if (hiddenBundled.has(b.id) || bundledSrcSeen.has(b.src)) continue;
    bundledSrcSeen.add(b.src);
    const entry = byKey.get(b.storageKey) ?? null;
    out.push({
      image: {
        id: b.id,
        src: b.src,
        caption: b.caption,
        credit: b.credit,
        addedAt: b.addedAt,
        role: b.role,
      },
      storageKey: b.storageKey,
      entry,
      isBuiltIn: true,
    });
  }

  out.sort((a, b) => (b.image.addedAt || 0) - (a.image.addedAt || 0));
  return out;
}

export function loadCustomMap3DImages(): CustomMap3DImageStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(MAP_3D_CUSTOM_IMAGES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as CustomMap3DImageStore;
  } catch {
    return {};
  }
}

export function saveCustomMap3DImages(
  store: CustomMap3DImageStore
): { ok: true } | { ok: false; error: string } {
  try {
    window.localStorage.setItem(MAP_3D_CUSTOM_IMAGES_KEY, JSON.stringify(store));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'No queda espacio en el navegador para guardar más imágenes. Elimina alguna foto añadida e inténtalo de nuevo.',
    };
  }
}

/**
 * Subscribes a React component to all cross-tab, same-tab, and same-origin 3D map iframe
 * image updates (adds & deletes).
 */
export function subscribeMap3DImagesUpdates(onUpdate: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onMessage = (ev: MessageEvent) => {
    if (ev.origin !== window.location.origin) return;
    if (ev.data && ev.data.type === 'ECUADOR_3D_IMAGES_UPDATED') {
      onUpdate();
    }
  };
  window.addEventListener(MAP_3D_IMAGES_UPDATED_EVENT, onUpdate);
  window.addEventListener('storage', onUpdate);
  window.addEventListener('focus', onUpdate);
  window.addEventListener('message', onMessage);
  return () => {
    window.removeEventListener(MAP_3D_IMAGES_UPDATED_EVENT, onUpdate);
    window.removeEventListener('storage', onUpdate);
    window.removeEventListener('focus', onUpdate);
    window.removeEventListener('message', onMessage);
  };
}

function createImageId(): string {
  return `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|bmp|avif|jfif)$/i;

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  if (IMAGE_EXT_RE.test(file.name)) return true;
  return false;
}

export function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Imagen vacía o no legible.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('El formato de imagen no es compatible.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
            width = MAX_IMAGE_DIMENSION;
          } else {
            width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
            height = MAX_IMAGE_DIMENSION;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const MAX_BATCH_UPLOAD_IMAGES = 3;

export async function prepareCustomImagesFromFiles(
  entry: Pick<BaseAtlasEntry, 'name'>,
  files: FileList | File[],
  maxCount: number = MAX_BATCH_UPLOAD_IMAGES
): Promise<{
  items: CustomMap3DImage[];
  truncated: boolean;
}> {
  const list = Array.from(files).filter(isImageFile);
  if (list.length === 0) {
    throw new Error('Selecciona al menos una imagen válida (JPG, PNG, WebP o GIF).');
  }

  const truncated = list.length > maxCount;
  const slice = list.slice(0, Math.max(1, maxCount));
  const items: CustomMap3DImage[] = [];

  for (let i = 0; i < slice.length; i++) {
    const file = slice[i];
    const src = await compressImageFileToDataUrl(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '').trim();
    items.push({
      id: createImageId(),
      src,
      caption: cleanName || entry.name,
      credit: 'Imagen añadida por el usuario',
      addedAt: Date.now(),
      role: inferViewRoleFromMeta(file.name, i),
    });
  }

  return { items, truncated };
}

export function savePreparedCustomImages(
  entry: Pick<BaseAtlasEntry, 'id' | 'kind'>,
  preparedItems: CustomMap3DImage[]
):
  | { ok: true; store: CustomMap3DImageStore; addedCount: number }
  | { ok: false; error: string } {
  if (preparedItems.length === 0) {
    return { ok: false, error: 'Añade al menos una imagen antes de guardar.' };
  }

  const key = getMap3DImageStorageKey(entry);
  const current = loadCustomMap3DImages();
  const next: CustomMap3DImageStore = {
    ...current,
    [key]: [...preparedItems, ...(current[key] ?? [])],
  };

  const saved = saveCustomMap3DImages(next);
  if (!saved.ok) {
    return { ok: false, error: saved.error };
  }
  notifyMap3DImagesUpdated();
  return { ok: true, store: next, addedCount: preparedItems.length };
}

export async function addCustomImagesFromFiles(
  entry: Pick<BaseAtlasEntry, 'id' | 'kind' | 'name'>,
  files: FileList | File[]
): Promise<
  | { ok: true; store: CustomMap3DImageStore; addedCount: number }
  | { ok: false; error: string }
> {
  const { items } = await prepareCustomImagesFromFiles(entry, files, MAX_BATCH_UPLOAD_IMAGES);
  return savePreparedCustomImages(entry, items);
}

export function removeCustomImageByKey(
  storageKey: string,
  imageId: string
): CustomMap3DImageStore {
  if (imageId.startsWith('builtin_')) {
    const hidden = loadHiddenBundledIds();
    hidden.add(imageId);
    // If deleting a bundled image shared by src across mirror entries, hide matching src too
    const target = BUNDLED_ATLAS_IMAGES.find((b) => b.id === imageId);
    if (target) {
      for (const other of BUNDLED_ATLAS_IMAGES) {
        if (other.src === target.src) hidden.add(other.id);
      }
    }
    saveHiddenBundledIds(hidden);
    notifyMap3DImagesUpdated();
    return loadCustomMap3DImages();
  }

  const current = loadCustomMap3DImages();
  const remaining = (current[storageKey] ?? []).filter((img) => img.id !== imageId);
  const next: CustomMap3DImageStore = { ...current };
  if (remaining.length > 0) {
    next[storageKey] = remaining;
  } else {
    delete next[storageKey];
  }
  saveCustomMap3DImages(next);
  notifyMap3DImagesUpdated();
  return next;
}

export function removeCustomImage(
  entry: Pick<BaseAtlasEntry, 'id' | 'kind'>,
  imageId: string
): CustomMap3DImageStore {
  const key = getMap3DImageStorageKey(entry);
  return removeCustomImageByKey(key, imageId);
}

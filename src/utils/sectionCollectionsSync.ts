import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { useFirebase } from '../components/FirebaseProvider';
import {
  AtlasScene3DStore,
  SavedAtlasScene3D,
  Scene3DArchetype,
  Scene3DBiome,
  Scene3DImagePalette,
  Scene3DLighting,
  Scene3DRenderMode,
  loadAtlasScene3DStore,
} from './atlasScene3DStore';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  loadCustomMap3DImages,
  loadHiddenBundledIds,
  mergeHiddenBundledIds,
  saveCustomMap3DImages,
} from './atlasCustomImages';
import { notifyMap3DImagesUpdated } from './map3DSource';
import type { Scene3DViewRole } from '../data/bundledAtlasImages';

const ATLAS_SCENES_STORAGE_KEY = 'ecuador_atlas_3d_scenes_v1';
const ID_RE = /^[a-zA-Z0-9_-]+$/;

function toSafeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 120);
  if (cleaned && ID_RE.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

function isSafeAssetUrl(src: unknown): src is string {
  return (
    typeof src === 'string' &&
    src.length >= 1 &&
    src.length <= 500 &&
    !src.startsWith('data:')
  );
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function writeLocalSceneStore(store: AtlasScene3DStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ATLAS_SCENES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

export interface TimelineMapMetaRecord {
  id: string;
  sourceType: 'builtin' | 'server-saved' | 'config';
  mapName?: string;
  mapUrl?: string;
  sizeBytes?: number;
  hiddenBundledIds?: string[];
  defaultViewMode?: 'atlas' | 'satellite' | 'mapa3d';
  defaultScope?: 'ecuador' | 'mundo';
  notes?: string;
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  caption: string;
  src: string;
  unitId?: 'u3' | 'u4' | 'u5' | 'u6' | 'all';
  storyId?: string;
  collection?: string;
  credit?: string;
  tags?: string[];
  order?: number;
}

export interface MediatecaItemRecord {
  id: string;
  n: number;
  code: string;
  collection: string;
  scene: string;
  title: string;
  file: string;
  url: string;
  description: string;
  tags?: string[];
}

export function buildMap3DScenePayload(
  config: SavedAtlasScene3D,
  authorUid: string
): Record<string, unknown> {
  const id = toSafeId(config.entryId, 'scene');
  const biome: Scene3DBiome = ['andes', 'costa', 'amazonia', 'galapagos', 'urbano'].includes(
    config.biome
  )
    ? config.biome
    : 'andes';
  const lighting: Scene3DLighting = ['dia', 'atardecer', 'noche'].includes(config.lighting)
    ? config.lighting
    : 'dia';

  const base: Record<string, unknown> = {
    id,
    entryId: id,
    authorUid,
    published: true,
    biome,
    lighting,
    elevationScale: clampNum(config.elevationScale, 0.2, 3, 1.0),
    showPhotosIn3D: Boolean(config.showPhotosIn3D),
    savedAt: clampNum(config.savedAt, 0, 9999999999999, Date.now()),
  };

  if (typeof config.useImageBackdrop === 'boolean') {
    base.useImageBackdrop = config.useImageBackdrop;
  }
  if (config.backdropImageId) {
    base.backdropImageId = clampStr(config.backdropImageId, 128);
  }
  if (config.renderMode && ['reconstruido', 'escultorico'].includes(config.renderMode)) {
    base.renderMode = config.renderMode as Scene3DRenderMode;
  }
  if (
    config.archetype &&
    ['auto', 'cerro-narrio', 'wolf-el-junco', 'quijos-cofanes'].includes(config.archetype)
  ) {
    base.archetype = config.archetype as Scene3DArchetype;
  }
  if (config.viewRoleOverrides && typeof config.viewRoleOverrides === 'object') {
    const entries = Object.entries(config.viewRoleOverrides).slice(0, 20);
    if (entries.length > 0) {
      base.viewRoleOverrides = Object.fromEntries(entries);
    }
  }
  if (typeof config.generatedFromImages === 'boolean') {
    base.generatedFromImages = config.generatedFromImages;
  }
  if (typeof config.generatedFromCount === 'number' && Number.isFinite(config.generatedFromCount)) {
    base.generatedFromCount = clampNum(config.generatedFromCount, 0, 20, 0);
  }
  if (config.imagePalette && typeof config.imagePalette === 'object') {
    const entries = Object.entries(config.imagePalette).slice(0, 15);
    if (entries.length > 0) {
      base.imagePalette = Object.fromEntries(entries);
    }
  }

  return stripUndefined(base);
}

export function buildTimelineMapMetaPayload(
  meta: TimelineMapMetaRecord,
  authorUid: string
): Record<string, unknown> {
  const id = toSafeId(meta.id, 'meta');
  const base: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    sourceType: ['builtin', 'server-saved', 'config'].includes(meta.sourceType)
      ? meta.sourceType
      : 'config',
  };
  if (meta.mapName !== undefined) base.mapName = clampStr(meta.mapName, 200);
  if (isSafeAssetUrl(meta.mapUrl)) base.mapUrl = clampStr(meta.mapUrl, 500);
  if (typeof meta.sizeBytes === 'number' && Number.isFinite(meta.sizeBytes)) {
    base.sizeBytes = clampNum(meta.sizeBytes, 0, 104857600, 0);
  }
  if (Array.isArray(meta.hiddenBundledIds)) {
    base.hiddenBundledIds = meta.hiddenBundledIds
      .filter((s) => typeof s === 'string' && s.length > 0)
      .slice(0, 500)
      .map((s) => clampStr(s, 128));
  }
  if (meta.defaultViewMode && ['atlas', 'satellite', 'mapa3d'].includes(meta.defaultViewMode)) {
    base.defaultViewMode = meta.defaultViewMode;
  }
  if (meta.defaultScope && ['ecuador', 'mundo'].includes(meta.defaultScope)) {
    base.defaultScope = meta.defaultScope;
  }
  if (meta.notes !== undefined) base.notes = clampStr(meta.notes, 1000);
  return stripUndefined(base);
}

export function buildMap3DMediaPayload(
  storageKey: string,
  img: CustomMap3DImage,
  authorUid: string,
  entryId?: string
): Record<string, unknown> | null {
  if (!isSafeAssetUrl(img.src)) return null;
  const id = toSafeId(img.id, 'm3d');
  const base: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    storageKey: clampStr(storageKey, 160),
    src: clampStr(img.src, 500),
    caption: clampStr(img.caption ?? '', 300),
    credit: clampStr(img.credit ?? '', 200),
    addedAt: clampNum(img.addedAt, 0, 9999999999999, Date.now()),
  };
  if (entryId) base.entryId = toSafeId(entryId, 'entry');
  if (img.role && ['superior', 'isometrica', 'suelo'].includes(img.role)) {
    base.role = img.role;
  }
  return stripUndefined(base);
}

export function buildGalleryItemPayload(
  item: GalleryItemRecord,
  authorUid: string
): Record<string, unknown> | null {
  if (!isSafeAssetUrl(item.src)) return null;
  const id = toSafeId(item.id, 'gal');
  const base: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    title: clampStr(item.title || 'Ilustración', 200) || 'Ilustración',
    caption: clampStr(item.caption || '', 500),
    src: clampStr(item.src, 500),
  };
  if (item.unitId && ['u3', 'u4', 'u5', 'u6', 'all'].includes(item.unitId)) {
    base.unitId = item.unitId;
  }
  if (item.storyId) base.storyId = clampStr(item.storyId, 128);
  if (item.collection) base.collection = clampStr(item.collection, 120);
  if (item.credit) base.credit = clampStr(item.credit, 200);
  if (Array.isArray(item.tags)) {
    base.tags = item.tags.filter((t) => typeof t === 'string').slice(0, 20).map((t) => clampStr(t, 40));
  }
  if (typeof item.order === 'number' && Number.isFinite(item.order)) {
    base.order = clampNum(item.order, 0, 10000, 0);
  }
  return stripUndefined(base);
}

export function buildMediatecaItemPayload(
  item: MediatecaItemRecord,
  authorUid: string
): Record<string, unknown> | null {
  if (!isSafeAssetUrl(item.url)) return null;
  const id = toSafeId(item.id, 'med');
  const base: Record<string, unknown> = {
    id,
    authorUid,
    published: true,
    n: clampNum(item.n, 1, 10000, 1),
    code: clampStr(item.code || '', 40),
    collection: clampStr(item.collection || '', 160),
    scene: clampStr(item.scene || '', 120),
    title: clampStr(item.title || item.file, 200) || 'Ilustración',
    file: clampStr(item.file, 240),
    url: clampStr(item.url, 500),
    description: clampStr(item.description || '', 1500),
  };
  if (Array.isArray(item.tags)) {
    base.tags = item.tags.filter((t) => typeof t === 'string').slice(0, 20).map((t) => clampStr(t, 40));
  }
  return stripUndefined(base);
}

async function upsertSingleDoc(
  colName: string,
  docId: string,
  payload: Record<string, unknown>,
  immutableOwnerKey: 'authorUid' = 'authorUid'
): Promise<void> {
  const ref = doc(db, colName, docId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const updatePayload: Record<string, unknown> = {
        ...payload,
        updatedAt: serverTimestamp(),
      };
      delete updatePayload.id;
      delete updatePayload.entryId;
      delete updatePayload[immutableOwnerKey];
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${colName}/${docId}`);
  }
}

export async function pushLocalTimelineMapToCloud(authorUid: string): Promise<{
  scenesSynced: number;
  mediaSynced: number;
  metaSynced: number;
}> {
  const localScenes = loadAtlasScene3DStore();
  const localMedia = loadCustomMap3DImages();
  const hiddenIds = Array.from(loadHiddenBundledIds());

  let scenesSynced = 0;
  for (const cfg of Object.values(localScenes)) {
    const payload = buildMap3DScenePayload(cfg, authorUid);
    await upsertSingleDoc('map3dScenes', String(payload.id), payload);
    scenesSynced++;
  }

  let mediaSynced = 0;
  for (const [storageKey, list] of Object.entries(localMedia)) {
    if (!Array.isArray(list)) continue;
    for (const img of list) {
      const payload = buildMap3DMediaPayload(storageKey, img, authorUid);
      if (!payload) continue; // Skip base64 data: blobs
      await upsertSingleDoc('map3dMedia', String(payload.id), payload);
      mediaSynced++;
    }
  }

  const hiddenMetaPayload = buildTimelineMapMetaPayload(
    {
      id: 'hidden_bundled_images',
      sourceType: 'config',
      hiddenBundledIds: hiddenIds,
    },
    authorUid
  );
  await upsertSingleDoc('timelineMapMeta', 'hidden_bundled_images', hiddenMetaPayload);

  return { scenesSynced, mediaSynced, metaSynced: 1 };
}

export interface TimelineMapCloudSyncResult {
  canWrite: boolean;
  isConnected: boolean;
  isSyncing: boolean;
  scenesCount: number;
  metaCount: number;
  mediaCount: number;
  activeMapMeta: TimelineMapMetaRecord | null;
  lastSyncedAt: string | null;
  error: string | null;
  syncScene3D: (config: SavedAtlasScene3D) => Promise<void>;
  syncMapMeta: (meta: TimelineMapMetaRecord) => Promise<void>;
  syncMediaItems: (storageKey: string, items: CustomMap3DImage[], entryId?: string) => Promise<number>;
  removeMediaItem: (imageId: string) => Promise<void>;
  pushAllLocal: () => Promise<{ scenesSynced: number; mediaSynced: number; metaSynced: number }>;
}

export function useTimelineMapCloudSync(options?: {
  onScenesHydrated?: (merged: AtlasScene3DStore) => void;
  onMediaHydrated?: (merged: CustomMap3DImageStore) => void;
}): TimelineMapCloudSyncResult {
  const { authReady, user, isAdmin } = useFirebase();
  const uid = user?.uid ?? null;
  const canRead = authReady && Boolean(uid) && user?.emailVerified === true;
  const canWrite = canRead && isAdmin;

  const [scenesCount, setScenesCount] = useState(0);
  const [metaCount, setMetaCount] = useState(0);
  const [mediaCount, setMediaCount] = useState(0);
  const [activeMapMeta, setActiveMapMeta] = useState<TimelineMapMetaRecord | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onScenesRef = useRef(options?.onScenesHydrated);
  const onMediaRef = useRef(options?.onMediaHydrated);
  onScenesRef.current = options?.onScenesHydrated;
  onMediaRef.current = options?.onMediaHydrated;

  useEffect(() => {
    if (!canRead) return;

    const scenesQ = isAdmin
      ? query(collection(db, 'map3dScenes'), limit(200))
      : query(collection(db, 'map3dScenes'), where('published', '==', true), limit(200));

    const unsubScenes = onSnapshot(
      scenesQ,
      (snap) => {
        setScenesCount(snap.size);
        if (snap.empty) return;
        const local = loadAtlasScene3DStore();
        let changed = false;
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const entryId = String(d.entryId ?? docSnap.id);
          const remoteSavedAt = Number(d.savedAt ?? 0);
          const prev = local[entryId];
          if (!prev || remoteSavedAt >= (prev.savedAt ?? 0)) {
            local[entryId] = {
              entryId,
              biome: (d.biome as Scene3DBiome) ?? 'andes',
              lighting: (d.lighting as Scene3DLighting) ?? 'dia',
              elevationScale: Number(d.elevationScale ?? 1.0),
              showPhotosIn3D: Boolean(d.showPhotosIn3D),
              useImageBackdrop:
                typeof d.useImageBackdrop === 'boolean' ? d.useImageBackdrop : undefined,
              backdropImageId:
                typeof d.backdropImageId === 'string' ? d.backdropImageId : undefined,
              renderMode: d.renderMode as Scene3DRenderMode | undefined,
              archetype: d.archetype as Scene3DArchetype | undefined,
              viewRoleOverrides:
                d.viewRoleOverrides && typeof d.viewRoleOverrides === 'object'
                  ? (d.viewRoleOverrides as Record<string, Scene3DViewRole>)
                  : undefined,
              generatedFromImages:
                typeof d.generatedFromImages === 'boolean' ? d.generatedFromImages : undefined,
              generatedFromCount:
                typeof d.generatedFromCount === 'number' ? d.generatedFromCount : undefined,
              imagePalette:
                d.imagePalette && typeof d.imagePalette === 'object'
                  ? (d.imagePalette as Scene3DImagePalette)
                  : undefined,
              savedAt: remoteSavedAt,
            };
            changed = true;
          }
        });
        if (changed) {
          writeLocalSceneStore(local);
          onScenesRef.current?.(local);
        }
        setLastSyncedAt(new Date().toISOString());
      },
      (err) => {
        setError('Sin permisos para leer escenas 3D.');
        handleFirestoreError(err, OperationType.LIST, 'map3dScenes');
      }
    );

    const metaQ = isAdmin
      ? query(collection(db, 'timelineMapMeta'), limit(20))
      : query(collection(db, 'timelineMapMeta'), where('published', '==', true), limit(20));

    const unsubMeta = onSnapshot(
      metaQ,
      (snap) => {
        setMetaCount(snap.size);
        let hiddenChanged = false;
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (docSnap.id === 'active_map3d') {
            setActiveMapMeta({
              id: docSnap.id,
              sourceType: (d.sourceType as TimelineMapMetaRecord['sourceType']) ?? 'builtin',
              mapName: typeof d.mapName === 'string' ? d.mapName : undefined,
              mapUrl: typeof d.mapUrl === 'string' ? d.mapUrl : undefined,
              sizeBytes: typeof d.sizeBytes === 'number' ? d.sizeBytes : undefined,
              notes: typeof d.notes === 'string' ? d.notes : undefined,
            });
          } else if (docSnap.id === 'hidden_bundled_images' && Array.isArray(d.hiddenBundledIds)) {
            if (mergeHiddenBundledIds(d.hiddenBundledIds as string[])) {
              hiddenChanged = true;
            }
          }
        });
        if (hiddenChanged) {
          notifyMap3DImagesUpdated();
        }
        setLastSyncedAt(new Date().toISOString());
      },
      (err) => {
        setError('Sin permisos para leer metadatos del mapa.');
        handleFirestoreError(err, OperationType.LIST, 'timelineMapMeta');
      }
    );

    const mediaQ = isAdmin
      ? query(collection(db, 'map3dMedia'), limit(300))
      : query(collection(db, 'map3dMedia'), where('published', '==', true), limit(300));

    const unsubMedia = onSnapshot(
      mediaQ,
      (snap) => {
        setMediaCount(snap.size);
        if (snap.empty) return;
        const local = loadCustomMap3DImages();
        let changed = false;
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const storageKey = String(d.storageKey ?? '');
          const src = String(d.src ?? '');
          if (!storageKey || !isSafeAssetUrl(src)) return;
          const list = local[storageKey] ?? [];
          if (list.some((x) => x.id === docSnap.id || x.src === src)) return;
          local[storageKey] = [
            {
              id: docSnap.id,
              src,
              caption: String(d.caption ?? ''),
              credit: String(d.credit ?? ''),
              addedAt: Number(d.addedAt ?? Date.now()),
              role: d.role as Scene3DViewRole | undefined,
            },
            ...list,
          ];
          changed = true;
        });
        if (changed) {
          saveCustomMap3DImages(local);
          notifyMap3DImagesUpdated();
          onMediaRef.current?.(local);
        }
        setLastSyncedAt(new Date().toISOString());
      },
      (err) => {
        setError('Sin permisos para leer referencias de imagen del mapa 3D.');
        handleFirestoreError(err, OperationType.LIST, 'map3dMedia');
      }
    );

    return () => {
      unsubScenes();
      unsubMeta();
      unsubMedia();
    };
  }, [canRead, isAdmin]);

  const syncScene3D = useCallback(
    async (config: SavedAtlasScene3D) => {
      if (!canWrite || !uid) return;
      setIsSyncing(true);
      setError(null);
      try {
        const payload = buildMap3DScenePayload(config, uid);
        await upsertSingleDoc('map3dScenes', String(payload.id), payload);
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setError('No se pudo guardar la escena 3D en Firestore.');
      } finally {
        setIsSyncing(false);
      }
    },
    [canWrite, uid]
  );

  const syncMapMeta = useCallback(
    async (meta: TimelineMapMetaRecord) => {
      if (!canWrite || !uid) return;
      setIsSyncing(true);
      setError(null);
      try {
        const payload = buildTimelineMapMetaPayload(meta, uid);
        await upsertSingleDoc('timelineMapMeta', String(payload.id), payload);
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setError('No se pudo guardar el estado del mapa en Firestore.');
      } finally {
        setIsSyncing(false);
      }
    },
    [canWrite, uid]
  );

  const syncMediaItems = useCallback(
    async (storageKey: string, items: CustomMap3DImage[], entryId?: string) => {
      if (!canWrite || !uid) return 0;
      setIsSyncing(true);
      setError(null);
      let written = 0;
      try {
        for (const item of items) {
          const payload = buildMap3DMediaPayload(storageKey, item, uid, entryId);
          if (!payload) continue;
          await upsertSingleDoc('map3dMedia', String(payload.id), payload);
          written++;
        }
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setError('No se pudieron guardar las referencias de imagen en Firestore.');
      } finally {
        setIsSyncing(false);
      }
      return written;
    },
    [canWrite, uid]
  );

  const removeMediaItem = useCallback(
    async (imageId: string) => {
      if (!canWrite || !uid) return;
      const safeId = toSafeId(imageId, 'm3d');
      try {
        await deleteDoc(doc(db, 'map3dMedia', safeId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `map3dMedia/${safeId}`);
      }
    },
    [canWrite, uid]
  );

  const pushAllLocal = useCallback(async () => {
    if (!canWrite || !uid) return { scenesSynced: 0, mediaSynced: 0, metaSynced: 0 };
    setIsSyncing(true);
    setError(null);
    try {
      const result = await pushLocalTimelineMapToCloud(uid);
      setLastSyncedAt(new Date().toISOString());
      return result;
    } catch {
      setError('No se pudo sincronizar la sección de mapa 3D con Firestore.');
      return { scenesSynced: 0, mediaSynced: 0, metaSynced: 0 };
    } finally {
      setIsSyncing(false);
    }
  }, [canWrite, uid]);

  return {
    canWrite,
    isConnected: canRead,
    isSyncing,
    scenesCount,
    metaCount,
    mediaCount,
    activeMapMeta,
    lastSyncedAt,
    error,
    syncScene3D,
    syncMapMeta,
    syncMediaItems,
    removeMediaItem,
    pushAllLocal,
  };
}

export function useGalleryCloudSync() {
  const { authReady, user, isAdmin } = useFirebase();
  const uid = user?.uid ?? null;
  const canRead = authReady && Boolean(uid) && user?.emailVerified === true;
  const canWrite = canRead && isAdmin;

  const [items, setItems] = useState<GalleryItemRecord[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canRead) return;
    const q = isAdmin
      ? query(collection(db, 'galleryItems'), limit(400))
      : query(collection(db, 'galleryItems'), where('published', '==', true), limit(400));

    return onSnapshot(
      q,
      (snap) => {
        const list: GalleryItemRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            title: String(d.title ?? ''),
            caption: String(d.caption ?? ''),
            src: String(d.src ?? ''),
            unitId: d.unitId as GalleryItemRecord['unitId'],
            storyId: typeof d.storyId === 'string' ? d.storyId : undefined,
            collection: typeof d.collection === 'string' ? d.collection : undefined,
            credit: typeof d.credit === 'string' ? d.credit : undefined,
            tags: Array.isArray(d.tags) ? (d.tags as string[]) : undefined,
            order: typeof d.order === 'number' ? d.order : undefined,
          });
        });
        list.sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.title.localeCompare(b.title, 'es'));
        setItems(list);
        setLastSyncedAt(new Date().toISOString());
      },
      (err) => {
        setError('Sin permisos para leer la galería en la nube.');
        handleFirestoreError(err, OperationType.LIST, 'galleryItems');
      }
    );
  }, [canRead, isAdmin]);

  const syncBatch = useCallback(
    async (records: GalleryItemRecord[]) => {
      if (!canWrite || !uid || records.length === 0) return 0;
      setIsSyncing(true);
      setError(null);
      let written = 0;
      const existingIds = new Set(items.map((x) => x.id));
      try {
        // Chunk writes safely under Firestore's 500 ops/batch limit
        for (let i = 0; i < records.length; i += 200) {
          const batch = writeBatch(db);
          const slice = records.slice(i, i + 200);
          for (const rec of slice) {
            const payload = buildGalleryItemPayload(rec, uid);
            if (!payload) continue;
            const docId = String(payload.id);
            const ref = doc(db, 'galleryItems', docId);
            if (existingIds.has(docId)) {
              const upd: Record<string, unknown> = { ...payload, updatedAt: serverTimestamp() };
              delete upd.id;
              delete upd.authorUid;
              batch.update(ref, upd);
            } else {
              batch.set(ref, {
                ...payload,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            written++;
          }
          await batch.commit();
        }
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setError('No se pudo sincronizar la galería con Firestore.');
        handleFirestoreError(err, OperationType.WRITE, 'galleryItems');
      } finally {
        setIsSyncing(false);
      }
      return written;
    },
    [canWrite, uid, items]
  );

  return {
    items,
    cloudCount: items.length,
    canWrite,
    isConnected: canRead,
    isSyncing,
    lastSyncedAt,
    error,
    syncBatch,
  };
}

export function useMediatecaCloudSync() {
  const { authReady, user, isAdmin } = useFirebase();
  const uid = user?.uid ?? null;
  const canRead = authReady && Boolean(uid) && user?.emailVerified === true;
  const canWrite = canRead && isAdmin;

  const [cloudItems, setCloudItems] = useState<MediatecaItemRecord[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canRead) return;
    const q = isAdmin
      ? query(collection(db, 'mediatecaItems'), limit(500))
      : query(collection(db, 'mediatecaItems'), where('published', '==', true), limit(500));

    return onSnapshot(
      q,
      (snap) => {
        const list: MediatecaItemRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            n: Number(d.n ?? 1),
            code: String(d.code ?? ''),
            collection: String(d.collection ?? ''),
            scene: String(d.scene ?? ''),
            title: String(d.title ?? ''),
            file: String(d.file ?? ''),
            url: String(d.url ?? ''),
            description: String(d.description ?? ''),
            tags: Array.isArray(d.tags) ? (d.tags as string[]) : undefined,
          });
        });
        list.sort((a, b) => a.n - b.n);
        setCloudItems(list);
        setLastSyncedAt(new Date().toISOString());
      },
      (err) => {
        setError('Sin permisos para leer la mediateca en la nube.');
        handleFirestoreError(err, OperationType.LIST, 'mediatecaItems');
      }
    );
  }, [canRead, isAdmin]);

  const syncBatch = useCallback(
    async (records: MediatecaItemRecord[]) => {
      if (!canWrite || !uid || records.length === 0) return 0;
      setIsSyncing(true);
      setError(null);
      let written = 0;
      const existingIds = new Set(cloudItems.map((x) => x.id));
      try {
        for (let i = 0; i < records.length; i += 200) {
          const batch = writeBatch(db);
          const slice = records.slice(i, i + 200);
          for (const rec of slice) {
            const payload = buildMediatecaItemPayload(rec, uid);
            if (!payload) continue;
            const docId = String(payload.id);
            const ref = doc(db, 'mediatecaItems', docId);
            if (existingIds.has(docId)) {
              const upd: Record<string, unknown> = { ...payload, updatedAt: serverTimestamp() };
              delete upd.id;
              delete upd.authorUid;
              batch.update(ref, upd);
            } else {
              batch.set(ref, {
                ...payload,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            written++;
          }
          await batch.commit();
        }
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setError('No se pudo sincronizar la mediateca con Firestore.');
        handleFirestoreError(err, OperationType.WRITE, 'mediatecaItems');
      } finally {
        setIsSyncing(false);
      }
      return written;
    },
    [canWrite, uid, cloudItems]
  );

  return {
    cloudItems,
    cloudCount: cloudItems.length,
    canWrite,
    isConnected: canRead,
    isSyncing,
    lastSyncedAt,
    error,
    syncBatch,
  };
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ArrowUpDown,
  BookOpen,
  Box,
  Calendar,
  ChevronDown,
  Cloud,
  Compass,
  ExternalLink,
  FileCode2,
  Flag,
  Globe2,
  Image as ImageIcon,
  ImagePlus,
  Landmark,
  Layers,
  Loader2,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Mountain,
  Printer,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Trees,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  BASE_ATLAS_ENTRIES,
  BASE_ATLAS_ERAS,
  BASE_ATLAS_GENERATED_AT,
  BASE_ATLAS_HTML_URL,
  BASE_ATLAS_KIND_COLORS,
  BASE_ATLAS_KIND_LABELS,
  BASE_ATLAS_STORIES,
  BASE_ATLAS_UNITS,
  BaseAtlasEntry,
  BaseAtlasKind,
  SECONDARY_SITE_PINS,
} from '../data/timelineAtlasBaseData';
import { TopicStory, UnitId } from '../types/curriculum';
import {
  TL_KIND_ORDER,
  VisualTimelineByEra,
  compareAtlasByBook,
  compareAtlasByDate,
  getAtlasEntryUxLabel,
} from './VisualTimelineByEra';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  EntryCustomImageWithSource,
  MAX_BATCH_UPLOAD_IMAGES,
  getEntryCustomImagesWithSource,
  getMap3DImageStorageKey,
  getTotalCustomImagesCount,
  loadCustomMap3DImages,
  loadHiddenBundledIds,
  prepareCustomImagesFromFiles,
  removeCustomImageByKey,
  subscribeMap3DImagesUpdates,
} from '../utils/atlasCustomImages';
import {
  AtlasScene3DStore,
  generateScene3DConfigFromImages,
  loadAtlasScene3DStore,
  saveAndVerifyAtlasScene3D,
} from '../utils/atlasScene3DStore';
import {
  clearCustomMap3D,
  loadCustomMap3D,
  saveCustomMap3D,
} from '../utils/customMap3DStorage';
import { downloadAtlasStandaloneHtml } from '../utils/exportAtlasHtml';
import {
  DEFAULT_MAP_3D_URL,
  notifyMap3DImagesUpdated,
  notifyMap3DUpdated,
} from '../utils/map3DSource';
import { useTimelineMapCloudSync } from '../utils/sectionCollectionsSync';
import { Atlas122Card } from './Atlas122Card';
import { AtlasEntryScene3DModal } from './AtlasEntryScene3DModal';
import { EntryCustomImagesPanel } from './EntryCustomImagesPanel';
import { GlobalAtlasImagesGalleryModal } from './GlobalAtlasImagesGalleryModal';
import { StagedImagesUploadModal } from './StagedImagesUploadModal';
import { TimelineAtlasSvgMap } from './TimelineAtlasSvgMap';

const INTERACTIVE_3D_MAP_URL = DEFAULT_MAP_3D_URL.split('?')[0];

if (typeof window !== 'undefined' && maplibreWorkerUrl) {
  maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);
}

interface DeveloperTimelineMapTabProps {
  stories: TopicStory[];
  onOpenStoryPreview: (story: TopicStory) => void;
}

type MapViewMode = 'atlas' | 'satellite' | 'mapa3d';
type MapStyleMode = 'satellite' | 'topo';
type CameraPreset = 'ecuador' | 'galapagos' | 'sudamerica' | 'mundo';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; center: [number, number]; zoom: number; pitch: number; bearing: number }
> = {
  ecuador: { label: 'Ecuador', center: [-78.45, -1.55], zoom: 6.1, pitch: 48, bearing: -8 },
  galapagos: { label: 'Galápagos', center: [-90.45, -0.52], zoom: 7.9, pitch: 46, bearing: 6 },
  sudamerica: { label: 'Sudamérica', center: [-71.5, -11.5], zoom: 3.1, pitch: 30, bearing: 0 },
  mundo: { label: 'Mundo', center: [10, 12], zoom: 1.45, pitch: 0, bearing: 0 },
};

const KIND_ORDER: BaseAtlasKind[] = [
  'principal',
  'cultura',
  'pueblo',
  'lugar',
  'area-protegida',
  'hito',
];

const KIND_ICONS: Record<BaseAtlasKind, React.FC<{ className?: string }>> = {
  principal: Star,
  cultura: Landmark,
  pueblo: Users,
  lugar: MapPin,
  'area-protegida': Trees,
  hito: Flag,
};

const SCENE_LABELS = [
  '1 · Mapa, vista superior',
  '2 · Vista isométrica',
  '3 · Nivel del suelo',
];

const LIMIT_LABELS = ['Norte', 'Sur', 'Este', 'Oeste'];

function buildMapStyle(mode: MapStyleMode, terrainExaggeration: number): maplibregl.StyleSpecification {
  const isSat = mode === 'satellite';
  const sources: maplibregl.StyleSpecification['sources'] = {
    basemap: {
      type: 'raster',
      tiles: [
        isSat
          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: isSat
        ? 'Imágenes © Esri, Maxar, Earthstar Geographics'
        : 'Mapa © Esri, OpenStreetMap contributors',
      maxzoom: 17,
    },
    terrainDem: {
      type: 'raster-dem',
      tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
      tileSize: 256,
      encoding: 'terrarium',
      maxzoom: 15,
    },
  };

  const layers: maplibregl.StyleSpecification['layers'] = [
    {
      id: 'basemap-layer',
      type: 'raster',
      source: 'basemap',
    },
  ];

  if (isSat) {
    sources.labels = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
    };
    layers.push({
      id: 'labels-layer',
      type: 'raster',
      source: 'labels',
      paint: { 'raster-opacity': 0.9 },
    });
  }

  const style: maplibregl.StyleSpecification = {
    version: 8,
    sources,
    layers,
  };

  if (terrainExaggeration > 0) {
    style.terrain = { source: 'terrainDem', exaggeration: terrainExaggeration };
  }

  return style;
}

/**
 * Compute radial screen-pixel offsets for pins sharing identical coordinates
 * so all 122 pins remain individually visible and clickable on MapLibre.
 */
function computePixelOffsets(entries: BaseAtlasEntry[]): Map<string, [number, number]> {
  const buckets = new Map<string, BaseAtlasEntry[]>();
  for (const e of entries) {
    const key = `${e.geo.lat.toFixed(3)},${e.geo.lon.toFixed(3)}`;
    const list = buckets.get(key) ?? [];
    list.push(e);
    buckets.set(key, list);
  }

  const offsets = new Map<string, [number, number]>();
  buckets.forEach((group) => {
    if (group.length === 1) {
      offsets.set(group[0].id, [0, 0]);
      return;
    }
    group.forEach((entry, idx) => {
      if (idx === 0) {
        offsets.set(entry.id, [0, 0]);
      } else {
        const angle = idx * 2.3999632297; // golden angle
        const radius = 14 * Math.sqrt(idx);
        offsets.set(entry.id, [Math.cos(angle) * radius, Math.sin(angle) * radius]);
      }
    });
  });

  return offsets;
}

export const DeveloperTimelineMapTab: React.FC<DeveloperTimelineMapTabProps> = ({
  stories,
  onOpenStoryPreview,
}) => {
  const [viewMode, setViewMode] = useState<MapViewMode>('atlas');
  const [atlasScope, setAtlasScope] = useState<'ecuador' | 'mundo'>('ecuador');
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<BaseAtlasKind | 'all'>('all');
  const [search, setSearch] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogSort, setCatalogSort] = useState<'book' | 'date' | 'alpha' | 'kind'>('book');
  const [catalogDir, setCatalogDir] = useState<'asc' | 'desc'>('asc');
  const [selectedId, setSelectedId] = useState<string>('u3-t-03');
  const [mapStyle, setMapStyle] = useState<MapStyleMode>('satellite');
  const [is3D, setIs3D] = useState(true);
  const [exaggeration, setExaggeration] = useState(1.8);
  const [activePreset, setActivePreset] = useState<CameraPreset>('ecuador');
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMap3DLoading, setIsMap3DLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [customMap3DUrl, setCustomMap3DUrl] = useState<string | null>(null);
  const [customMap3DName, setCustomMap3DName] = useState<string | null>(null);
  const [isServerSaved, setIsServerSaved] = useState(false);
  const [isSavingMap3D, setIsSavingMap3D] = useState(false);
  const [map3DUploadError, setMap3DUploadError] = useState<string | null>(null);
  const [map3DSaveNotice, setMap3DSaveNotice] = useState<string | null>(null);
  const [customImagesStore, setCustomImagesStore] = useState<CustomMap3DImageStore>(() =>
    loadCustomMap3DImages()
  );
  const [scene3DStore, setScene3DStore] = useState<AtlasScene3DStore>(() =>
    loadAtlasScene3DStore()
  );
  const [activeScene3DEntry, setActiveScene3DEntry] = useState<BaseAtlasEntry | null>(null);
  const [globalGalleryOpen, setGlobalGalleryOpen] = useState(false);
  const [catalogUploadingId, setCatalogUploadingId] = useState<string | null>(null);
  const [catalogUploadError, setCatalogUploadError] = useState<string | null>(null);
  const [catalogPreview, setCatalogPreview] = useState<{
    img: EntryCustomImageWithSource;
    entry: BaseAtlasEntry;
  } | null>(null);
  const [stagedCatalogUpload, setStagedCatalogUpload] = useState<{
    entry: BaseAtlasEntry;
    items: CustomMap3DImage[];
    warning: string | null;
  } | null>(null);

  const totalImagesCount = useMemo(
    () => getTotalCustomImagesCount(customImagesStore),
    [customImagesStore]
  );

  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const isFirstStyleEffectRef = useRef(true);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const secondaryMarkersRef = useRef<maplibregl.Marker[]>([]);
  const map3DFileInputRef = useRef<HTMLInputElement | null>(null);
  const catalogImageInputRef = useRef<HTMLInputElement | null>(null);
  const catalogUploadTargetRef = useRef<BaseAtlasEntry | null>(null);
  const map3DIframeRef = useRef<HTMLIFrameElement | null>(null);
  const map3DWrapperRef = useRef<HTMLDivElement | null>(null);
  const pendingFocusEntryRef = useRef<BaseAtlasEntry | null>(null);

  const map3DCloud = useTimelineMapCloudSync({
    onScenesHydrated: (merged) => setScene3DStore({ ...merged }),
    onMediaHydrated: (merged) => setCustomImagesStore({ ...merged }),
  });

  const handleSyncMap3DCloud = async () => {
    const res = await map3DCloud.pushAllLocal();
    if (customMap3DName && customMap3DUrl && isServerSaved) {
      await map3DCloud.syncMapMeta({
        id: 'active_map3d',
        sourceType: 'server-saved',
        mapName: customMap3DName,
        mapUrl: customMap3DUrl,
      });
    }
    setMap3DSaveNotice(
      `Sincronizado en Firestore: ${res.scenesSynced} escenas 3D, ${res.mediaSynced} refs de imagen.`
    );
  };

  const handleGenerateSceneFromImages = async (
    entry: BaseAtlasEntry,
    images: CustomMap3DImage[]
  ) => {
    const generated = await generateScene3DConfigFromImages(
      entry,
      images,
      scene3DStore[entry.id]
    );
    const result = saveAndVerifyAtlasScene3D(generated);
    setScene3DStore(result.store);
    setSelectedId(entry.id);
    setActiveScene3DEntry(entry);
    void map3DCloud.syncScene3D(result.savedConfig);
    if (!result.ok) {
      setCatalogUploadError(result.error ?? 'No se pudo confirmar el guardado de la escena 3D.');
    }
  };

  const handleOpenScene3D = (entry: BaseAtlasEntry) => {
    setSelectedId(entry.id);
    setActiveScene3DEntry(entry);
  };

  const stageFilesForEntry = async (target: BaseAtlasEntry, files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setCatalogUploadError(null);
    setCatalogUploadingId(target.id);
    try {
      const { items, truncated } = await prepareCustomImagesFromFiles(
        target,
        files,
        MAX_BATCH_UPLOAD_IMAGES
      );
      setSelectedId(target.id);
      setStagedCatalogUpload({
        entry: target,
        items,
        warning: truncated
          ? `El máximo es ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez; se cargaron las primeras ${items.length}.`
          : null,
      });
    } catch (err) {
      setCatalogUploadError(
        err instanceof Error ? err.message : 'No se pudo procesar la imagen seleccionada.'
      );
    } finally {
      setCatalogUploadingId(null);
      catalogUploadTargetRef.current = null;
    }
  };

  const handleCatalogRowUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    const target = catalogUploadTargetRef.current;
    if (!target || files.length === 0) return;
    await stageFilesForEntry(target, files);
  };

  const handleDeleteEntryImage = (img: EntryCustomImageWithSource) => {
    const nextStore = removeCustomImageByKey(img.storageKey, img.id);
    setCustomImagesStore(nextStore);
    syncImagesToMap3D();
    if (img.id.startsWith('builtin_')) {
      void map3DCloud.syncMapMeta({
        id: 'hidden_bundled_images',
        sourceType: 'config',
        hiddenBundledIds: Array.from(loadHiddenBundledIds()),
      });
    } else {
      void map3DCloud.removeMediaItem(img.id);
    }
    if (catalogPreview?.img.id === img.id && catalogPreview?.img.storageKey === img.storageKey) {
      setCatalogPreview(null);
    }
  };

  useEffect(() => {
    if (!catalogPreview) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setCatalogPreview(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [catalogPreview]);

  const syncImagesToMap3D = () => {
    try {
      map3DIframeRef.current?.contentWindow?.postMessage(
        { type: 'ECUADOR_3D_SYNC_IMAGES' },
        window.location.origin
      );
    } catch {
      // Ignore if iframe is not ready yet.
    }
  };

  useEffect(() => {
    const refreshImages = () => {
      setCustomImagesStore(loadCustomMap3DImages());
      syncImagesToMap3D();
    };
    return subscribeMap3DImagesUpdates(refreshImages);
  }, []);

  const focusEntryInMap3D = (entry: BaseAtlasEntry) => {
    syncImagesToMap3D();
    if (viewMode !== 'mapa3d') {
      pendingFocusEntryRef.current = entry;
      setIsMap3DLoading(true);
      setViewMode('mapa3d');
      return;
    }
    try {
      map3DIframeRef.current?.contentWindow?.postMessage(
        {
          type: 'ECUADOR_3D_FOCUS_ENTRY',
          kind: entry.kind,
          entryId: entry.id,
          siteId: entry.kind === 'principal' ? entry.id.replace(/^lp-/, '') : undefined,
        },
        window.location.origin
      );
    } catch {
      // Ignore if iframe is not ready yet.
    }
    map3DWrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const uploadHtmlToServer = async (
    name: string,
    body: Blob | string
  ): Promise<{ ok: true; name: string; url: string } | { ok: false; error: string }> => {
    try {
      const response = await fetch('/api/map3d-saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'text/html',
          'X-Requested-With': 'fetch',
          'X-Map-Filename': encodeURIComponent(name),
        },
        body,
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        name?: string;
        url?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok || !data.url || !data.name) {
        return { ok: false, error: data?.error || 'No se pudo guardar el HTML en el servidor.' };
      }
      return { ok: true, name: data.name, url: data.url };
    } catch {
      return { ok: false, error: 'No hubo conexión con el servidor para guardar el HTML.' };
    }
  };

  useEffect(() => {
    let active = true;

    const hydrateSavedMap3D = async () => {
      // 1. Check if a newer/unsynced HTML is still stored locally in IndexedDB and auto-save it to the server.
      let localStored: { name: string; content: string } | null = null;
      try {
        localStored = await loadCustomMap3D();
      } catch {
        localStored = null;
      }

      if (!active) return;

      if (localStored) {
        setIsSavingMap3D(true);
        setMap3DUploadError(null);
        const uploaded = await uploadHtmlToServer(localStored.name, localStored.content);
        if (!active) return;
        setIsSavingMap3D(false);

        if (uploaded.ok) {
          setCustomMap3DUrl((prev) => {
            if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
            return uploaded.url;
          });
          setCustomMap3DName(uploaded.name);
          setIsServerSaved(true);
          setMap3DSaveNotice(`Guardado en el servidor: ${uploaded.name}`);
          notifyMap3DUpdated();
          clearCustomMap3D().catch(() => {
            // Ignore cleanup errors.
          });
          return;
        }

        const blob = new Blob([localStored.content], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        setCustomMap3DUrl((prev) => {
          if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
          return url;
        });
        setCustomMap3DName(localStored.name);
        setIsServerSaved(false);
        setMap3DUploadError(uploaded.error);
        return;
      }

      // 2. Otherwise load the definitive HTML already saved on the server.
      try {
        const res = await fetch('/api/map3d-saved', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          saved?: boolean;
          name?: string | null;
          url?: string | null;
        };
        if (!active || !data.saved || !data.url || !data.name) return;
        setCustomMap3DUrl((prev) => {
          if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
          return data.url ?? null;
        });
        setCustomMap3DName(data.name);
        setIsServerSaved(true);
      } catch {
        // Fall back silently to the built-in HTML.
      }
    };

    hydrateSavedMap3D();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (customMap3DUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(customMap3DUrl);
      }
    };
  }, [customMap3DUrl]);

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  const storyMetaMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of BASE_ATLAS_STORIES) {
      map[s.id] = s.title;
    }
    return map;
  }, []);

  const sortedEntries = useMemo(
    () =>
      [...BASE_ATLAS_ENTRIES].sort(
        (a, b) => a.geo.sortYear - b.geo.sortYear || a.name.localeCompare(b.name)
      ),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedEntries.filter((entry) => {
      const units = entry.units && entry.units.length > 0 ? entry.units : [entry.unitId];
      if (unitFilter !== 'all' && !units.includes(unitFilter)) return false;
      if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
      if (!q) return true;
      const storyTitle = storyMetaMap[entry.storyId] ?? '';
      return [
        entry.name,
        entry.location,
        entry.period,
        entry.summary,
        entry.sceneId,
        entry.geo.regionLabel,
        storyTitle,
        BASE_ATLAS_KIND_LABELS[entry.kind],
        entry.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sortedEntries, unitFilter, kindFilter, search, storyMetaMap]);

  const catalogEntries = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    const base = q
      ? filtered.filter((entry) => {
          const storyTitle = storyMetaMap[entry.storyId] ?? '';
          return [
            entry.name,
            entry.location,
            entry.period,
            entry.summary,
            entry.sceneId,
            entry.geo.regionLabel,
            storyTitle,
            getAtlasEntryUxLabel(entry),
            BASE_ATLAS_KIND_LABELS[entry.kind],
            entry.tags.join(' '),
          ]
            .join(' ')
            .toLowerCase()
            .includes(q);
        })
      : filtered;

    const dir = catalogDir === 'asc' ? 1 : -1;
    const sorted = [...base].sort((a, b) => {
      if (catalogSort === 'date') return compareAtlasByDate(a, b) * dir;
      if (catalogSort === 'alpha') return a.name.localeCompare(b.name, 'es') * dir;
      if (catalogSort === 'kind') {
        const diff = TL_KIND_ORDER.indexOf(a.kind) - TL_KIND_ORDER.indexOf(b.kind);
        return (diff !== 0 ? diff : a.name.localeCompare(b.name, 'es')) * dir;
      }
      return compareAtlasByBook(a, b) * dir;
    });
    return sorted;
  }, [filtered, catalogSearch, catalogSort, catalogDir, storyMetaMap]);

  const handleCatalogSortClick = (next: 'book' | 'date' | 'alpha' | 'kind') => {
    if (catalogSort === next) {
      setCatalogDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setCatalogSort(next);
      setCatalogDir('asc');
    }
  };

  const activeEntry = useMemo(
    () =>
      filtered.find((e) => e.id === selectedId) ??
      filtered[0] ??
      null,
    [filtered, selectedId]
  );

  const activeStory = activeEntry
    ? stories.find((s) => s.id === activeEntry.storyId) ?? null
    : null;

  useEffect(() => {
    if (activeEntry && activeEntry.id !== selectedId) {
      setSelectedId(activeEntry.id);
    }
  }, [activeEntry, selectedId]);

  const ecCount = useMemo(
    () => filtered.filter((e) => e.geo.scope === 'ecuador').length,
    [filtered]
  );
  const mundoCount = filtered.length - ecCount;

  const kpiStats = useMemo(
    () => ({
      cultures: BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'cultura' || e.kind === 'pueblo').length,
      places: BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'lugar' || e.kind === 'area-protegida').length,
      milestones: BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'hito').length,
      principals: BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'principal').length,
    }),
    []
  );

  // Initialize MapLibre 3D instance only when 'satellite' mode is active
  useEffect(() => {
    if (viewMode !== 'satellite' || !mapContainerRef.current) return;
    isFirstStyleEffectRef.current = true;
    let map: maplibregl.Map | null = null;
    try {
      const preset = activeEntry
        ? {
            center: [activeEntry.geo.lon, activeEntry.geo.lat] as [number, number],
            zoom: activeEntry.geo.isGalapagos || activeEntry.isGalapagos
              ? 8.5
              : activeEntry.geo.scope === 'ecuador'
              ? 7.8
              : 4.8,
            pitch: is3D ? 50 : 0,
            bearing: is3D ? -8 : 0,
          }
        : CAMERA_PRESETS.ecuador;
      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: buildMapStyle(mapStyle, is3D ? exaggeration : 0),
        center: preset.center,
        zoom: preset.zoom,
        pitch: preset.pitch,
        bearing: preset.bearing,
        maxPitch: 78,
        attributionControl: { compact: true },
      });
      map.addControl(
        new maplibregl.NavigationControl({ visualizePitch: true }),
        'top-right'
      );
      map.addControl(
        new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }),
        'bottom-left'
      );
      mapInstanceRef.current = map;
      setMapError(null);
    } catch {
      setMapError('El navegador no pudo iniciar el renderizado WebGL 3D del mapa.');
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      secondaryMarkersRef.current.forEach((m) => m.remove());
      secondaryMarkersRef.current = [];
      map?.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'satellite') return;
    if (isFirstStyleEffectRef.current) {
      isFirstStyleEffectRef.current = false;
      return;
    }
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setStyle(buildMapStyle(mapStyle, is3D ? exaggeration : 0));
  }, [viewMode, mapStyle, is3D, exaggeration]);

  useEffect(() => {
    if (viewMode !== 'satellite') return;
    const map = mapInstanceRef.current;
    if (!map) return;
    map.easeTo({
      pitch: is3D ? 52 : 0,
      bearing: is3D ? map.getBearing() || -8 : 0,
      duration: 600,
    });
  }, [viewMode, is3D]);

  // Sync all filtered markers with pixel offsets for overlapping sites
  useEffect(() => {
    if (viewMode !== 'satellite') return;
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();
    secondaryMarkersRef.current.forEach((m) => m.remove());
    secondaryMarkersRef.current = [];

    const pixelOffsets = computePixelOffsets(filtered);

    for (const entry of filtered) {
      const color = BASE_ATLAS_KIND_COLORS[entry.kind].hex;
      const isSelected = activeEntry?.id === entry.id;
      const offset = pixelOffsets.get(entry.id) ?? [0, 0];

      const entryPhotos = getEntryCustomImagesWithSource(customImagesStore, entry);
      const hasPhotos = entryPhotos.length > 0;

      const el = document.createElement('button');
      el.type = 'button';
      el.title = `${entry.name} · ${entry.geo.regionLabel}${hasPhotos ? ` (${entryPhotos.length} foto${entryPhotos.length === 1 ? '' : 's'})` : ''}`;
      el.setAttribute('aria-label', `${entry.name} (${entry.location})`);
      el.style.width = isSelected ? '22px' : hasPhotos ? '17px' : '15px';
      el.style.height = isSelected ? '22px' : hasPhotos ? '17px' : '15px';
      el.style.borderRadius = '9999px';
      el.style.backgroundColor = color;
      el.style.border = isSelected
        ? '3px solid #ffffff'
        : hasPhotos
        ? '2.5px solid #FDE68A'
        : '2px solid #ffffff';
      el.style.boxShadow = isSelected
        ? `0 0 0 5px ${color}55, 0 4px 14px rgba(0,0,0,0.45)`
        : hasPhotos
        ? `0 0 0 3px rgba(180,83,9,0.55), 0 2px 8px rgba(0,0,0,0.45)`
        : '0 2px 6px rgba(0,0,0,0.45)';
      el.style.cursor = 'pointer';
      el.style.zIndex = isSelected ? '10' : hasPhotos ? '3' : '1';

      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setSelectedId(entry.id);
        map.flyTo({
          center: [entry.geo.lon, entry.geo.lat],
          zoom: Math.max(map.getZoom(), entry.geo.scope === 'ecuador' ? 9.0 : 5.8),
          pitch: is3D ? 56 : 0,
          duration: 1000,
          essential: true,
        });
      });

      const popupContent = document.createElement('div');
      popupContent.style.fontFamily = 'system-ui,sans-serif';
      popupContent.style.maxWidth = '230px';
      popupContent.style.lineHeight = '1.3';

      if (hasPhotos) {
        const thumbWrap = document.createElement('div');
        thumbWrap.style.position = 'relative';
        thumbWrap.style.marginBottom = '6px';
        thumbWrap.style.borderRadius = '8px';
        thumbWrap.style.overflow = 'hidden';
        thumbWrap.style.border = '1px solid #E7E5E4';

        const imgEl = document.createElement('img');
        imgEl.src = entryPhotos[0].src;
        imgEl.alt = entryPhotos[0].caption || entry.name;
        imgEl.style.width = '100%';
        imgEl.style.height = '108px';
        imgEl.style.objectFit = 'cover';
        imgEl.style.display = 'block';
        thumbWrap.appendChild(imgEl);

        if (entryPhotos.length > 1) {
          const countEl = document.createElement('span');
          countEl.textContent = `+${entryPhotos.length - 1}`;
          countEl.style.position = 'absolute';
          countEl.style.right = '6px';
          countEl.style.bottom = '6px';
          countEl.style.background = 'rgba(28,25,23,0.82)';
          countEl.style.color = '#fff';
          countEl.style.fontSize = '10px';
          countEl.style.fontWeight = '700';
          countEl.style.padding = '2px 6px';
          countEl.style.borderRadius = '6px';
          thumbWrap.appendChild(countEl);
        }
        popupContent.appendChild(thumbWrap);
      }

      const kindEl = document.createElement('div');
      kindEl.style.fontSize = '10px';
      kindEl.style.fontWeight = '700';
      kindEl.style.color = color;
      kindEl.style.textTransform = 'uppercase';
      kindEl.textContent = BASE_ATLAS_KIND_LABELS[entry.kind];

      const nameEl = document.createElement('div');
      nameEl.style.fontSize = '12px';
      nameEl.style.fontWeight = '700';
      nameEl.style.color = '#1C1917';
      nameEl.style.marginTop = '2px';
      nameEl.textContent = entry.name;

      const metaEl = document.createElement('div');
      metaEl.style.fontSize = '11px';
      metaEl.style.color = '#57534E';
      metaEl.style.marginTop = '2px';
      metaEl.textContent = `${entry.geo.regionLabel} · ${entry.period}`;

      popupContent.append(kindEl, nameEl, metaEl);
      const popup = new maplibregl.Popup({ offset: 14, closeButton: false }).setDOMContent(
        popupContent
      );

      el.addEventListener('mouseenter', () => {
        popup.setLngLat([entry.geo.lon, entry.geo.lat]).addTo(map);
      });
      el.addEventListener('mouseleave', () => popup.remove());

      const marker = new maplibregl.Marker({ element: el, offset })
        .setLngLat([entry.geo.lon, entry.geo.lat])
        .addTo(map);

      markersRef.current.set(entry.id, marker);
    }

    // Add secondary markers when the active entry references multiple sites
    if (activeEntry) {
      const secondary = SECONDARY_SITE_PINS[activeEntry.id] ?? [];
      for (const s of secondary) {
        const ring = document.createElement('div');
        ring.title = `Sitio relacionado: ${s.label}`;
        ring.style.width = '14px';
        ring.style.height = '14px';
        ring.style.borderRadius = '9999px';
        ring.style.backgroundColor = '#ffffff';
        ring.style.border = '3px solid #0369A1';
        ring.style.boxShadow = '0 2px 6px rgba(0,0,0,0.35)';
        const secMarker = new maplibregl.Marker({ element: ring })
          .setLngLat([s.lon, s.lat])
          .addTo(map);
        secondaryMarkersRef.current.push(secMarker);
      }
    }
  }, [viewMode, filtered, activeEntry, is3D, customImagesStore]);

  const handleFlyToPreset = (presetKey: CameraPreset) => {
    setActivePreset(presetKey);
    const p = CAMERA_PRESETS[presetKey];
    mapInstanceRef.current?.flyTo({
      center: p.center,
      zoom: p.zoom,
      pitch: is3D ? p.pitch : 0,
      bearing: is3D ? p.bearing : 0,
      duration: 1100,
    });
  };

  const handleSelectEntry = (entry: BaseAtlasEntry, scrollToMap = false) => {
    setSelectedId(entry.id);
    if (viewMode === 'atlas') {
      setAtlasScope(entry.geo.scope);
    } else if (viewMode === 'satellite') {
      const map = mapInstanceRef.current;
      if (map) {
        map.flyTo({
          center: [entry.geo.lon, entry.geo.lat],
          zoom: entry.geo.isGalapagos || entry.isGalapagos
            ? 9.1
            : entry.geo.scope === 'ecuador'
            ? 9.2
            : 5.5,
          pitch: is3D ? 56 : 0,
          bearing: is3D ? -10 : 0,
          duration: 1100,
        });
      }
    }
    if (scrollToMap) {
      mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleOpenInSatellite = (entry: BaseAtlasEntry) => {
    setSelectedId(entry.id);
    setViewMode('satellite');
    window.setTimeout(() => {
      mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleDownloadBaseHtml = () => {
    const a = document.createElement('a');
    a.href = BASE_ATLAS_HTML_URL;
    a.download = 'culturas-lugares-linea-tiempo-mapa_base.html';
    a.click();
  };

  const handleDownload3DMap = () => {
    const a = document.createElement('a');
    a.href = customMap3DUrl ?? INTERACTIVE_3D_MAP_URL;
    a.download = customMap3DName ?? 'historia-ecuador-3d.html';
    a.click();
  };

  const handleUpload3DMap = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const isHtml =
      file.name.toLowerCase().endsWith('.html') ||
      file.name.toLowerCase().endsWith('.htm') ||
      file.type === 'text/html';

    if (!isHtml) {
      setMap3DUploadError('Selecciona un archivo .html o .htm válido.');
      return;
    }

    setMap3DUploadError(null);
    setMap3DSaveNotice(null);
    setIsSavingMap3D(true);
    setIsMap3DLoading(true);

    const uploaded = await uploadHtmlToServer(file.name, file);
    setIsSavingMap3D(false);

    if (uploaded.ok) {
      setCustomMap3DUrl((prev) => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
        return uploaded.url;
      });
      setCustomMap3DName(uploaded.name);
      setIsServerSaved(true);
      setMap3DSaveNotice(`Guardado permanentemente en el servidor: ${uploaded.name}`);
      void map3DCloud.syncMapMeta({
        id: 'active_map3d',
        sourceType: 'server-saved',
        mapName: uploaded.name,
        mapUrl: uploaded.url,
        sizeBytes: file.size,
      });
      notifyMap3DUpdated();
      clearCustomMap3D().catch(() => {
        // Ignore cleanup errors.
      });
      return;
    }

    const htmlBlob = new Blob([file], { type: 'text/html;charset=utf-8' });
    const nextUrl = URL.createObjectURL(htmlBlob);
    setCustomMap3DUrl((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setCustomMap3DName(file.name);
    setIsServerSaved(false);
    setMap3DUploadError(`${uploaded.error} Se mantuvo cargado temporalmente en este navegador.`);

    try {
      await saveCustomMap3D(file.name, file);
    } catch {
      // Ignore IndexedDB error if fallback fails.
    }
    notifyMap3DUpdated();
  };

  const handleReset3DMap = async () => {
    setMap3DUploadError(null);
    setMap3DSaveNotice(null);
    setIsMap3DLoading(true);
    setCustomMap3DUrl((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
    setCustomMap3DName(null);
    setIsServerSaved(false);
    clearCustomMap3D().catch(() => {
      // Ignore cleanup errors.
    });
    try {
      await fetch('/api/map3d-saved', {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'fetch' },
      });
    } catch {
      // Ignore network errors while reverting UI.
    }
    void map3DCloud.syncMapMeta({
      id: 'active_map3d',
      sourceType: 'builtin',
      mapName: 'historia-ecuador-3d.html',
      mapUrl: INTERACTIVE_3D_MAP_URL,
    });
    notifyMap3DUpdated();
  };

  const renderModeSwitcher = (dark = false) => (
    <div
      className={`inline-flex flex-wrap p-0.5 rounded-xl border ${
        dark ? 'bg-slate-800/90 border-slate-700' : 'bg-[#EFECE6] border-stone-200'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          setIsMap3DLoading(true);
          setViewMode('mapa3d');
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer transition-colors ${
          viewMode === 'mapa3d'
            ? 'bg-amber-700 text-white shadow-sm'
            : dark
            ? 'text-slate-300 hover:text-white'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <Mountain className="w-3.5 h-3.5" />
        <span>Mapa 3D</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setIsExpanded(false);
          setViewMode('satellite');
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer transition-colors ${
          viewMode === 'satellite'
            ? 'bg-amber-700 text-white shadow-sm'
            : dark
            ? 'text-slate-300 hover:text-white'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <Globe2 className="w-3.5 h-3.5" />
        <span>Satélite real 3D</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setIsExpanded(false);
          setViewMode('atlas');
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer transition-colors ${
          viewMode === 'atlas'
            ? 'bg-amber-700 text-white shadow-sm'
            : dark
            ? 'text-slate-300 hover:text-white'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <MapIcon className="w-3.5 h-3.5" />
        <span>Atlas y línea de tiempo</span>
      </button>
    </div>
  );

  if (viewMode === 'mapa3d') {
    return (
      <div className={isExpanded ? '' : 'space-y-5'}>
      <div
        ref={map3DWrapperRef}
        className={
          isExpanded
            ? 'fixed inset-0 z-50 bg-[#0b1622] flex flex-col'
            : 'bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col'
        }
      >
        <div
          className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b ${
            isExpanded
              ? 'bg-[#0f1c2b] border-slate-700/80 text-slate-100'
              : 'bg-[#FAF9F6] border-stone-200 text-stone-900'
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {renderModeSwitcher(isExpanded)}
            <span
              className={`text-xs hidden lg:inline ${
                isExpanded ? 'text-slate-300' : 'text-stone-600'
              }`}
            >
              {isSavingMap3D
                ? 'Guardando HTML en el servidor…'
                : customMap3DName
                ? isServerSaved
                  ? `Guardado en el servidor: ${customMap3DName}`
                  : `Guardado temporalmente en este navegador: ${customMap3DName}`
                : 'Historia del Ecuador en 3D · 122 registros (97 Atlas + 25 Lugares principales)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {map3DCloud.canWrite && (
              <button
                type="button"
                disabled={map3DCloud.isSyncing}
                onClick={() => void handleSyncMap3DCloud()}
                title="Sincronizar escenas 3D, metadatos y referencias con Firestore (map3dScenes, timelineMapMeta, map3dMedia)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border cursor-pointer transition-colors disabled:opacity-60 ${
                  isExpanded
                    ? 'border-emerald-500/60 bg-emerald-900/50 text-emerald-100 hover:bg-emerald-800/70'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                {map3DCloud.isSyncing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span>Nube 3D ({map3DCloud.scenesCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setGlobalGalleryOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border cursor-pointer transition-colors ${
                isExpanded
                  ? 'border-amber-500/60 bg-amber-900/50 text-amber-100 hover:bg-amber-800/70'
                  : 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 hover:border-amber-500'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Galería ({totalImagesCount})</span>
            </button>
            <input
              ref={map3DFileInputRef}
              type="file"
              accept=".html,.htm,text/html"
              onChange={handleUpload3DMap}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => map3DFileInputRef.current?.click()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border cursor-pointer transition-colors ${
                isExpanded
                  ? 'border-sky-500/60 bg-sky-900/50 text-sky-100 hover:bg-sky-800/70'
                  : 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 hover:border-sky-500'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Subir HTML</span>
            </button>
            {customMap3DUrl && (
              <button
                type="button"
                onClick={handleReset3DMap}
                title="Volver a la versión integrada del mapa 3D"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border cursor-pointer transition-colors ${
                  isExpanded
                    ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-amber-900'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar base</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDownload3DMap}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border cursor-pointer transition-colors ${
                isExpanded
                  ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-amber-900'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Descargar HTML</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer transition-colors"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Salir</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Pantalla completa</span>
                </>
              )}
            </button>
          </div>
        </div>

        {map3DUploadError && (
          <div className="px-4 py-2 text-xs font-medium text-red-800 bg-red-50 border-b border-red-200">
            {map3DUploadError}
          </div>
        )}

        {map3DSaveNotice && !map3DUploadError && (
          <div className="px-4 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border-b border-emerald-200">
            {map3DSaveNotice}
          </div>
        )}

        <div
          className={`relative w-full bg-[#0b1b2b] ${
            isExpanded ? 'flex-1 min-h-0' : 'h-[calc(100vh-185px)] min-h-[640px]'
          }`}
        >
          {isMap3DLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0b1b2b] text-amber-100">
              <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
              <div className="text-sm font-semibold">
                {customMap3DName
                  ? `Cargando ${customMap3DName}…`
                  : 'Cargando mapa 3D del Ecuador…'}
              </div>
              <div className="text-xs text-slate-300">
                Preparando relieve, corrientes, 25 escenas 3D e imágenes
              </div>
            </div>
          )}
          <iframe
            ref={map3DIframeRef}
            key={customMap3DUrl ?? 'base-3d-map'}
            src={customMap3DUrl ?? `${INTERACTIVE_3D_MAP_URL}?v=12-atlas123`}
            title={customMap3DName ?? 'Historia del Ecuador en 3D — Relieve, Culturas y Arqueoastronomía'}
            onLoad={() => {
              setIsMap3DLoading(false);
              syncImagesToMap3D();
              const pending = pendingFocusEntryRef.current;
              if (pending) {
                pendingFocusEntryRef.current = null;
                window.setTimeout(() => {
                  try {
                    map3DIframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'ECUADOR_3D_FOCUS_ENTRY',
                        kind: pending.kind,
                        entryId: pending.id,
                        siteId:
                          pending.kind === 'principal'
                            ? pending.id.replace(/^lp-/, '')
                            : undefined,
                      },
                      window.location.origin
                    );
                  } catch {
                    // Ignore if iframe is not ready yet.
                  }
                }, 250);
              }
            }}
            allow="fullscreen"
            className="w-full h-full border-0 block"
          />
        </div>
      </div>

      {!isExpanded && (
        <Atlas122Card
          stories={stories}
          onOpenStoryPreview={onOpenStoryPreview}
          onOpenInSatellite={handleOpenInSatellite}
          onImagesSynced={() => {
            setCustomImagesStore(loadCustomMap3DImages());
            syncImagesToMap3D();
          }}
          onFocusInMap3D={focusEntryInMap3D}
          scene3DStore={scene3DStore}
          onOpenScene3D={handleOpenScene3D}
          onGenerateSceneFromImages={handleGenerateSceneFromImages}
          onOpenGlobalGallery={() => setGlobalGalleryOpen(true)}
        />
      )}

      {globalGalleryOpen && (
        <GlobalAtlasImagesGalleryModal
          store={customImagesStore}
          selectedEntry={activeEntry}
          onStoreChange={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onSelectEntry={(entry) => {
            setSelectedId(entry.id);
            focusEntryInMap3D(entry);
          }}
          onFocusInMap3D={focusEntryInMap3D}
          onOpenScene3D={handleOpenScene3D}
          onGenerateSceneFromImages={(entry) => {
            const imgs = getEntryCustomImagesWithSource(customImagesStore, entry);
            handleGenerateSceneFromImages(entry, imgs);
          }}
          onTriggerUploadForEntry={(entry, files) => {
            stageFilesForEntry(entry, files);
          }}
          onClose={() => setGlobalGalleryOpen(false)}
        />
      )}

      {stagedCatalogUpload && (
        <StagedImagesUploadModal
          entry={stagedCatalogUpload.entry}
          initialItems={stagedCatalogUpload.items}
          initialWarning={stagedCatalogUpload.warning}
          onSaved={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onClose={() => setStagedCatalogUpload(null)}
        />
      )}

      {activeScene3DEntry && (
        <AtlasEntryScene3DModal
          key={activeScene3DEntry.id}
          entry={activeScene3DEntry}
          initialConfig={scene3DStore[activeScene3DEntry.id]}
          customImagesStore={customImagesStore}
          onImagesChange={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onSaved={(savedConfig) => {
            setScene3DStore((prev) => ({
              ...prev,
              [savedConfig.entryId]: savedConfig,
            }));
            void map3DCloud.syncScene3D(savedConfig);
          }}
          onClose={() => setActiveScene3DEntry(null)}
        />
      )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header + Mode Switch */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Unidades 3, 4, 5 y 6 · Documento base actualizado · {BASE_ATLAS_GENERATED_AT}
            </div>
            <h3 className="text-xl font-bold text-stone-900 leading-tight">
              Atlas, culturas, lugares, línea de tiempo y mapa
            </h3>
            <p className="text-xs text-stone-600 max-w-3xl">
              Todos los {BASE_ATLAS_ENTRIES.length} registros con sus 8 épocas, ubicaciones verificadas en Ecuador,
              Galápagos, Andes y mundo, fichas de escena y área geográfica aproximada.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {map3DCloud.canWrite && (
              <button
                type="button"
                disabled={map3DCloud.isSyncing}
                onClick={() => void handleSyncMap3DCloud()}
                title="Sincronizar escenas 3D, metadatos y referencias con Firestore (map3dScenes, timelineMapMeta, map3dMedia)"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 cursor-pointer disabled:opacity-60"
              >
                {map3DCloud.isSyncing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span>Nube 3D ({map3DCloud.scenesCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setGlobalGalleryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Galería ({totalImagesCount})</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-amber-900 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              type="button"
              onClick={
                viewMode === 'atlas'
                  ? handleDownloadBaseHtml
                  : () => downloadAtlasStandaloneHtml(stories)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer whitespace-nowrap"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Descargar HTML</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 print:hidden">
          {renderModeSwitcher(false)}
          <span className="text-xs font-mono font-semibold text-stone-600 bg-[#F3F1EC] px-3 py-1.5 rounded-xl border border-stone-200">
            {filtered.length} / {BASE_ATLAS_ENTRIES.length} ubicaciones activas
          </span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: 'Mostrando / Total',
            value: `${filtered.length} / ${BASE_ATLAS_ENTRIES.length}`,
            note: 'Unidades 3, 4, 5 y 6',
          },
          {
            label: 'Culturas y pueblos',
            value: String(kpiStats.cultures),
            note: 'Precolombinas y actuales',
          },
          {
            label: 'Lugares y áreas',
            value: String(kpiStats.places),
            note: 'Sitios, ríos y reservas',
          },
          {
            label: 'Hitos históricos',
            value: String(kpiStats.milestones),
            note: 'Hechos, leyes y procesos',
          },
          {
            label: 'Lugares principales',
            value: String(kpiStats.principals),
            note: 'Con escenas y área',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-stone-200 rounded-2xl px-4 py-3.5"
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
              {kpi.label}
            </div>
            <div className="text-2xl font-extrabold text-stone-900 mt-1">{kpi.value}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">{kpi.note}</div>
          </div>
        ))}
      </div>

      {/* Search + Unit Pills + Kind Chips */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar (ej. Valdivia, Real Alto, Ingapirca, Yasuní, Cajas, Chota, Atahualpa)..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
            />
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            {(['all', 'u3', 'u4', 'u5', 'u6'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  unitFilter === u
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {u === 'all' ? 'Todas' : `Unidad ${u.slice(1)}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => setKindFilter('all')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
              kindFilter === 'all'
                ? 'bg-stone-900 border-stone-900 text-white'
                : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
            }`}
          >
            Todos los tipos
          </button>
          {KIND_ORDER.map((kind) => {
            const Icon = KIND_ICONS[kind];
            const active = kindFilter === kind;
            const kc = BASE_ATLAS_KIND_COLORS[kind];
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? kc.chip
                    : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: kc.hex }}
                />
                <Icon className="w-3 h-3" />
                <span>{BASE_ATLAS_KIND_LABELS[kind]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: VISUAL TIMELINE BY ERA (dark-indigo interactive design) */}
      {viewMode === 'atlas' && (
        <VisualTimelineByEra
          entries={filtered}
          activeEntry={activeEntry}
          kindFilter={kindFilter}
          onKindFilterChange={setKindFilter}
          onResetFiltersForAll={() => {
            setUnitFilter('all');
            setKindFilter('all');
            setSearch('');
          }}
          onSelectEntry={(item, scrollToMap) => handleSelectEntry(item, scrollToMap)}
          customImagesStore={customImagesStore}
        />
      )}

      {/* SECTION 2: INTERACTIVE MAP + FICHA INSPECTOR */}
      <div ref={mapSectionRef} className="grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl overflow-hidden">
          {viewMode === 'atlas' ? (
            <>
              <div className="px-4 py-3 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-stone-900">
                  {atlasScope === 'ecuador'
                    ? `Mapa interactivo del Ecuador y Galápagos (${ecCount} puntos)`
                    : `Mapa de Sudamérica y contexto mundial (${mundoCount} puntos)`}
                </div>
                <div className="inline-flex p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setAtlasScope('ecuador')}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      atlasScope === 'ecuador'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Ecuador ({ecCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAtlasScope('mundo')}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      atlasScope === 'mundo'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Andes y mundo ({mundoCount})
                  </button>
                </div>
              </div>

              <TimelineAtlasSvgMap
                scope={atlasScope}
                entries={filtered}
                activeEntry={activeEntry}
                onSelectEntry={(entry) => handleSelectEntry(entry, false)}
              />

              <div className="px-4 py-2 bg-[#FAF9F6] border-t border-stone-200 text-[11px] text-stone-500 flex flex-wrap justify-between gap-2">
                <span>
                  Todos los pines superpuestos se separan en espiral sin salirse del recuadro; pasa
                  el cursor o haz clic para inspeccionar.
                </span>
                <span className="font-mono">
                  {ecCount} Ecuador/Galápagos · {mundoCount} Andes y mundo
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-stone-900">
                  Satélite real 3D · {filtered.length} pines WGS84
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex flex-wrap gap-1 p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
                    {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleFlyToPreset(key)}
                        className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                          activePreset === key
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        <span>{CAMERA_PRESETS[key].label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setMapStyle('satellite')}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        mapStyle === 'satellite'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>Satélite</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapStyle('topo')}
                      className={`px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        mapStyle === 'topo'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      Topo
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIs3D((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                      is3D
                        ? 'bg-stone-900 border-stone-900 text-white'
                        : 'bg-white border-stone-200 text-stone-700'
                    }`}
                  >
                    <span>{is3D ? '3D' : '2D'}</span>
                  </button>

                  {is3D && (
                    <label className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-stone-600">
                      <span>{exaggeration.toFixed(1)}×</span>
                      <input
                        type="range"
                        min={0.8}
                        max={3.0}
                        step={0.2}
                        value={exaggeration}
                        onChange={(e) => setExaggeration(Number(e.target.value))}
                        className="w-14"
                      />
                    </label>
                  )}
                </div>
              </div>

              {mapError ? (
                <div className="p-8 text-center text-xs text-red-700 bg-red-50">{mapError}</div>
              ) : (
                <div ref={mapContainerRef} className="w-full h-[560px] relative" />
              )}

              <div className="px-4 py-2 bg-[#FAF9F6] border-t border-stone-200 text-[11px] text-stone-500 flex flex-wrap justify-between gap-2">
                <span>
                  Arrastra para mover · Clic derecho o Ctrl + arrastrar para inclinar en 3D · Pines
                  coincidentes separados en espiral
                </span>
                <span className="font-mono">Satélite real WGS84 · Relieve DEM</span>
              </div>
            </>
          )}
        </div>

        {/* Selected Entry Ficha Inspector */}
        <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-5 space-y-3.5 lg:sticky lg:top-4">
          {activeEntry ? (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-md border ${
                      BASE_ATLAS_KIND_COLORS[activeEntry.kind].chip
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: BASE_ATLAS_KIND_COLORS[activeEntry.kind].hex }}
                    />
                    <span>{BASE_ATLAS_KIND_LABELS[activeEntry.kind]}</span>
                  </span>
                  <span className="text-[11px] font-mono text-stone-500">
                    {activeEntry.unitId.toUpperCase()} · {activeEntry.sceneId}
                  </span>
                </div>

                <h4 className="text-lg font-bold text-stone-900 leading-snug">
                  {activeEntry.name}
                </h4>
              </div>

              <div className="space-y-1.5 text-xs text-stone-700 bg-[#FAF9F6] border border-stone-200 rounded-xl p-3">
                <div>
                  <span className="font-semibold text-stone-900">Ubicación: </span>
                  <span>{activeEntry.location}</span>
                </div>
                <div>
                  <span className="font-semibold text-stone-900">Época / Año: </span>
                  <span>{activeEntry.period}</span>
                </div>
                <div>
                  <span className="font-semibold text-stone-900">Región: </span>
                  <span>{activeEntry.geo.regionLabel}</span>
                </div>
                {(storyMetaMap[activeEntry.storyId] || activeStory) && (
                  <div>
                    <span className="font-semibold text-stone-900">Capítulo: </span>
                    <span>{activeStory?.title ?? storyMetaMap[activeEntry.storyId]}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">{activeEntry.summary}</p>

              {/* Full Ficha from attached HTML */}
              {activeEntry.ficha && (
                <div className="space-y-2 text-[11.5px] leading-snug text-stone-700 bg-[#FAF9F6] border border-stone-200 rounded-xl p-3 max-h-[340px] overflow-y-auto">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Sitio de referencia
                  </div>
                  <div>
                    <strong className="text-stone-900">Lugar:</strong> {activeEntry.ficha[0]}
                  </div>
                  <div>
                    <strong className="text-stone-900">Provincia o departamento:</strong>{' '}
                    {activeEntry.ficha[1]}
                  </div>
                  <div>
                    <strong className="text-stone-900">Capital:</strong> {activeEntry.ficha[2]}
                  </div>
                  <div>
                    <strong className="text-stone-900">Coordenadas:</strong>{' '}
                    <span className="font-mono text-[11px]">
                      {activeEntry.ficha[3]}, {activeEntry.ficha[4]}
                    </span>{' '}
                    ({activeEntry.ficha[5]})
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${activeEntry.ficha[3]},${activeEntry.ficha[4]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                  >
                    <span>Ver en Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {activeEntry.ficha[6]?.length > 0 && (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 pt-2">
                        Escenas
                      </div>
                      {activeEntry.ficha[6].map((txt, idx) => (
                        <div key={idx}>
                          <strong className="text-stone-900">
                            {SCENE_LABELS[idx] ?? `Escena ${idx + 1}`}:
                          </strong>{' '}
                          {txt}
                        </div>
                      ))}
                    </>
                  )}

                  {activeEntry.ficha[7]?.length > 0 && (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 pt-2">
                        Área geográfica (aproximada)
                      </div>
                      {activeEntry.ficha[7].map((txt, idx) => (
                        <div key={idx}>
                          <strong className="text-stone-900">
                            {LIMIT_LABELS[idx] ?? `Límite ${idx + 1}`}:
                          </strong>{' '}
                          {txt}
                        </div>
                      ))}
                    </>
                  )}

                  {activeEntry.ficha[8] && (
                    <div className="pt-1">
                      <strong className="text-stone-900">Fidelidad:</strong> {activeEntry.ficha[8]}
                    </div>
                  )}
                </div>
              )}

              {/* Synchronized Images Panel (Atlas · Satélite 3D · Mapas 3D) */}
              <EntryCustomImagesPanel
                entry={activeEntry}
                customImagesStore={customImagesStore}
                onStoreChange={setCustomImagesStore}
                onImagesSynced={() => {
                  syncImagesToMap3D();
                  notifyMap3DImagesUpdated();
                }}
                hasGeneratedScene3D={Boolean(scene3DStore[activeEntry.id]?.generatedFromImages)}
                hasSavedScene3D={Boolean(scene3DStore[activeEntry.id])}
                onGenerateSceneFromImages={handleGenerateSceneFromImages}
                onOpenScene3D={handleOpenScene3D}
                onOpenGlobalGallery={() => setGlobalGalleryOpen(true)}
              />

              {activeEntry.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeEntry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => focusEntryInMap3D(activeEntry)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer sm:col-span-2"
                >
                  <Mountain className="w-3.5 h-3.5" />
                  <span>Ver en mapa 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenInSatellite(activeEntry)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{viewMode === 'satellite' ? 'Centrar en 3D' : 'Satélite 3D'}</span>
                </button>
                {activeStory && (
                  <button
                    type="button"
                    onClick={() => onOpenStoryPreview(activeStory)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Abrir capítulo</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-stone-500">
              Selecciona un elemento en la línea de tiempo o en el mapa para ver sus detalles.
            </p>
          )}
        </div>
      </div>

      {/* SECTION 3: CATALOG BY UNIT AND CHAPTER (atlas mode) */}
      {viewMode === 'atlas' && (
        <div className="space-y-3">
          <input
            ref={catalogImageInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleCatalogRowUpload}
            className="hidden"
          />

          <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-stone-900">
                  Catálogo completo por unidad y capítulo
                </h4>
                <span className="text-[11px] font-mono font-semibold text-stone-600 bg-[#F3F1EC] border border-stone-200 rounded-lg px-2 py-0.5">
                  {catalogEntries.length} / {BASE_ATLAS_ENTRIES.length}
                </span>
              </div>
              <span className="text-[11px] text-stone-500">
                Haz clic en cualquier fila para ubicarla · Sube, elimina fotos o crea su escena 3D
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Catalog Search */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Buscar en el catálogo (nombre, lugar, época, tema o etiqueta)..."
                  aria-label="Buscar en el catálogo completo"
                  className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white"
                />
                {catalogSearch && (
                  <button
                    type="button"
                    onClick={() => setCatalogSearch('')}
                    aria-label="Limpiar búsqueda del catálogo"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Catalog Sort Buttons */}
              <div
                role="group"
                aria-label="Ordenar catálogo"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F1EC] border border-stone-200 rounded-xl"
              >
                <span className="inline-flex items-center gap-1 px-2 text-[10.5px] font-bold text-stone-500">
                  <ArrowUpDown className="w-3 h-3" />
                  <span>Ordenar:</span>
                </span>
                {(
                  [
                    { id: 'book', label: 'Por libro' },
                    { id: 'date', label: 'Cronológico' },
                    { id: 'alpha', label: 'A–Z' },
                    { id: 'kind', label: 'Por tipo' },
                  ] as const
                ).map((opt) => {
                  const active = catalogSort === opt.id;
                  const labelText =
                    opt.id === 'alpha' && active && catalogDir === 'desc' ? 'Z–A' : opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCatalogSortClick(opt.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                          : 'text-stone-600 hover:text-stone-900 border border-transparent'
                      }`}
                    >
                      {opt.id === 'alpha' && active &&
                        (catalogDir === 'asc' ? (
                          <ArrowDownAZ className="w-3 h-3 text-amber-800" />
                        ) : (
                          <ArrowUpAZ className="w-3 h-3 text-amber-800" />
                        ))}
                      <span>{labelText}</span>
                      {active && opt.id !== 'alpha' && (
                        <span className="text-[10px] font-mono text-amber-800">
                          {catalogDir === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCatalogDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  title={catalogDir === 'asc' ? 'Cambiar a orden descendente' : 'Cambiar a orden ascendente'}
                  aria-label={catalogDir === 'asc' ? 'Cambiar a orden descendente' : 'Cambiar a orden ascendente'}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg text-stone-600 hover:text-stone-900 hover:bg-white/70 cursor-pointer border border-transparent"
                >
                  {catalogDir === 'asc' ? 'Asc ↑' : 'Desc ↓'}
                </button>
              </div>
            </div>
          </div>

          {catalogUploadError && (
            <div className="px-3 py-2 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-xl">
              {catalogUploadError}
            </div>
          )}

          {catalogEntries.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-2">
              <p className="text-xs font-semibold text-stone-700">
                No hay registros en el catálogo que coincidan con tu búsqueda.
              </p>
              {catalogSearch && (
                <button
                  type="button"
                  onClick={() => setCatalogSearch('')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Limpiar búsqueda del catálogo</span>
                </button>
              )}
            </div>
          ) : catalogSort === 'book' ? (
            BASE_ATLAS_UNITS.map((unit) => {
              const unitItems = catalogEntries.filter((e) => {
                const units = e.units && e.units.length > 0 ? e.units : [e.unitId];
                return units.includes(unit.id);
              });
              if (unitItems.length === 0) return null;

              const unitPhotoCount = unitItems.reduce(
                (acc, item) => acc + (customImagesStore[getMap3DImageStorageKey(item)]?.length ?? 0),
                0
              );
              const unitScene3DCount = unitItems.reduce(
                (acc, item) => acc + (scene3DStore[item.id] ? 1 : 0),
                0
              );

              const storyGroups = [
                { id: 'lp', title: 'Lugares principales' },
                ...BASE_ATLAS_STORIES.filter((s) => s.unitId === unit.id).map((s) => ({
                  id: s.id,
                  title: s.title,
                })),
              ];

              return (
                <details
                  key={unit.id}
                  open
                  className="group bg-white border border-stone-200 rounded-2xl overflow-hidden"
                >
                  <summary className="list-none px-4 py-3 bg-[#FAF9F6] border-b border-stone-200 cursor-pointer flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <ChevronDown className="w-4 h-4 text-stone-500 transition-transform group-open:rotate-0 -rotate-90" />
                      <span className="text-sm font-bold text-stone-900">
                        Unidad {unit.number}: {unit.title}
                      </span>
                      <span className="text-[11px] text-stone-500 font-medium hidden sm:inline">
                        · {unit.pages}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {unitPhotoCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5">
                          <ImageIcon className="w-3 h-3" />
                          <span>
                            {unitPhotoCount} {unitPhotoCount === 1 ? 'foto' : 'fotos'}
                          </span>
                        </span>
                      )}
                      {unitScene3DCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-0.5">
                          <Box className="w-3 h-3" />
                          <span>
                            {unitScene3DCount} {unitScene3DCount === 1 ? 'escena 3D' : 'escenas 3D'}
                          </span>
                        </span>
                      )}
                      <span className="text-xs font-mono font-semibold text-stone-600 bg-white border border-stone-200 rounded-lg px-2 py-0.5">
                        {unitItems.length}
                      </span>
                    </div>
                  </summary>

                  <div className="p-4 space-y-4">
                    {storyGroups.map((group) => {
                      const rows = unitItems.filter((e) => e.storyId === group.id);
                      if (rows.length === 0) return null;
                      return (
                        <div key={group.id} className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-800 border-b border-stone-100 pb-1">
                            <span>{group.title}</span>
                            <span className="font-mono text-[10px] text-stone-500">
                              {rows.length} registros
                            </span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="text-[10px] uppercase tracking-wider text-stone-500 bg-[#FAF9F6]">
                                  <th className="py-1.5 px-2 font-bold">Tipo</th>
                                  <th className="py-1.5 px-2 font-bold">Nombre</th>
                                  <th className="py-1.5 px-2 font-bold">Ubicación</th>
                                  <th className="py-1.5 px-2 font-bold">Época</th>
                                  <th className="py-1.5 px-2 font-bold">Coordenadas</th>
                                  <th className="py-1.5 px-2 font-bold">Imágenes</th>
                                  <th className="py-1.5 px-2 font-bold text-right">Escena 3D</th>
                                </tr>
                              </thead>
                              <tbody>
                                {rows.map((row) => {
                                  const kc = BASE_ATLAS_KIND_COLORS[row.kind];
                                  const isSelected = activeEntry?.id === row.id;
                                  const rowPhotos = getEntryCustomImagesWithSource(
                                    customImagesStore,
                                    row
                                  );
                                  const hasSavedScene = Boolean(scene3DStore[row.id]);
                                  const isRowUploading = catalogUploadingId === row.id;
                                  const rowUploadId = `cat-upload-${unit.id}-${group.id}-${row.id}`;
                                  return (
                                    <tr
                                      key={`${unit.id}-${group.id}-${row.id}`}
                                      onClick={() => handleSelectEntry(row, true)}
                                      className={`border-t border-stone-100 cursor-pointer transition-colors ${
                                        isSelected
                                          ? 'bg-amber-50/90'
                                          : 'hover:bg-stone-50'
                                      }`}
                                    >
                                      <td className="py-2 px-2 whitespace-nowrap">
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${kc.chip}`}
                                        >
                                          <span
                                            className="w-1.5 h-1.5 rounded-full"
                                            style={{ backgroundColor: kc.hex }}
                                          />
                                          <span>{BASE_ATLAS_KIND_LABELS[row.kind]}</span>
                                        </span>
                                      </td>
                                      <td className="py-2 px-2 font-bold text-stone-900">
                                        {row.name}
                                      </td>
                                      <td className="py-2 px-2 text-stone-600">{row.location}</td>
                                      <td className="py-2 px-2 text-stone-600 whitespace-nowrap">
                                        {row.period}
                                      </td>
                                      <td className="py-2 px-2 font-mono text-[10.5px] text-stone-500 whitespace-nowrap">
                                        {row.geo.lat.toFixed(3)}, {row.geo.lon.toFixed(3)}
                                      </td>
                                      <td
                                        className="py-2 px-2"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <div className="flex flex-wrap items-center gap-1.5 min-w-[140px]">
                                          {rowPhotos.map((img) => (
                                            <div
                                              key={`${img.storageKey}-${img.id}`}
                                              className="relative group w-9 h-9 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0 hover:border-amber-600"
                                            >
                                              <button
                                                type="button"
                                                title={
                                                  img.isLinked
                                                    ? `${img.caption || 'Ver imagen'} (vinculada del Mapa 3D)`
                                                    : img.caption || 'Ver imagen'
                                                }
                                                aria-label={`Ampliar imagen de ${row.name}`}
                                                onClick={() => setCatalogPreview({ img, entry: row })}
                                                className="w-full h-full block cursor-pointer"
                                              >
                                                <img
                                                  src={img.src}
                                                  alt={img.caption || row.name}
                                                  className="w-full h-full object-cover"
                                                />
                                              </button>
                                              <button
                                                type="button"
                                                title="Eliminar imagen"
                                                aria-label={`Eliminar imagen de ${row.name}`}
                                                onClick={() => handleDeleteEntryImage(img)}
                                                className="absolute top-0 right-0 p-0.5 bg-red-700/90 text-white hover:bg-red-800 rounded-bl-md cursor-pointer"
                                              >
                                                <X className="w-2.5 h-2.5" />
                                              </button>
                                            </div>
                                          ))}
                                          <input
                                            id={rowUploadId}
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            disabled={isRowUploading}
                                            onChange={(e) => {
                                              const files = e.target.files
                                                ? Array.from(e.target.files)
                                                : [];
                                              e.target.value = '';
                                              if (files.length > 0) {
                                                stageFilesForEntry(row, files);
                                              }
                                            }}
                                            className="sr-only"
                                          />
                                          <label
                                            htmlFor={rowUploadId}
                                            aria-disabled={isRowUploading}
                                            title={
                                              rowPhotos.length > 0
                                                ? 'Añadir más imágenes'
                                                : 'Subir 1–3 imágenes para este registro'
                                            }
                                            className={`inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 select-none ${
                                              isRowUploading
                                                ? 'opacity-60 pointer-events-none'
                                                : 'hover:border-amber-600 hover:text-amber-900 cursor-pointer'
                                            }`}
                                          >
                                            {isRowUploading ? (
                                              <Loader2 className="w-3 h-3 animate-spin" />
                                            ) : (
                                              <ImagePlus className="w-3 h-3" />
                                            )}
                                            <span>{rowPhotos.length > 0 ? '+' : 'Subir'}</span>
                                          </label>
                                        </div>
                                      </td>
                                      <td
                                        className="py-2 px-2 text-right whitespace-nowrap"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedId(row.id);
                                            setActiveScene3DEntry(row);
                                          }}
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                                            hasSavedScene
                                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                                              : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                                          }`}
                                        >
                                          <Box className="w-3.5 h-3.5" />
                                          <span>{hasSavedScene ? 'Editar 3D' : 'Escena 3D'}</span>
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </details>
              );
            })
          ) : (
            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-stone-900">
                  Vista ordenada:{' '}
                  {catalogSort === 'date'
                    ? 'Cronológico'
                    : catalogSort === 'alpha'
                      ? catalogDir === 'asc'
                        ? 'Alfabético (A–Z)'
                        : 'Alfabético (Z–A)'
                      : 'Por tipo'}
                  {' · '}
                  {catalogDir === 'asc' ? 'Ascendente ↑' : 'Descendente ↓'}
                </span>
                <span className="font-mono text-[11px] text-stone-500">
                  {catalogEntries.length} registros
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-stone-500 bg-[#FAF9F6]">
                      <th className="py-1.5 px-2 font-bold">Tipo</th>
                      <th className="py-1.5 px-2 font-bold">Unidad / Tema</th>
                      <th className="py-1.5 px-2 font-bold">Nombre</th>
                      <th className="py-1.5 px-2 font-bold">Ubicación</th>
                      <th className="py-1.5 px-2 font-bold">Época</th>
                      <th className="py-1.5 px-2 font-bold">Coordenadas</th>
                      <th className="py-1.5 px-2 font-bold">Imágenes</th>
                      <th className="py-1.5 px-2 font-bold text-right">Escena 3D</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catalogEntries.map((row) => {
                      const kc = BASE_ATLAS_KIND_COLORS[row.kind];
                      const isSelected = activeEntry?.id === row.id;
                      const rowPhotos = getEntryCustomImagesWithSource(customImagesStore, row);
                      const hasSavedScene = Boolean(scene3DStore[row.id]);
                      const isRowUploading = catalogUploadingId === row.id;
                      const rowUploadId = `cat-flat-upload-${row.id}`;
                      return (
                        <tr
                          key={`flat-${row.id}`}
                          onClick={() => handleSelectEntry(row, true)}
                          className={`border-t border-stone-100 cursor-pointer transition-colors ${
                            isSelected ? 'bg-amber-50/90' : 'hover:bg-stone-50'
                          }`}
                        >
                          <td className="py-2 px-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${kc.chip}`}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: kc.hex }}
                              />
                              <span>{BASE_ATLAS_KIND_LABELS[row.kind]}</span>
                            </span>
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap font-mono text-[10.5px] font-semibold text-stone-700">
                            {getAtlasEntryUxLabel(row)}
                          </td>
                          <td className="py-2 px-2 font-bold text-stone-900">{row.name}</td>
                          <td className="py-2 px-2 text-stone-600">{row.location}</td>
                          <td className="py-2 px-2 text-stone-600 whitespace-nowrap">
                            {row.period}
                          </td>
                          <td className="py-2 px-2 font-mono text-[10.5px] text-stone-500 whitespace-nowrap">
                            {row.geo.lat.toFixed(3)}, {row.geo.lon.toFixed(3)}
                          </td>
                          <td className="py-2 px-2" onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-wrap items-center gap-1.5 min-w-[140px]">
                              {rowPhotos.map((img) => (
                                <div
                                  key={`${img.storageKey}-${img.id}`}
                                  className="relative group w-9 h-9 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0 hover:border-amber-600"
                                >
                                  <button
                                    type="button"
                                    title={
                                      img.isLinked
                                        ? `${img.caption || 'Ver imagen'} (vinculada del Mapa 3D)`
                                        : img.caption || 'Ver imagen'
                                    }
                                    aria-label={`Ampliar imagen de ${row.name}`}
                                    onClick={() => setCatalogPreview({ img, entry: row })}
                                    className="w-full h-full block cursor-pointer"
                                  >
                                    <img
                                      src={img.src}
                                      alt={img.caption || row.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    title="Eliminar imagen"
                                    aria-label={`Eliminar imagen de ${row.name}`}
                                    onClick={() => handleDeleteEntryImage(img)}
                                    className="absolute top-0 right-0 p-0.5 bg-red-700/90 text-white hover:bg-red-800 rounded-bl-md cursor-pointer"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              ))}
                              <input
                                id={rowUploadId}
                                type="file"
                                accept="image/*"
                                multiple
                                disabled={isRowUploading}
                                onChange={(e) => {
                                  const files = e.target.files ? Array.from(e.target.files) : [];
                                  e.target.value = '';
                                  if (files.length > 0) {
                                    stageFilesForEntry(row, files);
                                  }
                                }}
                                className="sr-only"
                              />
                              <label
                                htmlFor={rowUploadId}
                                aria-disabled={isRowUploading}
                                title={
                                  rowPhotos.length > 0
                                    ? 'Añadir más imágenes'
                                    : 'Subir 1–3 imágenes para este registro'
                                }
                                className={`inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 select-none ${
                                  isRowUploading
                                    ? 'opacity-60 pointer-events-none'
                                    : 'hover:border-amber-600 hover:text-amber-900 cursor-pointer'
                                }`}
                              >
                                {isRowUploading ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <ImagePlus className="w-3 h-3" />
                                )}
                                <span>{rowPhotos.length > 0 ? '+' : 'Subir'}</span>
                              </label>
                            </div>
                          </td>
                          <td
                            className="py-2 px-2 text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(row.id);
                                setActiveScene3DEntry(row);
                              }}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                                hasSavedScene
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                                  : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                              }`}
                            >
                              <Box className="w-3.5 h-3.5" />
                              <span>{hasSavedScene ? 'Editar 3D' : 'Escena 3D'}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lightbox preview for catalog thumbnails */}
      {catalogPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${catalogPreview.img.caption}`}
          onClick={() => setCatalogPreview(null)}
          className="fixed inset-0 z-[70] bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
          >
            <div className="px-4 py-3 bg-[#FAF9F6] border-b border-stone-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">
                  {catalogPreview.img.caption || catalogPreview.entry.name}
                </div>
                <div className="text-[11px] text-stone-500 truncate">
                  {catalogPreview.entry.name} · {catalogPreview.entry.geo.regionLabel}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDeleteEntryImage(catalogPreview.img)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogPreview(null)}
                  aria-label="Cerrar vista ampliada"
                  className="p-1.5 rounded-lg bg-stone-200/80 text-stone-800 hover:bg-stone-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-stone-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={catalogPreview.img.src}
                alt={catalogPreview.img.caption || catalogPreview.entry.name}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {globalGalleryOpen && (
        <GlobalAtlasImagesGalleryModal
          store={customImagesStore}
          selectedEntry={activeEntry}
          onStoreChange={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onSelectEntry={(entry) => handleSelectEntry(entry, true)}
          onFocusInMap3D={focusEntryInMap3D}
          onOpenScene3D={handleOpenScene3D}
          onGenerateSceneFromImages={(entry) => {
            const imgs = getEntryCustomImagesWithSource(customImagesStore, entry);
            handleGenerateSceneFromImages(entry, imgs);
          }}
          onTriggerUploadForEntry={(entry, files) => {
            stageFilesForEntry(entry, files);
          }}
          onClose={() => setGlobalGalleryOpen(false)}
        />
      )}

      {/* Staged 1–3 Images Preview & Save Modal for catalog rows */}
      {stagedCatalogUpload && (
        <StagedImagesUploadModal
          entry={stagedCatalogUpload.entry}
          initialItems={stagedCatalogUpload.items}
          initialWarning={stagedCatalogUpload.warning}
          onSaved={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onClose={() => setStagedCatalogUpload(null)}
        />
      )}

      {/* Interactive Three.js 3D Scene Builder Modal */}
      {activeScene3DEntry && (
        <AtlasEntryScene3DModal
          key={activeScene3DEntry.id}
          entry={activeScene3DEntry}
          initialConfig={scene3DStore[activeScene3DEntry.id]}
          customImagesStore={customImagesStore}
          onImagesChange={(nextStore) => {
            setCustomImagesStore(nextStore);
            syncImagesToMap3D();
          }}
          onSaved={(savedConfig) => {
            setScene3DStore((prev) => ({
              ...prev,
              [savedConfig.entryId]: savedConfig,
            }));
            void map3DCloud.syncScene3D(savedConfig);
          }}
          onClose={() => setActiveScene3DEntry(null)}
        />
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Cloud, Download, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { useMediatecaCloudSync, MediatecaItemRecord } from '../utils/sectionCollectionsSync';

interface MediatecaItem {
  n: number;
  code: string;
  collection: string;
  scene: string;
  title: string;
  file: string;
  description: string;
}

interface MediatecaManifest {
  title?: string;
  description?: string;
  total: number;
  items: MediatecaItem[];
}

const MEDIATECA_BASE = '/assets/mediateca/';
const MANIFEST_URL = `${MEDIATECA_BASE}manifest.json`;

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function makeMediatecaId(item: MediatecaItem): string {
  const stem = item.file.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  return `med-${String(item.n).padStart(3, '0')}-${stem}`;
}

export const DeveloperMediatecaTab: React.FC = () => {
  const {
    cloudItems,
    cloudCount,
    canWrite,
    isConnected,
    isSyncing,
    error: cloudError,
    syncBatch,
  } = useMediatecaCloudSync();

  const [manifestItems, setManifestItems] = useState<MediatecaItem[]>([]);
  const [headerDescription, setHeaderDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch(MANIFEST_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MediatecaManifest>;
      })
      .then((data) => {
        if (!active) return;
        setManifestItems(Array.isArray(data.items) ? data.items : []);
        setHeaderDescription(data.description ?? '');
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('No se pudo cargar el manifiesto de la mediateca.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Merge cloud metadata overlays on top of manifest entries so Firestore edits reflect live
  const items = useMemo(() => {
    if (cloudItems.length === 0) return manifestItems;
    const byFile = new Map<string, MediatecaItemRecord>();
    for (const c of cloudItems) {
      byFile.set(c.file, c);
    }
    const merged: MediatecaItem[] = manifestItems.map((m) => {
      const ov = byFile.get(m.file);
      if (!ov) return m;
      byFile.delete(m.file);
      return {
        n: ov.n || m.n,
        code: ov.code || m.code,
        collection: ov.collection || m.collection,
        scene: ov.scene || m.scene,
        title: ov.title || m.title,
        file: m.file,
        description: ov.description || m.description,
      };
    });
    for (const extra of byFile.values()) {
      merged.push({
        n: extra.n,
        code: extra.code,
        collection: extra.collection,
        scene: extra.scene,
        title: extra.title,
        file: extra.file,
        description: extra.description,
      });
    }
    return merged.sort((a, b) => a.n - b.n);
  }, [manifestItems, cloudItems]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return items;
    return items.filter((item) =>
      normalize(
        `${item.code} ${item.collection} ${item.scene} ${item.title} ${item.file} ${item.description}`
      ).includes(q)
    );
  }, [items, query]);

  const selectedIndex = useMemo(
    () => (selectedFile ? filtered.findIndex((item) => item.file === selectedFile) : -1),
    [filtered, selectedFile]
  );
  const selected =
    selectedIndex >= 0
      ? filtered[selectedIndex]
      : selectedFile
      ? items.find((item) => item.file === selectedFile) ?? null
      : null;

  const collectionCount = useMemo(
    () => new Set(items.map((item) => item.code || item.collection)).size,
    [items]
  );

  const selectItem = (file: string) => {
    setSelectedFile(file);
    window.requestAnimationFrame(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const goRelative = (delta: number) => {
    if (selectedIndex < 0) return;
    const next = filtered[selectedIndex + delta];
    if (next) selectItem(next.file);
  };

  const handleSyncCatalog = async () => {
    setSyncNotice(null);
    const records: MediatecaItemRecord[] = items.map((item) => ({
      id: makeMediatecaId(item),
      n: item.n,
      code: item.code,
      collection: item.collection,
      scene: item.scene,
      title: item.title,
      file: item.file,
      url: MEDIATECA_BASE + item.file,
      description: item.description,
    }));
    const written = await syncBatch(records);
    if (written > 0) {
      setSyncNotice(`Mediateca sincronizada en la nube (${written} registros en Firestore).`);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-6 flex items-center gap-2.5 text-sm text-stone-600">
        <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
        <span>Cargando mediateca…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-800">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-bold text-stone-900">Mediateca · Ilustraciones de referencia</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {items.length} ilustraciones en orden editorial · {collectionCount} colecciones ·{' '}
              {filtered.length} visibles
              {isConnected && (
                <>
                  {' '}
                  · <span className="font-medium text-emerald-800">{cloudCount} en nube</span> (colección{' '}
                  <span className="font-mono">mediatecaItems</span>)
                </>
              )}
            </p>
            {headerDescription && (
              <p className="text-[11px] text-stone-500 mt-1 max-w-3xl leading-relaxed">
                {headerDescription}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {canWrite && (
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void handleSyncCatalog()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 hover:border-amber-500 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {isSyncing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span>{cloudCount > 0 ? 'Actualizar nube' : 'Sincronizar en nube'}</span>
                {!isSyncing && cloudCount > 0 && <RefreshCw className="w-3 h-3 opacity-70" />}
              </button>
            )}
            <div className="relative flex-1 lg:w-80 shrink-0">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título, colección, escena o archivo…"
                className="w-full pl-8 pr-8 py-2 text-xs border border-stone-200 rounded-lg bg-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {cloudError && (
          <div className="px-3 py-2 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg">
            {cloudError}
          </div>
        )}
        {syncNotice && !cloudError && (
          <div className="px-3 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg">
            {syncNotice}
          </div>
        )}
      </div>

      {selected && (
        <div
          ref={previewRef}
          className="bg-white border-2 border-amber-600 rounded-2xl p-4 grid lg:grid-cols-2 gap-4"
        >
          <div className="bg-[#F3F1EC] rounded-xl overflow-hidden flex items-center justify-center min-h-[220px]">
            <img
              src={MEDIATECA_BASE + selected.file}
              alt={selected.title}
              className="w-full max-h-[420px] object-contain"
            />
          </div>
          <div className="space-y-3 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="text-[11px] font-mono font-bold uppercase text-amber-800 leading-relaxed">
                N.º {String(selected.n).padStart(3, '0')} de {String(items.length).padStart(3, '0')}
                {selected.code ? ` · ${selected.code}` : ''} {selected.collection}
                {selected.scene ? ` · ${selected.scene}` : ''}
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                aria-label="Cerrar vista previa"
                className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-stone-900 hover:border-stone-400 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <h4 className="text-lg font-bold text-stone-900 leading-snug">{selected.title}</h4>
            <p className="text-xs text-stone-600 leading-relaxed">{selected.description}</p>
            <div className="text-[11px] font-mono break-all text-stone-500">{selected.file}</div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={selectedIndex <= 0}
                onClick={() => goRelative(-1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={selectedIndex < 0 || selectedIndex >= filtered.length - 1}
                onClick={() => goRelative(1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Siguiente</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={MEDIATECA_BASE + selected.file}
                download={selected.file}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-amber-700 text-white hover:bg-amber-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-500">
          Ninguna ilustración coincide con «{query}».
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => {
            const isSelected = selectedFile === item.file;
            return (
              <button
                key={item.file}
                type="button"
                onClick={() => selectItem(item.file)}
                aria-pressed={isSelected}
                title={`${item.title} — ${item.file}`}
                className={`text-left bg-white border rounded-xl overflow-hidden cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-700 ring-2 ring-amber-300'
                    : 'border-stone-200 hover:border-amber-500'
                }`}
              >
                <div className="relative aspect-video bg-[#F3F1EC] overflow-hidden">
                  <img
                    src={MEDIATECA_BASE + item.file}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-stone-900/80 text-white text-[10px] font-mono font-bold tabular-nums">
                    {String(item.n).padStart(3, '0')}
                  </span>
                </div>
                <div className="p-2 space-y-0.5">
                  <div className="text-[10px] font-mono font-semibold uppercase text-amber-800 truncate">
                    {item.code ? `${item.code} · ` : ''}
                    {item.collection}
                    {item.scene ? ` · ${item.scene}` : ''}
                  </div>
                  <div className="text-[11px] font-semibold text-stone-900 leading-snug line-clamp-2">
                    {item.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Cloud, ExternalLink, Images, Loader2, RefreshCw } from 'lucide-react';
import { ALL_IMAGE_ASSETS } from '../data/allImageAssets';
import { useGalleryCloudSync, GalleryItemRecord } from '../utils/sectionCollectionsSync';

export const GALLERY_EMBED_URL = '/assets/galeria/index.html?v=galeria-eess-1';

function buildGalleryRecordsFromAssets(): GalleryItemRecord[] {
  return ALL_IMAGE_ASSETS.map((src, index) => {
    const filename = src.split('/').pop() ?? `imagen-${index + 1}`;
    const stem = filename.replace(/\.[^.]+$/, '').replace(/_\d{10,}$/, '');
    const title = stem
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^./, (c) => c.toUpperCase());

    let unitId: GalleryItemRecord['unitId'] = 'all';
    if (stem.includes('u3')) unitId = 'u3';
    else if (stem.includes('u4')) unitId = 'u4';
    else if (stem.includes('u5')) unitId = 'u5';
    else if (stem.includes('u6')) unitId = 'u6';

    let collection = 'General';
    if (stem.startsWith('cover_')) collection = 'Portadas';
    else if (stem.startsWith('char_')) collection = 'Personajes';
    else if (stem.startsWith('diag_')) collection = 'Diagramas';
    else if (stem.startsWith('scene_') || stem.startsWith('escena_')) collection = 'Escenas';

    return {
      id: `gal-${String(index + 1).padStart(3, '0')}-${stem.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60)}`,
      title: title || `Ilustración ${index + 1}`,
      caption: `Recurso editorial · ${collection}`,
      src,
      unitId,
      collection,
      credit: 'Archivo Origen',
      order: index + 1,
    };
  });
}

export const DeveloperGalleryTab: React.FC = () => {
  const { cloudCount, canWrite, isConnected, isSyncing, error, syncBatch } =
    useGalleryCloudSync();
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const handleSyncCatalog = async () => {
    setSyncNotice(null);
    const records = buildGalleryRecordsFromAssets();
    const count = await syncBatch(records);
    if (count > 0) {
      setSyncNotice(`Galería sincronizada en la nube (${count} registros en Firestore).`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-stone-900 inline-flex items-center gap-2">
            <Images className="w-4 h-4 text-amber-700" />
            <span>Galería editorial 16:9 · Archivo Origen</span>
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Vista incrustada de la galería con las colecciones ilustradas, encuadres, collages y
            exportación.
            {isConnected && (
              <>
                {' '}
                · <span className="font-medium text-emerald-800">{cloudCount} en nube</span> (colección{' '}
                <span className="font-mono">galleryItems</span>)
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canWrite && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void handleSyncCatalog()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 hover:border-amber-500 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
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
          <a
            href={GALLERY_EMBED_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Abrir en pestaña nueva</span>
          </a>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}
      {syncNotice && !error && (
        <div className="px-4 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl">
          {syncNotice}
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <iframe
          src={GALLERY_EMBED_URL}
          title="Galería editorial 16:9 — Archivo Origen"
          className="w-full h-[calc(100vh-230px)] min-h-[640px] border-0 block"
          allow="clipboard-write; fullscreen"
        />
      </div>
    </div>
  );
};

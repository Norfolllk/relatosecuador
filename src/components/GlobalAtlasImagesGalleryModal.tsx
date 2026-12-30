import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Expand,
  ImagePlus,
  MapPin,
  Mountain,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BASE_ATLAS_ENTRIES,
  BASE_ATLAS_KIND_COLORS,
  BASE_ATLAS_KIND_LABELS,
  BaseAtlasEntry,
} from '../data/timelineAtlasBaseData';
import {
  CustomMap3DImageStore,
  GlobalCustomImageRecord,
  listAllCustomImages,
  removeCustomImageByKey,
} from '../utils/atlasCustomImages';

interface GlobalAtlasImagesGalleryModalProps {
  store: CustomMap3DImageStore;
  selectedEntry: BaseAtlasEntry | null;
  onStoreChange: (nextStore: CustomMap3DImageStore) => void;
  onSelectEntry?: (entry: BaseAtlasEntry) => void;
  onFocusInMap3D?: (entry: BaseAtlasEntry) => void;
  onOpenScene3D?: (entry: BaseAtlasEntry) => void;
  onGenerateSceneFromImages?: (entry: BaseAtlasEntry) => void;
  onTriggerUploadForEntry?: (entry: BaseAtlasEntry, files: FileList) => void;
  onClose: () => void;
}

export const GlobalAtlasImagesGalleryModal: React.FC<GlobalAtlasImagesGalleryModalProps> = ({
  store,
  selectedEntry,
  onStoreChange,
  onSelectEntry,
  onFocusInMap3D,
  onOpenScene3D,
  onGenerateSceneFromImages,
  onTriggerUploadForEntry,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<GlobalCustomImageRecord | null>(null);
  const uploadId = React.useId();

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        if (preview) {
          setPreview(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preview, onClose]);

  const allRecords = useMemo(() => listAllCustomImages(store, BASE_ATLAS_ENTRIES), [store]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allRecords;
    return allRecords.filter((rec) =>
      [
        rec.image.caption,
        rec.entry?.name ?? '',
        rec.entry?.location ?? '',
        rec.entry?.geo.regionLabel ?? '',
        rec.storageKey,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [allRecords, search]);

  const handleDelete = (rec: GlobalCustomImageRecord) => {
    const next = removeCustomImageByKey(rec.storageKey, rec.image.id);
    onStoreChange(next);
    if (preview?.image.id === rec.image.id && preview?.storageKey === rec.storageKey) {
      setPreview(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Galería global de imágenes sincronizadas"
      onClick={onClose}
      className="fixed inset-0 z-[78] bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[88vh] flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
      >
        <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
              Galería sincronizada · Atlas · Catálogo · Satélite 3D · Mapas 3D
            </div>
            <h3 className="text-base font-bold text-stone-900">
              Todas las imágenes subidas ({allRecords.length})
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedEntry && onTriggerUploadForEntry && (
              <>
                <input
                  id={uploadId}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      onTriggerUploadForEntry(selectedEntry, files);
                    }
                    e.target.value = '';
                  }}
                />
                <label
                  htmlFor={uploadId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer select-none"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Subir a «{selectedEntry.name.slice(0, 22)}»</span>
                </label>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar galería"
              className="p-2 rounded-xl bg-stone-200/80 text-stone-800 hover:bg-stone-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-stone-200 bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre del lugar, título de foto o región..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-200 rounded-lg bg-[#FAF9F6] focus:bg-white focus:border-amber-600 outline-none"
            />
          </div>
          <span className="text-[11px] font-mono text-stone-500">
            Mostrando {filtered.length} de {allRecords.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#FAF9F6]">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-xs text-stone-500 space-y-2 border border-dashed border-stone-300 rounded-2xl bg-white">
              <p className="font-semibold text-stone-700">
                {allRecords.length === 0
                  ? 'Todavía no hay imágenes subidas.'
                  : 'No hay imágenes que coincidan con tu búsqueda.'}
              </p>
              <p>
                Puedes subir 1, 2 o 3 imágenes desde cualquier ficha, el catálogo, la escena 3D o el mapa 3D.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filtered.map((rec) => {
                const entry = rec.entry;
                const kc = entry ? BASE_ATLAS_KIND_COLORS[entry.kind] : null;
                return (
                  <div
                    key={`${rec.storageKey}-${rec.image.id}`}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col shadow-sm"
                  >
                    <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden group">
                      <button
                        type="button"
                        onClick={() => setPreview(rec)}
                        className="w-full h-full block cursor-pointer"
                        aria-label={`Ampliar ${rec.image.caption}`}
                      >
                        <img
                          src={rec.image.src}
                          alt={rec.image.caption}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreview(rec)}
                        title="Ampliar"
                        className="absolute bottom-2 left-2 p-1.5 rounded-lg bg-stone-900/75 text-white hover:bg-stone-900 cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rec)}
                        title="Eliminar imagen"
                        aria-label={`Eliminar ${rec.image.caption}`}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-700/90 text-white hover:bg-red-800 cursor-pointer shadow"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-3 space-y-2 flex-1 flex flex-col">
                      <div className="space-y-0.5 flex-1">
                        {entry && kc ? (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-600">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: kc.hex }}
                            />
                            <span className="truncate">
                              {BASE_ATLAS_KIND_LABELS[entry.kind]} · {entry.unitId.toUpperCase()}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-stone-400 truncate">
                            {rec.storageKey}
                          </div>
                        )}
                        <div className="text-xs font-bold text-stone-900 leading-snug line-clamp-1">
                          {entry?.name ?? 'Registro vinculado'}
                        </div>
                        <div className="text-[11px] text-stone-600 truncate">
                          {rec.image.caption}
                        </div>
                      </div>
                      {entry && (
                        <div className="flex flex-wrap gap-1 pt-2 border-t border-stone-100">
                          {onSelectEntry && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectEntry(entry);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-600 cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>Ver</span>
                            </button>
                          )}
                          {onFocusInMap3D && (
                            <button
                              type="button"
                              onClick={() => {
                                onFocusInMap3D(entry);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer"
                            >
                              <Mountain className="w-3 h-3" />
                              <span>Mapa 3D</span>
                            </button>
                          )}
                          {onOpenScene3D && (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenScene3D(entry);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                            >
                              <Box className="w-3 h-3" />
                              <span>Escena</span>
                            </button>
                          )}
                          {onGenerateSceneFromImages && (
                            <button
                              type="button"
                              onClick={() => {
                                onGenerateSceneFromImages(entry);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Generar 3D</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
          className="fixed inset-0 z-[85] bg-stone-950/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
          >
            <div className="px-4 py-3 bg-[#FAF9F6] border-b border-stone-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">
                  {preview.image.caption}
                </div>
                <div className="text-[11px] text-stone-500 truncate">
                  {preview.entry?.name ?? preview.storageKey}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDelete(preview)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="p-1.5 rounded-lg bg-stone-200/80 text-stone-800 hover:bg-stone-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-stone-950 flex items-center justify-center max-h-[75vh]">
              <img
                src={preview.image.src}
                alt={preview.image.caption}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

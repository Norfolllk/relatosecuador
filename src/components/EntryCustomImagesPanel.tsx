import React, { useEffect, useId, useMemo, useState } from 'react';
import { Box, Expand, ImagePlus, Loader2, Save, Sparkles, Trash2, X } from 'lucide-react';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  EntryCustomImageWithSource,
  MAX_BATCH_UPLOAD_IMAGES,
  getEntryCustomImagesWithSource,
  getMap3DImageStorageKey,
  getTotalCustomImagesCount,
  prepareCustomImagesFromFiles,
  removeCustomImageByKey,
  savePreparedCustomImages,
} from '../utils/atlasCustomImages';

interface EntryCustomImagesPanelProps {
  entry: BaseAtlasEntry;
  customImagesStore: CustomMap3DImageStore;
  onStoreChange: (store: CustomMap3DImageStore) => void;
  onImagesSynced?: () => void;
  surfaceClassName?: string;
  hasGeneratedScene3D?: boolean;
  hasSavedScene3D?: boolean;
  onGenerateSceneFromImages?: (entry: BaseAtlasEntry, images: CustomMap3DImage[]) => Promise<void> | void;
  onOpenScene3D?: (entry: BaseAtlasEntry) => void;
  onOpenGlobalGallery?: () => void;
}

export const EntryCustomImagesPanel: React.FC<EntryCustomImagesPanelProps> = ({
  entry,
  customImagesStore,
  onStoreChange,
  onImagesSynced,
  surfaceClassName = 'bg-[#FAF9F6]',
  hasGeneratedScene3D = false,
  hasSavedScene3D = false,
  onGenerateSceneFromImages,
  onOpenScene3D,
  onOpenGlobalGallery,
}) => {
  const inputId = useId();
  const [stagedItems, setStagedItems] = useState<CustomMap3DImage[]>([]);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isGeneratingScene, setIsGeneratingScene] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<EntryCustomImageWithSource | null>(null);

  const images = useMemo(
    () => getEntryCustomImagesWithSource(customImagesStore, entry),
    [customImagesStore, entry]
  );

  const totalImagesCount = useMemo(
    () => getTotalCustomImagesCount(customImagesStore),
    [customImagesStore]
  );

  useEffect(() => {
    setStagedItems([]);
    setError(null);
    setNotice(null);
    setPreviewImage(null);
    setIsDragOver(false);
  }, [entry.id]);

  useEffect(() => {
    if (!previewImage) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setPreviewImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewImage]);

  const remainingSlots = Math.max(0, MAX_BATCH_UPLOAD_IMAGES - stagedItems.length);
  const uploadDisabled = isPreparing || remainingSlots === 0;

  const processFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    if (remainingSlots <= 0) {
      setError(`Solo puedes preparar hasta ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez.`);
      return;
    }

    setError(null);
    setNotice(null);
    setIsPreparing(true);
    try {
      const { items, truncated } = await prepareCustomImagesFromFiles(
        entry,
        files,
        remainingSlots
      );
      setStagedItems((prev) => [...prev, ...items]);
      if (truncated) {
        setNotice(
          `Puedes subir hasta ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez. Se cargaron las primeras ${items.length} en la vista previa.`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo procesar la imagen seleccionada.'
      );
    } finally {
      setIsPreparing(false);
    }
  };

  const handleSelectFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (files.length === 0) return;
    await processFiles(files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploadDisabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (uploadDisabled) return;
    const files = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    if (files.length === 0) return;
    await processFiles(files);
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setStagedItems((prev) => prev.map((it) => (it.id === id ? { ...it, caption } : it)));
  };

  const handleRemoveStaged = (id: string) => {
    setStagedItems((prev) => prev.filter((it) => it.id !== id));
    setError(null);
  };

  const handleSaveStaged = (): CustomMap3DImage[] | null => {
    if (stagedItems.length === 0) return null;
    setError(null);
    const cleaned = stagedItems.map((it) => ({
      ...it,
      caption: it.caption.trim() || entry.name,
    }));
    const result = savePreparedCustomImages(entry, cleaned);
    if (!result.ok) {
      setError(result.error);
      return null;
    }
    onStoreChange(result.store);
    setStagedItems([]);
    setNotice(
      result.addedCount === 1
        ? 'Imagen añadida a la colección y sincronizada en Atlas, Satélite 3D y los Mapas 3D.'
        : `${result.addedCount} imágenes añadidas a la colección y sincronizadas en Atlas, Satélite 3D y los Mapas 3D.`
    );
    onImagesSynced?.();
    return result.store[getMap3DImageStorageKey(entry)] ?? cleaned;
  };

  const handleRemove = (img: EntryCustomImageWithSource) => {
    setError(null);
    const nextStore = removeCustomImageByKey(img.storageKey, img.id);
    onStoreChange(nextStore);
    if (previewImage?.id === img.id && previewImage?.storageKey === img.storageKey) {
      setPreviewImage(null);
    }
    setNotice('Imagen eliminada y sincronizada en Atlas, Satélite 3D y los Mapas 3D.');
    onImagesSynced?.();
  };

  const handleGenerateScene = async () => {
    if (!onGenerateSceneFromImages) return;
    setError(null);
    setIsGeneratingScene(true);
    try {
      let targetImages: CustomMap3DImage[] = images;
      if (stagedItems.length > 0) {
        const saved = handleSaveStaged();
        if (!saved) {
          setIsGeneratingScene(false);
          return;
        }
        targetImages = saved;
      }
      if (targetImages.length === 0) {
        setError('Sube al menos 1 imagen antes de generar la escena 3D.');
        return;
      }
      await onGenerateSceneFromImages(entry, targetImages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo generar la escena 3D.'
      );
    } finally {
      setIsGeneratingScene(false);
    }
  };

  const canGenerateFromImages =
    Boolean(onGenerateSceneFromImages) && (images.length > 0 || stagedItems.length > 0);

  return (
    <>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`${surfaceClassName} border rounded-xl p-2.5 space-y-2.5 transition-colors ${
          isDragOver ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-200' : 'border-stone-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
            Imágenes sincronizadas ({images.length})
          </div>
          <div className="relative">
            <input
              id={inputId}
              type="file"
              accept="image/*"
              multiple
              disabled={uploadDisabled}
              onChange={handleSelectFiles}
              className="sr-only"
            />
            <label
              htmlFor={inputId}
              aria-disabled={uploadDisabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-amber-700 text-white transition-colors select-none ${
                uploadDisabled
                  ? 'opacity-50 pointer-events-none'
                  : 'hover:bg-amber-800 cursor-pointer'
              }`}
            >
              {isPreparing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>
                {isPreparing
                  ? 'Cargando…'
                  : stagedItems.length > 0
                  ? `Añadir otra (${stagedItems.length}/${MAX_BATCH_UPLOAD_IMAGES})`
                  : 'Subir 1–3 fotos'}
              </span>
            </label>
          </div>
        </div>

        {/* Staged thumbnail preview before saving to collection */}
        {stagedItems.length > 0 && (
          <div className="bg-amber-50/80 border border-amber-300 rounded-xl p-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-amber-950">
                Vista previa ({stagedItems.length} de {MAX_BATCH_UPLOAD_IMAGES} lista
                {stagedItems.length === 1 ? '' : 's'})
              </span>
              <button
                type="button"
                onClick={() => {
                  setStagedItems([]);
                  setNotice(null);
                }}
                className="text-[10.5px] font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="space-y-2">
              {stagedItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 bg-white border border-amber-200 rounded-lg p-1.5"
                >
                  <img
                    src={item.src}
                    alt={item.caption || `Vista previa ${idx + 1}`}
                    className="w-12 h-12 rounded-md object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10px] font-semibold text-stone-500">
                      Foto {idx + 1}
                    </div>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => handleUpdateCaption(item.id, e.target.value)}
                      placeholder="Título o descripción"
                      className="w-full px-2 py-1 text-[11px] border border-stone-200 rounded-md bg-stone-50 focus:bg-white focus:border-amber-600 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveStaged(item.id)}
                    title="Quitar de la vista previa"
                    aria-label={`Quitar vista previa ${idx + 1}`}
                    className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSaveStaged}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {stagedItems.length === 1
                  ? 'Añadir a la colección y guardar'
                  : `Añadir ${stagedItems.length} imágenes y guardar`}
              </span>
            </button>
          </div>
        )}

        {error && (
          <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
            {error}
          </p>
        )}

        {notice && (
          <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
            {notice}
          </p>
        )}

        {images.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5">
            {images.map((img) => (
              <div
                key={`${img.storageKey}-${img.id}`}
                className="group relative aspect-square rounded-lg overflow-hidden border border-stone-200 bg-stone-100"
                title={img.isLinked ? `${img.caption} (vinculada del Mapa 3D)` : img.caption}
              >
                <button
                  type="button"
                  onClick={() => setPreviewImage(img)}
                  aria-label={`Ampliar imagen ${img.caption}`}
                  className="w-full h-full block cursor-pointer"
                >
                  <img
                    src={img.src}
                    alt={img.caption}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="pointer-events-none absolute top-1 left-1 flex items-center gap-0.5">
                  {img.role && (
                    <span className="px-1 py-0.5 rounded bg-stone-950/80 text-white text-[8px] font-bold uppercase leading-none">
                      {img.role === 'superior' ? 'Mapa' : img.role === 'isometrica' ? 'Iso' : 'Suelo'}
                    </span>
                  )}
                  {img.isLinked && (
                    <span className="px-1 py-0.5 rounded bg-stone-900/75 text-amber-200 text-[8px] font-bold leading-none">
                      3D
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewImage(img)}
                  title="Ver imagen grande"
                  aria-label={`Ver grande ${img.caption}`}
                  className="absolute bottom-1 left-1 p-1 rounded-md bg-stone-900/75 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-stone-900 cursor-pointer transition-opacity"
                >
                  <Expand className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(img)}
                  title="Eliminar imagen"
                  aria-label={`Eliminar imagen ${img.caption}`}
                  className="absolute top-1 right-1 p-1 rounded-md bg-red-700/90 text-white opacity-95 sm:opacity-85 hover:bg-red-800 cursor-pointer transition-opacity shadow-sm"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : stagedItems.length === 0 ? (
          <p className="text-[11px] text-stone-500 leading-snug">
            {isDragOver
              ? 'Suelta aquí 1, 2 o 3 fotos para ver su vista previa.'
              : 'Pulsa “Subir 1–3 fotos” o arrastra imágenes aquí para ver su miniatura, guardarlas en la colección y actualizar Atlas, Satélite 3D y los Mapas 3D.'}
          </p>
        ) : null}

        {onOpenGlobalGallery && totalImagesCount > 0 && (
          <button
            type="button"
            onClick={onOpenGlobalGallery}
            className="w-full text-[10.5px] font-semibold text-amber-900 hover:text-amber-950 bg-amber-50/70 hover:bg-amber-100/80 border border-amber-200/80 rounded-lg py-1 px-2 cursor-pointer transition-colors"
          >
            Ver galería completa ({totalImagesCount} imágenes en total)
          </button>
        )}

        {/* Generate / regenerate 3D scene directly from uploaded images */}
        {(canGenerateFromImages || onOpenScene3D) && (
          <div className="pt-1.5 border-t border-stone-200/80 flex flex-col gap-1.5">
            {canGenerateFromImages && (
              <button
                type="button"
                disabled={isGeneratingScene || isPreparing}
                onClick={handleGenerateScene}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11.5px] font-bold rounded-lg bg-sky-700 text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer transition-colors"
              >
                {isGeneratingScene ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {isGeneratingScene
                    ? 'Generando escena 3D…'
                    : hasGeneratedScene3D
                    ? 'Regenerar escena 3D con imágenes'
                    : 'Generar escena 3D con imágenes'}
                </span>
              </button>
            )}
            {onOpenScene3D && (
              <button
                type="button"
                onClick={() => onOpenScene3D(entry)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                  hasSavedScene3D
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-white border-stone-200 text-stone-700 hover:border-amber-600 hover:text-amber-900'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>{hasSavedScene3D ? 'Editar escena 3D' : 'Abrir escena 3D'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${previewImage.caption}`}
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[70] bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
          >
            <div className="px-4 py-3 bg-[#FAF9F6] border-b border-stone-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">
                  {previewImage.caption || entry.name}
                </div>
                <div className="text-[11px] text-stone-500 truncate">
                  {entry.name} · {entry.geo.regionLabel}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleRemove(previewImage)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  aria-label="Cerrar vista ampliada"
                  className="p-1.5 rounded-lg bg-stone-200/80 text-stone-800 hover:bg-stone-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-stone-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={previewImage.src}
                alt={previewImage.caption}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
